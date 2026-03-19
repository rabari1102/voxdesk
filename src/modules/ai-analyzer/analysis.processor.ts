import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { AnalysisService } from './analysis.service';
import { QUEUE_NAMES, JOB_NAMES } from '../../queues/queue.constants';

@Processor(QUEUE_NAMES.AI_ANALYSIS)
export class AnalysisProcessor {
  private readonly logger = new Logger(AnalysisProcessor.name);

  constructor(private readonly analysisService: AnalysisService) {}

  @Process(JOB_NAMES.ANALYZE_CALL)
  async handleAnalyzeCall(job: Job<{ callId: string; tenantId: string }>): Promise<void> {
    const { callId, tenantId } = job.data;
    this.logger.log(`Processing AI analysis job for call ${callId} (tenant: ${tenantId})`);
    try {
      await this.analysisService.analyzeCall(callId);
    } catch (error) {
      this.logger.error(`AI analysis failed for call ${callId}:`, error);
      throw error; // Bull will retry
    }
  }
}
