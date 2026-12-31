export const API_ERROR_CODES = {
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INCORRECT_PASSWORD: 'INCORRECT_PASSWORD',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  USERNAME_ALREADY_EXISTS: 'USERNAME_ALREADY_EXISTS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  INVALID_OTP: 'INVALID_OTP',
  OTP_EXPIRED: 'OTP_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  TOKEN_REQUIRED: 'TOKEN_REQUIRED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  REFRESH_TOKEN_REQUIRED: 'REFRESH_TOKEN_REQUIRED',
  REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
  REFRESH_TOKEN_EXPIRED: 'REFRESH_TOKEN_EXPIRED',
  INVALID_RESET_TOKEN: 'INVALID_RESET_TOKEN',
  FETCH_ERROR: 'FETCH_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  PARSING_ERROR: 'PARSING_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  POST_NOT_FOUND: 'POST_NOT_FOUND',
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  COMMENT_REQUIRED: 'COMMENT_REQUIRED',
  COMMENT_TOO_LONG: 'COMMENT_TOO_LONG',
  COMMENTS_DISABLED: 'COMMENTS_DISABLED',
  TOO_MANY_MENTIONS: 'TOO_MANY_MENTIONS',
  RATE_LIMITED: 'RATE_LIMITED',
  FORBIDDEN: 'FORBIDDEN',
  MEDIA_NOT_FOUND: 'MEDIA_NOT_FOUND',
  CANNOT_MESSAGE_SELF: 'CANNOT_MESSAGE_SELF',
  CONVERSATION_NOT_FOUND: 'CONVERSATION_NOT_FOUND',
  MESSAGE_NOT_FOUND: 'MESSAGE_NOT_FOUND',
  MESSAGE_REQUIRED: 'MESSAGE_REQUIRED',
  MESSAGE_TOO_LONG: 'MESSAGE_TOO_LONG',
  INVALID_REACTION: 'INVALID_REACTION',
  UNKNOWN: 'UNKNOWN',
} as const;

export type ApiErrorCode =
  (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

export const API_TIMEOUT_MS = 15000;
// Photo uploads on a slow connection need longer than normal requests
export const UPLOAD_TIMEOUT_MS = 60000;

// Substrings in a FETCH_ERROR message that mean the request was aborted or timed out
export const TIMEOUT_ERROR_MESSAGES = ['Abort', 'timeout'];

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];

export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PATCH: 'PATCH',
  PUT: 'PUT',
  DELETE: 'DELETE',
} as const;

export type HttpMethod = (typeof HTTP_METHODS)[keyof typeof HTTP_METHODS];

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    ME: '/auth/me',
    CHECK_USERNAME: (username: string) =>
      `/auth/check-username?username=${encodeURIComponent(username)}`,
    REFRESH_TOKEN: '/auth/refresh-token',
    LOGOUT: '/auth/logout',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    DEVICE_TOKEN: '/auth/me/device-token',
  },
  USERS: {
    PROFILE: '/users/profile',
    AVATAR: '/users/profile/avatar',
    LINKS: '/users/profile/links',
    LINK: (linkId: string) => `/users/profile/links/${linkId}`,
    POSTS: (userId: string) => `/users/${userId}/posts`,
    PUBLIC_PROFILE: (username: string) => `/users/${encodeURIComponent(username)}`,
    FOLLOW: (userId: string) => `/users/${userId}/follow`,
    FOLLOWERS: (userId: string) => `/users/${userId}/followers`,
    FOLLOWING: (userId: string) => `/users/${userId}/following`,
    SEARCH: '/users/search',
    HEARTBEAT: '/users/me/heartbeat',
  },
  POSTS: {
    CREATE: '/posts',
    FEED: '/posts/feed',
    BY_ID: (postId: string) => `/posts/${postId}`,
    LIKE: (postId: string) => `/posts/${postId}/like`,
    COMMENTS: (postId: string) => `/posts/${postId}/comments`,
    COMMENT: (postId: string, commentId: string) => `/posts/${postId}/comments/${commentId}`,
  },
  MEDIA: {
    POST_IMAGES: '/media/images',
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    READ_ALL: '/notifications/read-all',
  },
  CONVERSATIONS: {
    LIST: '/conversations',
    UNREAD_COUNT: '/conversations/unread-count',
    BY_ID: (conversationId: string) => `/conversations/${conversationId}`,
    MESSAGES: (conversationId: string) => `/conversations/${conversationId}/messages`,
    REACTION: (conversationId: string, messageId: string) =>
      `/conversations/${conversationId}/messages/${messageId}/reaction`,
    READ: (conversationId: string) => `/conversations/${conversationId}/read`,
    TYPING: (conversationId: string) => `/conversations/${conversationId}/typing`,
  },
  REALTIME: {
    TOKEN: '/realtime/token',
  },
} as const;

// Public auth endpoints: a 401 here is a real error (e.g. invalid reset code), not an expired session
export const NO_REAUTH_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.SIGNUP,
  API_ENDPOINTS.AUTH.VERIFY_OTP,
  API_ENDPOINTS.AUTH.RESEND_OTP,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
  API_ENDPOINTS.AUTH.REFRESH_TOKEN,
];
