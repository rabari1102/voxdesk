import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CallAnalysis } from './entities/call-analysis.entity';
import { Call } from '../call-handler/entities/call.entity';
import { CallTranscript } from '../transcription/entities/transcript.entity';
import { AnalysisService } from './analysis.service';
import { AnalysisProcessor } from './analysis.processor';
import { QUEUE_NAMES } from '../../queues/queue.constants';

@Module({
  imports: [
    TypeOrmModule.forFeature([CallAnalysis, Call, CallTranscript]),
    BullModule.registerQueue({ name: QUEUE_NAMES.AI_ANALYSIS }),
  ],
  providers: [AnalysisService, AnalysisProcessor],
  exports: [AnalysisService],
})
export class AiAnalyzerModule {}
