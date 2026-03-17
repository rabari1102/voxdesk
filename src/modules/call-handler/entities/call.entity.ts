import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { Agent } from '../../agents/entities/agent.entity';

export enum CallDirection { INBOUND = 'inbound', OUTBOUND = 'outbound' }
export enum CallStatus {
  INITIATED = 'initiated',
  RINGING   = 'ringing',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  MISSED    = 'missed',
  FAILED    = 'failed',
  BUSY      = 'busy',
  NO_ANSWER = 'no-answer',
}

@Entity('calls')
export class Call {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50, name: 'twilio_sid' })
  twilioSid: string;

  @Column({ type: 'enum', enum: CallDirection })
  direction: CallDirection;

  @Column({ type: 'enum', enum: CallStatus, default: CallStatus.INITIATED })
  status: CallStatus;

  @Column({ length: 20 })
  fromNumber: string;

  @Column({ length: 20 })
  toNumber: string;

  @Column({ nullable: true })
  durationSeconds: number;

  @Column({ nullable: true, length: 500, name: 'recording_url' })
  recordingUrl: string;

  @Column({ nullable: true, length: 100, name: 'recording_sid' })
  recordingSid: string;

  @Column({ nullable: true, length: 500 })
  transcriptText: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Agent, { nullable: true })
  @JoinColumn({ name: 'assigned_agent_id' })
  assignedAgent: Agent;

  @Column({ nullable: true, name: 'assigned_agent_id' })
  assignedAgentId: string;

  @Column({ nullable: true, type: 'timestamptz', name: 'started_at' })
  startedAt: Date;

  @Column({ nullable: true, type: 'timestamptz', name: 'ended_at' })
  endedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
