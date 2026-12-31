import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { NOTIFICATION_CHANNELS, NOTIFICATION_TYPES, refreshNotifications } from '@/entities/notification';
import { getOpenConversationId } from '@/entities/conversation';
import { selectIsAuthenticated, selectIsInitializing } from '@/entities/session';
import { logger } from '@/shared/lib/monitoring';
import {
  displayPush,
  getPushToken,
  isPushSupported,
  onForegroundPush,
  onPushTokenRefresh,
} from '@/shared/lib/push';
import { useRegisterDeviceTokenMutation } from '../api/pushApi';
import { createNotificationChannels } from './notificationChannels';
import { askNotificationPermissionOnce } from './pushPermission';

export const usePushNotifications = () => {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const isSignedIn = useAppSelector(selectIsAuthenticated);
  const isInitializing = useAppSelector(selectIsInitializing);
  const [registerDeviceToken] = useRegisterDeviceTokenMutation();

  useEffect(() => {
    if (isPushSupported) {
      createNotificationChannels(t);
    }
  }, [t, i18n.language]);

  useEffect(() => {
    if (!isPushSupported || !isSignedIn || isInitializing) return;
    let isActive = true;

    const register = (token: string) => {
      registerDeviceToken({ token })
        .unwrap()
        .catch(error => logger.warn('[push] Registering the token failed', { error }));
    };

    const start = async () => {
      await askNotificationPermissionOnce();
      const token = await getPushToken();
      if (token && isActive) {
        register(token);
      }
    };
    start();

    const stopTokenRefresh = onPushTokenRefresh(register);
    const stopForegroundPush = onForegroundPush(message => {
      const { type, conversationId } = message.data;
      if (type === NOTIFICATION_TYPES.DIRECT_MESSAGE) {
        // Like Instagram, no banner for the chat that's already open
        if (conversationId !== getOpenConversationId()) {
          displayPush(message, NOTIFICATION_CHANNELS.MESSAGES);
        }
        return;
      }
      displayPush(message, NOTIFICATION_CHANNELS.GENERAL);
      dispatch(refreshNotifications());
    });

    return () => {
      isActive = false;
      stopTokenRefresh();
      stopForegroundPush();
    };
  }, [dispatch, isSignedIn, isInitializing, registerDeviceToken]);
};
