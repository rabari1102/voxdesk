import { Controller, Post, Body, HttpCode, Logger, UseGuards, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TranscriptionService } from './transcription.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Transcription')
@Controller('transcription')
export class TranscriptionController {
  private readonly logger = new Logger(TranscriptionController.name);

  constructor(private readonly transcriptionService: TranscriptionService) {}

  /** Deepgram webhook — receives real-time transcript segments */
  @Post('deepgram-webhook')
  @HttpCode(200)
  async handleDeepgramWebhook(@Body() body: any): Promise<{ received: boolean }> {
    await this.transcriptionService.processDeepgramWebhook(body);
    return { received: true };
  }

  /** Get full transcript for a call */
  @Get('call/:callId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get call transcript segments' })
  async getTranscript(@Param('callId') callId: string) {
    return this.transcriptionService.getTranscriptForCall(callId);
  }
}
