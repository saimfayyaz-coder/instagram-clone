// Must match the server's utils/chatLimits.js
export const MESSAGE_REACTIONS = ['❤️', '😂', '😮', '😢', '😡', '👍'] as const;

export type MessageReactionEmoji = (typeof MESSAGE_REACTIONS)[number];

// Double-tapping a message reacts with this, like Instagram
export const DOUBLE_TAP_REACTION: MessageReactionEmoji = '❤️';

export const MESSAGE_TYPES = {
  TEXT: 'text',
} as const;

export type MessageType = (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];

export const MESSAGE_STATUS = {
  PENDING: 'pending',
  FAILED: 'failed',
} as const;

export type MessageStatus = (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];

export const MESSAGES_CONFIG = {
  PAGE_SIZE: 30,
  MAX_LENGTH: 1000,
  PENDING_ID_PREFIX: 'pending-',
  // A longer gap between two messages starts a new block with a time label
  TIME_GAP_MS: 60 * 60 * 1000,
  // Time labels within this show the weekday instead of the date
  WEEKDAY_LABEL_MS: 7 * 24 * 60 * 60 * 1000,
} as const;

export const MESSAGE_ROW_KINDS = {
  TIME: 'time',
  MESSAGE: 'message',
} as const;

// Where a bubble sits in a run of messages from the same person; it shapes the corners
export const BUBBLE_POSITIONS = {
  SINGLE: 'single',
  FIRST: 'first',
  MIDDLE: 'middle',
  LAST: 'last',
} as const;

export type BubblePosition = (typeof BUBBLE_POSITIONS)[keyof typeof BUBBLE_POSITIONS];
