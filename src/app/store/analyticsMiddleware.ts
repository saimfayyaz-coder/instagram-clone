import { isFulfilled, Middleware } from '@reduxjs/toolkit';
import { ANALYTICS_EVENTS, type AnalyticsEvent } from '@/shared/constants';
import { analytics } from '@/shared/lib/monitoring';

// Successful API calls that count as a product event, keyed by RTK Query endpoint name.
// Events carry no content or ids; who did it comes from analytics.identify.
const ENDPOINT_EVENTS: Record<string, (args: any) => AnalyticsEvent> = {
  signup: () => ANALYTICS_EVENTS.USER_SIGNED_UP,
  verifyOtp: () => ANALYTICS_EVENTS.EMAIL_VERIFIED,
  login: () => ANALYTICS_EVENTS.USER_LOGGED_IN,
  logout: () => ANALYTICS_EVENTS.USER_LOGGED_OUT,
  resetPassword: () => ANALYTICS_EVENTS.PASSWORD_RESET,
  createPost: () => ANALYTICS_EVENTS.POST_CREATED,
  deletePost: () => ANALYTICS_EVENTS.POST_DELETED,
  setLike: ({ like }) => (like ? ANALYTICS_EVENTS.POST_LIKED : ANALYTICS_EVENTS.POST_UNLIKED),
  createComment: () => ANALYTICS_EVENTS.COMMENT_ADDED,
  deleteComment: () => ANALYTICS_EVENTS.COMMENT_DELETED,
  setFollow: ({ follow }) =>
    follow ? ANALYTICS_EVENTS.USER_FOLLOWED : ANALYTICS_EVENTS.USER_UNFOLLOWED,
  updateProfile: () => ANALYTICS_EVENTS.PROFILE_UPDATED,
  uploadAvatar: () => ANALYTICS_EVENTS.AVATAR_UPDATED,
  sendMessage: () => ANALYTICS_EVENTS.MESSAGE_SENT,
  setMessageReaction: () => ANALYTICS_EVENTS.MESSAGE_REACTED,
};

// Product events come from here, so features never call analytics themselves
export const analyticsMiddleware: Middleware = () => next => action => {
  if (isFulfilled(action)) {
    const arg = (action as any).meta?.arg;
    const toEvent = arg?.endpointName ? ENDPOINT_EVENTS[arg.endpointName] : undefined;
    if (toEvent) {
      analytics.track(toEvent(arg.originalArgs ?? {}));
    }
  }
  return next(action);
};
