import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from '@/shared/types';
import { MAIN_ROUTES } from '@/shared/constants';

import { MainTabNavigator } from './MainTabNavigator';
import { SettingsPage } from '@/pages/main/settings';
import { ChatConversationPage, NewMessagePage } from '@/pages/main/chat';
import { EditProfilePage, UserProfilePage, ProfilePhotoPickerPage } from '@/pages/main/profile';
import { CropPhotoPage } from '@/pages/main/media';
import { PostDetailPage, UserPostsFeedPage } from '@/pages/main/posts';
import { CreatePostSelectPage, CreatePostDetailsPage } from '@/pages/main/create-post';
import { FollowListPage } from '@/pages/main/follow-list';
import { NotificationsPage } from '@/pages/main/notifications';
import { usePushNavigation, usePushNotifications } from '@/features/push-notifications';
import { useActivityHeartbeat, useChatRealtime } from '@/features/chat-realtime';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator: React.FC = () => {
  usePushNotifications();
  usePushNavigation();
  useChatRealtime();
  useActivityHeartbeat();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={MAIN_ROUTES.TABS} component={MainTabNavigator} />
      <Stack.Screen name={MAIN_ROUTES.SETTINGS} component={SettingsPage} />
      <Stack.Screen name={MAIN_ROUTES.CHAT_CONVERSATION} component={ChatConversationPage} />
      <Stack.Screen name={MAIN_ROUTES.NEW_MESSAGE} component={NewMessagePage} />
      <Stack.Screen
        name={MAIN_ROUTES.EDIT_PROFILE}
        component={EditProfilePage}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name={MAIN_ROUTES.USER_PROFILE} component={UserProfilePage} />
      <Stack.Screen name={MAIN_ROUTES.FOLLOW_LIST} component={FollowListPage} />
      <Stack.Screen name={MAIN_ROUTES.NOTIFICATIONS} component={NotificationsPage} />
      <Stack.Screen
        name={MAIN_ROUTES.PROFILE_PHOTO_PICKER}
        component={ProfilePhotoPickerPage}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name={MAIN_ROUTES.CROP_PHOTO}
        component={CropPhotoPage}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name={MAIN_ROUTES.USER_POSTS_FEED} component={UserPostsFeedPage} />
      <Stack.Screen name={MAIN_ROUTES.POST_DETAIL} component={PostDetailPage} />
      <Stack.Screen
        name={MAIN_ROUTES.CREATE_POST_SELECT}
        component={CreatePostSelectPage}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name={MAIN_ROUTES.CREATE_POST_DETAILS} component={CreatePostDetailsPage} />
    </Stack.Navigator>
  );
};
