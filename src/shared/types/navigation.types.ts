import type { NavigatorScreenParams } from '@react-navigation/native';
import type { CropOptions, MediaAsset } from './media.types';
import {
  AUTH_ROUTES,
  ROOT_ROUTES,
  TAB_ROUTES,
  MAIN_ROUTES,
} from '../constants/routes';
import type { OtpFlowContext } from '../constants/auth';
import type { FollowListType } from '../constants/ui';

export type AuthStackParamList = {
  [AUTH_ROUTES.LOGIN]: undefined;
  [AUTH_ROUTES.SIGNUP]: undefined;
  [AUTH_ROUTES.OTP_VERIFICATION]: {
    email: string;
    flowContext?: OtpFlowContext;
  };
  [AUTH_ROUTES.FORGOT_PASSWORD]: undefined;
  [AUTH_ROUTES.RESET_PASSWORD]: {
    email: string;
    resetToken: string;
  };
};

export type MainTabParamList = {
  [TAB_ROUTES.FEED]: undefined;
  [TAB_ROUTES.SEARCH]: undefined;
  [TAB_ROUTES.CHAT]: undefined;
  [TAB_ROUTES.PROFILE]: undefined;
};

export type MainStackParamList = {
  [MAIN_ROUTES.TABS]: NavigatorScreenParams<MainTabParamList>;
  [MAIN_ROUTES.CHAT_CONVERSATION]: { conversationId: string; userId: string; username: string };
  [MAIN_ROUTES.NEW_MESSAGE]: undefined;
  [MAIN_ROUTES.SETTINGS]: undefined;
  [MAIN_ROUTES.EDIT_PROFILE]?: undefined;
  [MAIN_ROUTES.EDIT_PROFILE_NAME]?: undefined;
  [MAIN_ROUTES.EDIT_PROFILE_USERNAME]?: undefined;
  [MAIN_ROUTES.EDIT_PROFILE_BIO]?: undefined;
  [MAIN_ROUTES.EDIT_PROFILE_LINKS]?: undefined;
  [MAIN_ROUTES.NOTIFICATIONS]?: undefined;
  [MAIN_ROUTES.USER_PROFILE]: { username: string; userId?: string };
  [MAIN_ROUTES.PROFILE_PHOTO_PICKER]: { requestId: string; crop: CropOptions };
  [MAIN_ROUTES.CROP_PHOTO]: { requestId: string; asset: MediaAsset; crop: CropOptions };
  [MAIN_ROUTES.USER_POSTS_FEED]: { userId: string; postId: string };
  [MAIN_ROUTES.CREATE_POST_SELECT]: undefined;
  [MAIN_ROUTES.CREATE_POST_DETAILS]: undefined;
  [MAIN_ROUTES.FOLLOW_LIST]: { userId: string; username: string; type: FollowListType };
  [MAIN_ROUTES.POST_DETAIL]: { postId: string; openComments?: boolean };
};

export type RootStackParamList = {
  [ROOT_ROUTES.AUTH]: undefined;
  [ROOT_ROUTES.MAIN]: undefined;
};
