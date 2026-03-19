import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { QUEUE_NAMES, JOB_NAMES } from '../../queues/queue.constants';

@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationsProcessor {
  private readonly logger = new Logger(NotificationsProcessor.name);

  @Process(JOB_NAMES.MISSED_CALL_ALERT)
  async handleMissedCallAlert(job: Job<{ callId: string; tenantId: string; fromNumber: string }>): Promise<void> {
    const { callId, fromNumber } = job.data;
    this.logger.log(`Sending missed call alert for call ${callId} from ${fromNumber}`);
    // TODO: Send FCM push + email to available agents in tenant
  }

  @Process(JOB_NAMES.FCM_PUSH)
  async handleFcmPush(job: Job<any>): Promise<void> {
    this.logger.log(`Sending FCM push: ${JSON.stringify(job.data)}`);
    // TODO: firebase-admin sendMulticast to tenant agents
  }
}
