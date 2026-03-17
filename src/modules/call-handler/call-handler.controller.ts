import {
  Controller, Post, Body, Headers, Res,
  HttpCode, Logger, Get, Param, UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CallHandlerService } from './call-handler.service';
import { InboundCallWebhook } from './webhooks/inbound-call.webhook';
import { CallStatusWebhook } from './webhooks/call-status.webhook';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InitiateCallDto } from './dto/initiate-call.dto';

@ApiTags('Calls')
@Controller('calls')
export class CallHandlerController {
  private readonly logger = new Logger(CallHandlerController.name);

  constructor(
    private readonly callService: CallHandlerService,
    private readonly inboundWebhook: InboundCallWebhook,
    private readonly statusWebhook: CallStatusWebhook,
  ) {}

  /**
   * Twilio webhook: incoming call
   */
  @Post('inbound')
  @HttpCode(200)
  async handleInbound(@Body() body: any, @Res() res: Response): Promise<void> {
    this.logger.log(`Inbound call webhook from ${body.From}`);
    const twiml = await this.inboundWebhook.handle(body);
    res.setHeader('Content-Type', 'text/xml');
    res.send(twiml);
  }

  /**
   * Twilio webhook: IVR menu response
   */
  @Post('ivr-response')
  @HttpCode(200)
  async handleIvrResponse(@Body() body: any, @Res() res: Response): Promise<void> {
    const twiml = await this.callService.handleIvrInput(body.Digits, body.CallSid);
    res.setHeader('Content-Type', 'text/xml');
    res.send(twiml);
  }

  /**
   * Twilio webhook: connect to agent
   */
  @Post('connect-agent')
  @HttpCode(200)
  async connectAgent(@Body() body: any, @Res() res: Response): Promise<void> {
    const twiml = await this.callService.connectToAvailableAgent(body.CallSid);
    res.setHeader('Content-Type', 'text/xml');
    res.send(twiml);
  }

  /**
   * Twilio status callback — fired at each call state change
   */
  @Post('status')
  @HttpCode(204)
  async handleStatus(@Body() body: any): Promise<void> {
    await this.statusWebhook.handle(body);
  }

  /**
   * Twilio recording callback
   */
  @Post('recording')
  @HttpCode(204)
  async handleRecording(@Body() body: any): Promise<void> {
    await this.callService.handleRecordingCallback(body);
  }

  /**
   * Twilio voicemail callback
   */
  @Post('voicemail')
  @HttpCode(200)
  async handleVoicemail(@Body() body: any, @Res() res: Response): Promise<void> {
    const twiml = await this.callService.handleVoicemail(body);
    res.setHeader('Content-Type', 'text/xml');
    res.send(twiml);
  }

  /**
   * REST: initiate outbound call
   */
  @Post('outbound')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initiate an outbound call' })
  async initiateOutbound(@Body() dto: InitiateCallDto): Promise<{ callSid: string; callId: string }> {
    return this.callService.initiateOutboundCall(dto);
  }

  /**
   * REST: get call details
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getCall(@Param('id') id: string) {
    return this.callService.getCallById(id);
  }

  /**
   * REST: get calls list
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getCalls(): Promise<any[]> {
    return this.callService.getRecentCalls();
  }
}
