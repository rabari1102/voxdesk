import { TwimlBuilder } from '../../../src/modules/call-handler/twiml/twiml.builder';

describe('TwimlBuilder', () => {
  let builder: TwimlBuilder;

  beforeEach(() => {
    builder = new TwimlBuilder();
  });

  it('should build inbound greeting TwiML with tenant name', () => {
    const twiml = builder.buildInboundGreeting('Acme Corp');
    expect(twiml).toContain('Acme Corp');
    expect(twiml).toContain('<Gather');
    expect(twiml).toContain('numDigits="1"');
  });

  it('should build IVR response for digit 1', () => {
    const twiml = builder.buildIvrResponse('1');
    expect(twiml).toContain('sales');
  });

  it('should build IVR response for digit 2', () => {
    const twiml = builder.buildIvrResponse('2');
    expect(twiml).toContain('support');
  });

  it('should build voicemail response with hangup', () => {
    const twiml = builder.buildVoicemailResponse();
    expect(twiml).toContain('<Hangup');
  });

  it('should build outbound call TwiML with message', () => {
    const twiml = builder.buildOutboundCall('Hello from VoxDesk');
    expect(twiml).toContain('Hello from VoxDesk');
  });
});
