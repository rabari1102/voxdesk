import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Call, CallDirection, CallStatus } from '../entities/call.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { TwimlBuilder } from '../twiml/twiml.builder';

export interface TwilioInboundCallPayload {
  CallSid: string;
  From: string;
  To: string;
  CallStatus: string;
  AccountSid: string;
}

@Injectable()
export class InboundCallWebhook {
  private readonly logger = new Logger(InboundCallWebhook.name);

  constructor(
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    @InjectRepository(Tenant)
    private tenantRepo: Repository<Tenant>,
    private twimlBuilder: TwimlBuilder,
  ) {}

  async handle(payload: TwilioInboundCallPayload): Promise<string> {
    this.logger.log(`Inbound call from ${payload.From} → SID: ${payload.CallSid}`);

    // Find tenant by the Twilio number
    const tenant = await this.tenantRepo.findOne({
      where: { twilioPhoneNumber: payload.To, isActive: true },
    });

    if (!tenant) {
      this.logger.warn(`No tenant found for number: ${payload.To}`);
      return this.buildRejectTwiml();
    }

    // Record the call
    const call = this.callRepo.create({
      twilioSid: payload.CallSid,
      direction: CallDirection.INBOUND,
      status: CallStatus.RINGING,
      fromNumber: payload.From,
      toNumber: payload.To,
      tenantId: tenant.id,
      startedAt: new Date(),
    });
    await this.callRepo.save(call);

    return this.twimlBuilder.buildInboundGreeting(tenant.name);
  }

  private buildRejectTwiml(): string {
    const twilio = require('twilio');
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('This number is not currently available. Goodbye.');
    twiml.hangup();
    return twiml.toString();
  }
}
