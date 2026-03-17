export const QUEUE_NAMES = {
  AI_ANALYSIS:   'ai-analysis',
  NOTIFICATIONS: 'notifications',
  TRANSCRIPTION: 'transcription',
  TICKET:        'ticket-automation',
} as const;

export const JOB_NAMES = {
  ANALYZE_CALL:       'analyze-call',
  MISSED_CALL_ALERT:  'missed-call-alert',
  FCM_PUSH:           'fcm-push',
  SEND_EMAIL:         'send-email',
  PROCESS_TRANSCRIPT: 'process-transcript',
  AUTO_CREATE_TICKET: 'auto-create-ticket',
} as const;
