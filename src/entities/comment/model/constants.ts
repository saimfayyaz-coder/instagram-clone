export const COMMENTS_CONFIG = {
  PAGE_SIZE: 20,
  // Mirrors the server's COMMENT_LIMITS.MAX_LENGTH; keep both in sync
  MAX_LENGTH: 2200,
  // The length counter appears once a comment is this long
  COUNTER_FROM: 2000,
  // Starts loading the next page about one screen before the end
  END_REACHED_THRESHOLD: 1,
  SNAP_POINTS: ['70%', '95%'],
  // Comments shown before the server saves them use this id prefix
  PENDING_ID_PREFIX: 'pending-',
} as const;
