import {
  WebSocketGateway, WebSocketServer,
  SubscribeMessage, ConnectedSocket,
  MessageBody, OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/agent' })
export class AgentGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(AgentGateway.name);
  private connectedAgents = new Map<string, string>(); // socketId → agentId

  handleConnection(client: Socket): void {
    this.logger.log(`Agent connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.connectedAgents.delete(client.id);
    this.logger.log(`Agent disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-tenant')
  handleJoinTenant(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { tenantId: string; agentId: string },
  ): void {
    client.join(`tenant:${data.tenantId}`);
    this.connectedAgents.set(client.id, data.agentId);
    this.logger.log(`Agent ${data.agentId} joined tenant room ${data.tenantId}`);
    client.emit('joined', { success: true, room: `tenant:${data.tenantId}` });
  }

  /** Push new call event to all agents in a tenant room */
  emitNewCall(tenantId: string, callData: any): void {
    this.server.to(`tenant:${tenantId}`).emit('new-call', callData);
  }

  /** Push call status update */
  emitCallUpdate(tenantId: string, update: any): void {
    this.server.to(`tenant:${tenantId}`).emit('call-update', update);
  }

  /** Push live transcript segment */
  emitTranscriptSegment(tenantId: string, segment: any): void {
    this.server.to(`tenant:${tenantId}`).emit('transcript-segment', segment);
  }

  /** Push AI analysis result */
  emitAnalysisComplete(tenantId: string, analysis: any): void {
    this.server.to(`tenant:${tenantId}`).emit('analysis-complete', analysis);
  }
}
