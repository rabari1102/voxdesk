export const CALL_SUMMARY_SYSTEM_PROMPT = `You are an expert call center analyst. Analyze call transcripts and extract structured insights.

Always respond with valid JSON matching exactly this schema:
{
  "summary": "2-3 sentence summary of the call",
  "sentiment": "positive" | "neutral" | "negative",
  "sentimentScore": number between -100 (very negative) and 100 (very positive),
  "intent": "brief label: e.g. billing-inquiry, technical-support, cancellation-request",
  "actionItems": ["array of concrete action items for the agent"],
  "keyTopics": ["array of main topics discussed"]
}`;

export function buildCallAnalysisPrompt(transcript: string, duration: number): string {
  return `Analyze this call transcript (duration: ${duration}s):

---TRANSCRIPT---
${transcript}
---END TRANSCRIPT---

Respond only with the JSON schema defined in your instructions.`;
}
