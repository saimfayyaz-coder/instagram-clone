// Product events sent to analytics. Names are object_action in the past tense.
export const ANALYTICS_EVENTS = {
  USER_SIGNED_UP: 'user_signed_up',
  EMAIL_VERIFIED: 'email_verified',
  USER_LOGGED_IN: 'user_logged_in',
  USER_LOGGED_OUT: 'user_logged_out',
  PASSWORD_RESET: 'password_reset',
  POST_CREATED: 'post_created',
  POST_DELETED: 'post_deleted',
  POST_LIKED: 'post_liked',
  POST_UNLIKED: 'post_unliked',
  COMMENT_ADDED: 'comment_added',
  COMMENT_DELETED: 'comment_deleted',
  USER_FOLLOWED: 'user_followed',
  USER_UNFOLLOWED: 'user_unfollowed',
  PROFILE_UPDATED: 'profile_updated',
  AVATAR_UPDATED: 'avatar_updated',
  MESSAGE_SENT: 'message_sent',
  MESSAGE_REACTED: 'message_reacted',
} as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
