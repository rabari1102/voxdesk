import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, OneToOne, JoinColumn,
} from 'typeorm';
import { Call } from '../../call-handler/entities/call.entity';

export enum Sentiment { POSITIVE = 'positive', NEUTRAL = 'neutral', NEGATIVE = 'negative' }
export enum AnalysisStatus { PENDING = 'pending', PROCESSING = 'processing', COMPLETED = 'completed', FAILED = 'failed' }

@Entity('call_analyses')
export class CallAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Call)
  @JoinColumn({ name: 'call_id' })
  call: Call;

  @Column({ name: 'call_id' })
  callId: string;

  @Column({ type: 'enum', enum: AnalysisStatus, default: AnalysisStatus.PENDING })
  status: AnalysisStatus;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'enum', enum: Sentiment, nullable: true })
  sentiment: Sentiment;

  @Column({ nullable: true, length: 100 })
  intent: string;

  @Column({ type: 'jsonb', nullable: true, name: 'action_items' })
  actionItems: string[];

  @Column({ type: 'jsonb', nullable: true, name: 'key_topics' })
  keyTopics: string[];

  @Column({ type: 'integer', nullable: true, name: 'sentiment_score' })
  sentimentScore: number;

  @Column({ type: 'text', nullable: true, name: 'error_message' })
  errorMessage: string;

  @Column({ nullable: true, name: 'tokens_used' })
  tokensUsed: number;

  @CreateDateColumn()
  createdAt: Date;
}
