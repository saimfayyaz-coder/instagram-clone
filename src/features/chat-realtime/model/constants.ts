// Must match what the server publishes (integrations/realtime.js callers)
export const REALTIME_EVENTS = {
  MESSAGE_NEW: 'message:new',
  MESSAGE_REACTION: 'message:reaction',
  CONVERSATION_READ: 'conversation:read',
  TYPING: 'typing',
  NOTIFICATION_NEW: 'notification:new',
} as const;

export const CHAT_REALTIME_CONFIG = {
  // "Typing..." hides this long after the last typing signal
  TYPING_VISIBLE_MS: 5000,
  // Keeps "Active now" true while the app is open; under the 3 min "Active now" window
  HEARTBEAT_MS: 60 * 1000,
} as const;
