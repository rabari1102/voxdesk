import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { CallAnalysis, AnalysisStatus, Sentiment } from './entities/call-analysis.entity';
import { Call } from '../call-handler/entities/call.entity';
import { CallTranscript } from '../transcription/entities/transcript.entity';
import {
  CALL_SUMMARY_SYSTEM_PROMPT,
  buildCallAnalysisPrompt,
} from './prompts/call-summary.prompt';

@Injectable()
export class AnalysisService {
  private readonly logger = new Logger(AnalysisService.name);
  private readonly openai: OpenAI;

  constructor(
    @InjectRepository(CallAnalysis)
    private analysisRepo: Repository<CallAnalysis>,
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    @InjectRepository(CallTranscript)
    private transcriptRepo: Repository<CallTranscript>,
    private config: ConfigService,
  ) {
    this.openai = new OpenAI({ apiKey: config.get('openai.apiKey') });
  }

  async analyzeCall(callId: string): Promise<CallAnalysis> {
    // Get or create analysis record
    let analysis = await this.analysisRepo.findOne({ where: { callId } });
    if (!analysis) {
      analysis = this.analysisRepo.create({ callId, status: AnalysisStatus.PENDING });
      analysis = await this.analysisRepo.save(analysis);
    }

    await this.analysisRepo.update(analysis.id, { status: AnalysisStatus.PROCESSING });

    try {
      const call = await this.callRepo.findOne({ where: { id: callId } });
      const transcripts = await this.transcriptRepo.find({
        where: { callId },
        order: { startTime: 'ASC' },
      });

      // Build full transcript text
      const transcriptText = transcripts.length > 0
        ? transcripts.map(t => `${t.speaker.toUpperCase()}: ${t.text}`).join('\n')
        : call?.transcriptText || 'No transcript available';

      const prompt = buildCallAnalysisPrompt(
        transcriptText,
        call?.durationSeconds || 0,
      );

      const response = await this.openai.chat.completions.create({
        model: this.config.get<string>('openai.model') || 'gpt-4o',
        messages: [
          { role: 'system', content: CALL_SUMMARY_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
        max_tokens: 600,
      });

      const tokensUsed = response.usage?.total_tokens || 0;
      const raw = response.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(raw);

      const updated: Partial<CallAnalysis> = {
        status: AnalysisStatus.COMPLETED,
        summary: parsed.summary,
        sentiment: parsed.sentiment as Sentiment,
        sentimentScore: parsed.sentimentScore,
        intent: parsed.intent,
        actionItems: parsed.actionItems || [],
        keyTopics: parsed.keyTopics || [],
        tokensUsed,
      };

      await this.analysisRepo.update(analysis.id, updated);
      this.logger.log(`Analysis complete for call ${callId} — ${tokensUsed} tokens used`);

      return { ...analysis, ...updated } as CallAnalysis;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Analysis failed for call ${callId}: ${msg}`);
      await this.analysisRepo.update(analysis.id, {
        status: AnalysisStatus.FAILED,
        errorMessage: msg,
      });
      throw error;
    }
  }

  async getAnalysisByCallId(callId: string): Promise<CallAnalysis | null> {
    return this.analysisRepo.findOne({ where: { callId } });
  }
}
