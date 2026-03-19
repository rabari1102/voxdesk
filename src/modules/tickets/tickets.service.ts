import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus, TicketPriority } from './entities/ticket.entity';
import { Call, CallStatus } from '../call-handler/entities/call.entity';
import { CallAnalysis } from '../ai-analyzer/entities/call-analysis.entity';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    @InjectRepository(Ticket) private ticketRepo: Repository<Ticket>,
    @InjectRepository(Call)   private callRepo: Repository<Call>,
  ) {}

  /**
   * Auto-create ticket from a completed or missed call
   */
  async autoCreateFromCall(callId: string, analysis?: CallAnalysis): Promise<Ticket> {
    const call = await this.callRepo.findOne({ where: { id: callId }, relations: ['tenant'] });
    if (!call) throw new NotFoundException(`Call ${callId} not found`);

    // Check if ticket already exists for this call
    const existing = await this.ticketRepo.findOne({ where: { callId } });
    if (existing) return existing;

    const isMissed = call.status === CallStatus.MISSED || call.status === CallStatus.NO_ANSWER;
    const priority = isMissed ? TicketPriority.HIGH : TicketPriority.MEDIUM;

    const ticket = this.ticketRepo.create({
      title: isMissed
        ? `Missed call from ${call.fromNumber}`
        : analysis?.summary
          ? analysis.summary.substring(0, 100)
          : `Call from ${call.fromNumber}`,
      description: analysis?.summary || `Call received from ${call.fromNumber}. Duration: ${call.durationSeconds || 0}s.`,
      status: TicketStatus.OPEN,
      priority,
      category: analysis?.intent || 'general',
      callerNumber: call.fromNumber,
      tenantId: call.tenantId,
      callId: call.id,
    });

    const saved = await this.ticketRepo.save(ticket);
    this.logger.log(`Auto-created ticket ${saved.id} for call ${callId}`);
    return saved;
  }

  async updateStatus(id: string, status: TicketStatus): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id } });
    if (!ticket) throw new NotFoundException(`Ticket ${id} not found`);

    ticket.status = status;
    if (status === TicketStatus.RESOLVED) ticket.resolvedAt = new Date();
    return this.ticketRepo.save(ticket);
  }

  async assignTicket(id: string, agentId: string): Promise<Ticket> {
    await this.ticketRepo.update(id, { assignedToId: agentId, status: TicketStatus.IN_PROGRESS });
    return this.ticketRepo.findOne({ where: { id }, relations: ['assignedTo', 'call'] });
  }

  async getTickets(tenantId: string, status?: TicketStatus): Promise<Ticket[]> {
    const where: any = { tenantId };
    if (status) where.status = status;
    return this.ticketRepo.find({ where, order: { createdAt: 'DESC' }, take: 100, relations: ['assignedTo', 'call'] });
  }

  async getTicketById(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id }, relations: ['assignedTo', 'call', 'tenant'] });
    if (!ticket) throw new NotFoundException(`Ticket ${id} not found`);
    return ticket;
  }
}
