import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Tenant } from '../../tenants/entities/tenant.entity';
import { Agent } from '../../agents/entities/agent.entity';
import { Call } from '../../call-handler/entities/call.entity';

export enum TicketStatus { OPEN = 'open', IN_PROGRESS = 'in_progress', PENDING = 'pending', RESOLVED = 'resolved', CLOSED = 'closed' }
export enum TicketPriority { LOW = 'low', MEDIUM = 'medium', HIGH = 'high', URGENT = 'urgent' }

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.OPEN })
  status: TicketStatus;

  @Column({ type: 'enum', enum: TicketPriority, default: TicketPriority.MEDIUM })
  priority: TicketPriority;

  @Column({ nullable: true, length: 50 })
  category: string;

  @Column({ length: 20, name: 'caller_number' })
  callerNumber: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Call, { nullable: true })
  @JoinColumn({ name: 'call_id' })
  call: Call;

  @Column({ nullable: true, name: 'call_id' })
  callId: string;

  @ManyToOne(() => Agent, { nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assignedTo: Agent;

  @Column({ nullable: true, name: 'assigned_to' })
  assignedToId: string;

  @Column({ nullable: true, type: 'timestamptz', name: 'resolved_at' })
  resolvedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
