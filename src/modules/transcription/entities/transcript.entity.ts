import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Call } from '../../call-handler/entities/call.entity';

export enum Speaker { AGENT = 'agent', CALLER = 'caller', UNKNOWN = 'unknown' }

@Entity('call_transcripts')
export class CallTranscript {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Call)
  @JoinColumn({ name: 'call_id' })
  call: Call;

  @Column({ name: 'call_id' })
  callId: string;

  @Column({ type: 'enum', enum: Speaker, default: Speaker.UNKNOWN })
  speaker: Speaker;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'float', nullable: true })
  confidence: number;

  @Column({ type: 'float', nullable: true, name: 'start_time' })
  startTime: number;

  @Column({ type: 'float', nullable: true, name: 'end_time' })
  endTime: number;

  @CreateDateColumn()
  createdAt: Date;
}
