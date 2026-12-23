import {
  deleteToken,
  getMessaging,
  getToken,
  onMessage,
  onTokenRefresh,
  setBackgroundMessageHandler,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import { isAndroid } from '@/shared/constants';
import { logger } from '@/shared/lib/monitoring';
import { toStringData } from './toStringData';
import { PushMessage } from './types';

export const isPushSupported = isAndroid;

export const toPushMessage = (message: RemoteMessage): PushMessage => ({
  id: message.messageId,
  title: message.notification?.title,
  body: message.notification?.body,
  data: toStringData(message.data),
  channelId: message.notification?.android?.channelId,
});

export const getPushToken = async (): Promise<string | null> => {
  try {
    return await getToken(getMessaging());
  } catch (error) {
    logger.warn('[push] Getting the token failed', { error });
    return null;
  }
};

export const deletePushToken = async (): Promise<void> => {
  try {
    await deleteToken(getMessaging());
  } catch (error) {
    logger.warn('[push] Deleting the token failed', { error });
  }
};

export const onPushTokenRefresh = (listener: (token: string) => void): (() => void) =>
  onTokenRefresh(getMessaging(), listener);

export const onForegroundPush = (listener: (message: PushMessage) => void): (() => void) =>
  onMessage(getMessaging(), message => listener(toPushMessage(message)));

export const registerBackgroundPushHandler = (): void => {
  setBackgroundMessageHandler(getMessaging(), async () => {
    logger.debug('[push] Received in the background');
  });
};
