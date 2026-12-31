export const AUTH_ROUTES = {
  LOGIN: 'Login',
  SIGNUP: 'Signup',
  OTP_VERIFICATION: 'OtpVerification',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPassword',
} as const;

export type AuthRoute = (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES];

export const ROOT_ROUTES = {
  AUTH: 'Auth',
  MAIN: 'Main',
} as const;

export type RootRoute = (typeof ROOT_ROUTES)[keyof typeof ROOT_ROUTES];

export const TAB_ROUTES = {
  FEED: 'FeedTab',
  SEARCH: 'SearchTab',
  CHAT: 'ChatTab',
  PROFILE: 'ProfileTab',
} as const;

export type TabRoute = (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES];

export const MAIN_ROUTES = {
  TABS: 'MainTabs',
  CHAT_CONVERSATION: 'ChatConversation',
  NEW_MESSAGE: 'NewMessage',
  SETTINGS: 'Settings',
  EDIT_PROFILE: 'EditProfile',
  EDIT_PROFILE_NAME: 'EditProfileName',
  EDIT_PROFILE_USERNAME: 'EditProfileUsername',
  EDIT_PROFILE_BIO: 'EditProfileBio',
  EDIT_PROFILE_LINKS: 'EditProfileLinks',
  NOTIFICATIONS: 'Notifications',
  USER_PROFILE: 'UserProfile',
  PROFILE_PHOTO_PICKER: 'ProfilePhotoPicker',
  CROP_PHOTO: 'CropPhoto',
  USER_POSTS_FEED: 'UserPostsFeed',
  CREATE_POST_SELECT: 'CreatePostSelect',
  CREATE_POST_DETAILS: 'CreatePostDetails',
  FOLLOW_LIST: 'FollowList',
  POST_DETAIL: 'PostDetail',
} as const;

export type MainRoute = (typeof MAIN_ROUTES)[keyof typeof MAIN_ROUTES];
