import { Injectable } from '@nestjs/common';
import * as twilio from 'twilio';

@Injectable()
export class TwimlBuilder {
  /**
   * Build TwiML for inbound call — play greeting, gather IVR input
   */
  buildInboundGreeting(tenantName: string): string {
    const twiml = new twilio.twiml.VoiceResponse();
    const gather = twiml.gather({
      numDigits: '1',
      action: '/api/calls/ivr-response',
      method: 'POST',
      timeout: 5,
    });
    gather.say(
      { voice: 'alice', language: 'en-US' },
      `Thank you for calling ${tenantName}. Press 1 for sales, Press 2 for support, Press 3 to speak with the next available agent.`,
    );
    twiml.say({ voice: 'alice' }, 'We did not receive your input. Please call back.');
    return twiml.toString();
  }

  /**
   * Connect caller to available agent or play hold music
   */
  buildConnectToAgent(agentPhoneNumber?: string): string {
    const twiml = new twilio.twiml.VoiceResponse();
    if (agentPhoneNumber) {
      const dial = twiml.dial({ callerId: process.env.TWILIO_PHONE_NUMBER, record: 'record-from-answer' });
      dial.number(agentPhoneNumber);
    } else {
      twiml.say({ voice: 'alice' }, 'All agents are currently busy. Please leave a message after the tone.');
      twiml.record({ maxLength: 120, transcribe: false, action: '/api/calls/voicemail' });
    }
    return twiml.toString();
  }

  /**
   * Build IVR menu response TwiML
   */
  buildIvrResponse(digit: string): string {
    const twiml = new twilio.twiml.VoiceResponse();
    const messages: Record<string, string> = {
      '1': 'Connecting you to our sales team.',
      '2': 'Connecting you to support.',
      '3': 'Please hold while we connect you to an agent.',
    };
    twiml.say({ voice: 'alice' }, messages[digit] || 'Invalid option. Please call back.');
    if (['1', '2', '3'].includes(digit)) {
      twiml.redirect('/api/calls/connect-agent');
    }
    return twiml.toString();
  }

  /**
   * Build TwiML to initiate outbound call
   */
  buildOutboundCall(message: string): string {
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say({ voice: 'alice', language: 'en-US' }, message);
    return twiml.toString();
  }

  /**
   * Voicemail confirmation
   */
  buildVoicemailResponse(): string {
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say({ voice: 'alice' }, 'Your message has been recorded. We will get back to you shortly. Goodbye.');
    twiml.hangup();
    return twiml.toString();
  }
}
