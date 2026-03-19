import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { Call } from '../call-handler/entities/call.entity';
import { TicketsService } from './tickets.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket, Call])],
  providers: [TicketsService],
  exports: [TicketsService],
})
export class TicketsModule {}
