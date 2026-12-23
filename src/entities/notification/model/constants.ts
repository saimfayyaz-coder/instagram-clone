// Must match the server's utils/notificationTypes.js
export const NOTIFICATION_TYPES = {
  POST_LIKE: 'post_like',
  POST_COMMENT: 'post_comment',
  USER_FOLLOW: 'user_follow',
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];

export const NOTIFICATION_CHANNELS = {
  LIKES: 'likes',
  COMMENTS: 'comments',
  FOLLOWS: 'follows',
  GENERAL: 'general',
} as const;

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[keyof typeof NOTIFICATION_CHANNELS];

export const NOTIFICATIONS_CONFIG = {
  PAGE_SIZE: 20,
  // Enough rows to fill the screen while the first page loads
  SKELETON_ROWS: 8,
  // Rows older than this many days leave 'This week', then 'This month'
  WEEK_DAYS: 7,
  MONTH_DAYS: 30,
} as const;

export const NOTIFICATION_SECTIONS = {
  TODAY: 'today',
  THIS_WEEK: 'thisWeek',
  THIS_MONTH: 'thisMonth',
  EARLIER: 'earlier',
} as const;

export type NotificationSection = (typeof NOTIFICATION_SECTIONS)[keyof typeof NOTIFICATION_SECTIONS];

export const NOTIFICATION_ROW_KINDS = {
  SECTION: 'section',
  NOTIFICATION: 'notification',
} as const;
