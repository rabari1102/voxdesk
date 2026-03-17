import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Call } from './entities/call.entity';
import { Tenant } from '../tenants/entities/tenant.entity';
import { CallHandlerController } from './call-handler.controller';
import { CallHandlerService } from './call-handler.service';
import { InboundCallWebhook } from './webhooks/inbound-call.webhook';
import { CallStatusWebhook } from './webhooks/call-status.webhook';
import { TwimlBuilder } from './twiml/twiml.builder';
import { QUEUE_NAMES } from '../../queues/queue.constants';

@Module({
  imports: [
    TypeOrmModule.forFeature([Call, Tenant]),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.AI_ANALYSIS },
      { name: QUEUE_NAMES.NOTIFICATIONS },
    ),
  ],
  controllers: [CallHandlerController],
  providers: [CallHandlerService, InboundCallWebhook, CallStatusWebhook, TwimlBuilder],
  exports: [CallHandlerService],
})
export class CallHandlerModule {}
