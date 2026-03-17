import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Call, CallStatus } from '../entities/call.entity';
import { QUEUE_NAMES } from '../../../queues/queue.constants';

export interface TwilioStatusCallbackPayload {
  CallSid: string;
  CallStatus: string;
  CallDuration?: string;
  RecordingUrl?: string;
  RecordingSid?: string;
}

const TWILIO_TO_INTERNAL_STATUS: Record<string, CallStatus> = {
  'initiated':    CallStatus.INITIATED,
  'ringing':      CallStatus.RINGING,
  'in-progress':  CallStatus.IN_PROGRESS,
  'completed':    CallStatus.COMPLETED,
  'failed':       CallStatus.FAILED,
  'busy':         CallStatus.BUSY,
  'no-answer':    CallStatus.NO_ANSWER,
};

@Injectable()
export class CallStatusWebhook {
  private readonly logger = new Logger(CallStatusWebhook.name);

  constructor(
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    @InjectQueue(QUEUE_NAMES.AI_ANALYSIS)
    private aiQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATIONS)
    private notifyQueue: Queue,
  ) {}

  async handle(payload: TwilioStatusCallbackPayload): Promise<void> {
    this.logger.log(`Call ${payload.CallSid} status: ${payload.CallStatus}`);

    const call = await this.callRepo.findOne({ where: { twilioSid: payload.CallSid } });
    if (!call) {
      this.logger.warn(`Call not found for SID: ${payload.CallSid}`);
      return;
    }

    const newStatus = TWILIO_TO_INTERNAL_STATUS[payload.CallStatus] || CallStatus.FAILED;
    const updates: Partial<Call> = { status: newStatus };

    if (payload.CallDuration) {
      updates.durationSeconds = parseInt(payload.CallDuration, 10);
    }
    if (payload.RecordingUrl) {
      updates.recordingUrl = `${payload.RecordingUrl}.mp3`;
      updates.recordingSid = payload.RecordingSid;
    }
    if (newStatus === CallStatus.COMPLETED || newStatus === CallStatus.MISSED) {
      updates.endedAt = new Date();
    }

    await this.callRepo.update(call.id, updates);

    // Queue AI analysis after call completes
    if (newStatus === CallStatus.COMPLETED) {
      await this.aiQueue.add(
        'analyze-call',
        { callId: call.id, tenantId: call.tenantId },
        { delay: 2000, attempts: 3, backoff: { type: 'exponential', delay: 5000 } },
      );
    }

    // Notify agents of missed calls
    if (newStatus === CallStatus.MISSED || newStatus === CallStatus.NO_ANSWER) {
      await this.notifyQueue.add(
        'missed-call-alert',
        { callId: call.id, tenantId: call.tenantId, fromNumber: call.fromNumber },
        { attempts: 3, backoff: { type: 'fixed', delay: 3000 } },
      );
    }
  }
}
