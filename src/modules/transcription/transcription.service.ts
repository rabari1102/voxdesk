import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { CallTranscript, Speaker } from './entities/transcript.entity';
import { Call } from '../call-handler/entities/call.entity';
import { QUEUE_NAMES, JOB_NAMES } from '../../queues/queue.constants';

@Injectable()
export class TranscriptionService {
  private readonly logger = new Logger(TranscriptionService.name);

  constructor(
    @InjectRepository(CallTranscript)
    private transcriptRepo: Repository<CallTranscript>,
    @InjectRepository(Call)
    private callRepo: Repository<Call>,
    @InjectQueue(QUEUE_NAMES.NOTIFICATIONS)
    private notifyQueue: Queue,
  ) {}

  /**
   * Process Deepgram real-time transcript webhook
   */
  async processDeepgramWebhook(payload: any): Promise<void> {
    try {
      const { metadata, results } = payload;
      const callSid = metadata?.request_id; // Map to call via stored metadata

      if (!results?.channels?.[0]?.alternatives?.[0]) return;

      const alternative = results.channels[0].alternatives[0];
      const words = alternative.words || [];

      if (!alternative.transcript?.trim()) return;

      // Find call by some identifier (in production, store mapping when starting transcription)
      const segments = this.groupIntoSegments(words);

      for (const segment of segments) {
        const transcript = this.transcriptRepo.create({
          callId: payload.callId || callSid,
          speaker: segment.speaker,
          text: segment.text,
          confidence: segment.confidence,
          startTime: segment.start,
          endTime: segment.end,
        });
        await this.transcriptRepo.save(transcript);
      }

      // Broadcast to WebSocket for live agent dashboard
      await this.notifyQueue.add(
        JOB_NAMES.FCM_PUSH,
        { type: 'transcript-segment', callId: payload.callId, text: alternative.transcript },
        { removeOnComplete: true },
      );
    } catch (error) {
      this.logger.error('Error processing Deepgram webhook:', error);
    }
  }

  private groupIntoSegments(words: any[]): Array<{
    speaker: Speaker; text: string; confidence: number; start: number; end: number;
  }> {
    if (!words.length) return [];
    const segments: any[] = [];
    let current = { speaker: words[0].speaker || 0, words: [words[0]] };

    for (let i = 1; i < words.length; i++) {
      if (words[i].speaker === current.speaker) {
        current.words.push(words[i]);
      } else {
        segments.push(current);
        current = { speaker: words[i].speaker || 0, words: [words[i]] };
      }
    }
    segments.push(current);

    return segments.map(seg => ({
      speaker: seg.speaker === 0 ? Speaker.AGENT : Speaker.CALLER,
      text: seg.words.map((w: any) => w.word).join(' '),
      confidence: seg.words.reduce((s: number, w: any) => s + (w.confidence || 0), 0) / seg.words.length,
      start: seg.words[0].start,
      end: seg.words[seg.words.length - 1].end,
    }));
  }

  async getTranscriptForCall(callId: string): Promise<CallTranscript[]> {
    return this.transcriptRepo.find({
      where: { callId },
      order: { startTime: 'ASC' },
    });
  }
}
