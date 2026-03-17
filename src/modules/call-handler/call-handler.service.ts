import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as twilio from 'twilio';
import { Call, CallDirection, CallStatus } from './entities/call.entity';
import { TwimlBuilder } from './twiml/twiml.builder';
import { InitiateCallDto } from './dto/initiate-call.dto';

@Injectable()
export class CallHandlerService {
  private readonly logger = new Logger(CallHandlerService.name);
  private readonly twilioClient: twilio.Twilio;

  constructor(
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    private config: ConfigService,
    private twimlBuilder: TwimlBuilder,
  ) {
    this.twilioClient = twilio(
      config.get('twilio.accountSid'),
      config.get('twilio.authToken'),
    );
  }

  async handleIvrInput(digit: string, callSid: string): Promise<string> {
    this.logger.log(`IVR input: digit=${digit} for call ${callSid}`);
    return this.twimlBuilder.buildIvrResponse(digit);
  }

  async connectToAvailableAgent(callSid: string): Promise<string> {
    // In production: query available agents, get their phone number
    // For now: return hold music or voicemail fallback
    return this.twimlBuilder.buildConnectToAgent();
  }

  async handleRecordingCallback(payload: any): Promise<void> {
    const { CallSid, RecordingUrl, RecordingSid } = payload;
    await this.callRepo.update(
      { twilioSid: CallSid },
      { recordingUrl: `${RecordingUrl}.mp3`, recordingSid: RecordingSid },
    );
    this.logger.log(`Recording saved for call ${CallSid}`);
  }

  async handleVoicemail(payload: any): Promise<string> {
    this.logger.log(`Voicemail recorded for call ${payload.CallSid}`);
    await this.callRepo.update(
      { twilioSid: payload.CallSid },
      { status: CallStatus.MISSED },
    );
    return this.twimlBuilder.buildVoicemailResponse();
  }

  async initiateOutboundCall(dto: InitiateCallDto): Promise<{ callSid: string; callId: string }> {
    const phoneNumber = this.config.get<string>('twilio.phoneNumber');
    const appUrl = this.config.get<string>('appUrl');

    const twilioCall = await this.twilioClient.calls.create({
      to: dto.to,
      from: phoneNumber,
      url: `${appUrl}/api/calls/outbound-twiml`,
      statusCallback: `${appUrl}/api/calls/status`,
      statusCallbackMethod: 'POST',
      record: true,
    });

    const call = this.callRepo.create({
      twilioSid: twilioCall.sid,
      direction: CallDirection.OUTBOUND,
      status: CallStatus.INITIATED,
      fromNumber: phoneNumber,
      toNumber: dto.to,
      startedAt: new Date(),
    } as Partial<Call>);
    const saved = await this.callRepo.save(call);

    return { callSid: twilioCall.sid, callId: saved.id };
  }

  async getCallById(id: string): Promise<Call> {
    const call = await this.callRepo.findOne({ where: { id }, relations: ['assignedAgent', 'tenant'] });
    if (!call) throw new NotFoundException(`Call ${id} not found`);
    return call;
  }

  async getRecentCalls(): Promise<Call[]> {
    return this.callRepo.find({ order: { createdAt: 'DESC' }, take: 50, relations: ['assignedAgent'] });
  }
}
