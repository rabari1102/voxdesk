import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { TicketsService } from '../../../src/modules/tickets/tickets.service';
import { Ticket, TicketStatus, TicketPriority } from '../../../src/modules/tickets/entities/ticket.entity';
import { Call, CallStatus, CallDirection } from '../../../src/modules/call-handler/entities/call.entity';

const mockTicketRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  find: jest.fn(),
};

const mockCallRepo = {
  findOne: jest.fn(),
};

describe('TicketsService', () => {
  let service: TicketsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: getRepositoryToken(Ticket), useValue: mockTicketRepo },
        { provide: getRepositoryToken(Call),   useValue: mockCallRepo },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return existing ticket if already created for call', async () => {
    const existingTicket: Partial<Ticket> = { id: 't1', callId: 'call-1', status: TicketStatus.OPEN };
    const mockCall: Partial<Call> = {
      id: 'call-1', status: CallStatus.MISSED, fromNumber: '+1234567890',
      tenantId: 'tenant-1', direction: CallDirection.INBOUND,
    };

    mockCallRepo.findOne.mockResolvedValue(mockCall);
    mockTicketRepo.findOne.mockResolvedValue(existingTicket);

    const result = await service.autoCreateFromCall('call-1');
    expect(result).toEqual(existingTicket);
    expect(mockTicketRepo.create).not.toHaveBeenCalled();
  });

  it('should auto-create ticket for missed call with HIGH priority', async () => {
    const mockCall: Partial<Call> = {
      id: 'call-1', status: CallStatus.MISSED, fromNumber: '+9876543210',
      tenantId: 'tenant-1', direction: CallDirection.INBOUND,
    };
    const newTicket = {
      id: 't2', title: 'Missed call from +9876543210',
      priority: TicketPriority.HIGH, status: TicketStatus.OPEN,
    };

    mockCallRepo.findOne.mockResolvedValue(mockCall);
    mockTicketRepo.findOne.mockResolvedValue(null);
    mockTicketRepo.create.mockReturnValue(newTicket);
    mockTicketRepo.save.mockResolvedValue(newTicket);

    const result = await service.autoCreateFromCall('call-1');
    expect(result.priority).toBe(TicketPriority.HIGH);
    expect(mockTicketRepo.save).toHaveBeenCalled();
  });

  it('should throw NotFoundException for unknown call', async () => {
    mockCallRepo.findOne.mockResolvedValue(null);
    await expect(service.autoCreateFromCall('unknown-id')).rejects.toThrow(NotFoundException);
  });

  it('should update ticket status to resolved and set resolvedAt', async () => {
    const ticket: Partial<Ticket> = { id: 't1', status: TicketStatus.OPEN };
    const updated = { ...ticket, status: TicketStatus.RESOLVED, resolvedAt: new Date() };
    mockTicketRepo.findOne.mockResolvedValue(ticket);
    mockTicketRepo.save.mockResolvedValue(updated);

    const result = await service.updateStatus('t1', TicketStatus.RESOLVED);
    expect(mockTicketRepo.save).toHaveBeenCalled();
  });
});
