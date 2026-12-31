import { TFunction } from 'i18next';
import { NOTIFICATION_CHANNELS } from '@/entities/notification';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { createPushChannels } from '@/shared/lib/push';

export const createNotificationChannels = (t: TFunction) =>
  createPushChannels([
    { id: NOTIFICATION_CHANNELS.LIKES, name: t(TRANSLATION_KEYS.NOTIFICATIONS_CHANNEL_LIKES) },
    { id: NOTIFICATION_CHANNELS.COMMENTS, name: t(TRANSLATION_KEYS.NOTIFICATIONS_CHANNEL_COMMENTS) },
    { id: NOTIFICATION_CHANNELS.FOLLOWS, name: t(TRANSLATION_KEYS.NOTIFICATIONS_CHANNEL_FOLLOWS) },
    { id: NOTIFICATION_CHANNELS.MESSAGES, name: t(TRANSLATION_KEYS.NOTIFICATIONS_CHANNEL_MESSAGES) },
    { id: NOTIFICATION_CHANNELS.GENERAL, name: t(TRANSLATION_KEYS.NOTIFICATIONS_CHANNEL_GENERAL) },
  ]);
