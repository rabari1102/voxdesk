/**
 * Simulate an inbound call webhook (for local testing without real Twilio)
 * Run: npx ts-node -r tsconfig-paths/register scripts/simulate-call.ts
 */
import axios from 'axios';

const BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

async function simulateInboundCall() {
  console.log('📞 Simulating inbound call...');

  const callSid = `CA${Math.random().toString(36).substring(2, 34)}`;

  // 1. Simulate inbound call
  const inboundRes = await axios.post(`${BASE_URL}/calls/inbound`, {
    CallSid: callSid,
    From: '+919876543210',
    To: '+15005550006',
    CallStatus: 'ringing',
    AccountSid: 'ACtest123',
  }, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  console.log('✅ Inbound call TwiML:', inboundRes.data.substring(0, 100) + '...');

  // 2. Simulate in-progress
  await axios.post(`${BASE_URL}/calls/status`, {
    CallSid: callSid,
    CallStatus: 'in-progress',
  });
  console.log('✅ Call in progress');

  // 3. Simulate completion
  await axios.post(`${BASE_URL}/calls/status`, {
    CallSid: callSid,
    CallStatus: 'completed',
    CallDuration: '127',
    RecordingUrl: 'https://api.twilio.com/recording/RE123test',
    RecordingSid: 'RE123test',
  });
  console.log('✅ Call completed — AI analysis queued');
  console.log('📋 Check tickets endpoint for auto-created ticket');
}

simulateInboundCall().catch(console.error);
