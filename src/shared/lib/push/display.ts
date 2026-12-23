import notifee, { AndroidImportance } from 'react-native-notify-kit';
import { logger } from '@/shared/lib/monitoring';
import { palette } from '@/shared/theme/colors';
import { PushChannel, PushMessage } from './types';

const SMALL_ICON = 'ic_notification';
const PRESS_ACTION = { id: 'default' };

export const createPushChannels = async (channels: PushChannel[]): Promise<void> => {
  try {
    await notifee.createChannels(
      channels.map(({ id, name }) => ({ id, name, importance: AndroidImportance.HIGH })),
    );
  } catch (error) {
    logger.warn('[push] Creating channels failed', { error });
  }
};

export const displayPush = async (message: PushMessage, fallbackChannelId: string): Promise<void> => {
  try {
    await notifee.displayNotification({
      id: message.id,
      title: message.title,
      body: message.body,
      data: message.data,
      android: {
        channelId: message.channelId ?? fallbackChannelId,
        smallIcon: SMALL_ICON,
        color: palette.bluePrimary,
        pressAction: PRESS_ACTION,
      },
    });
  } catch (error) {
    logger.warn('[push] Showing a notification failed', { error });
  }
};
