import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CallTranscript } from './entities/transcript.entity';
import { Call } from '../call-handler/entities/call.entity';
import { TranscriptionController } from './transcription.controller';
import { TranscriptionService } from './transcription.service';
import { QUEUE_NAMES } from '../../queues/queue.constants';

@Module({
  imports: [
    TypeOrmModule.forFeature([CallTranscript, Call]),
    BullModule.registerQueue({ name: QUEUE_NAMES.NOTIFICATIONS }),
  ],
  controllers: [TranscriptionController],
  providers: [TranscriptionService],
  exports: [TranscriptionService],
})
export class TranscriptionModule {}
