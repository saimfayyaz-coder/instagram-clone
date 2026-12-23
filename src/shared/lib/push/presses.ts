import {
  getInitialNotification,
  getMessaging,
  onNotificationOpenedApp,
} from '@react-native-firebase/messaging';
import notifee, { EventType, type Event } from 'react-native-notify-kit';
import { logger } from '@/shared/lib/monitoring';
import { toPushMessage } from './push';
import { toStringData } from './toStringData';

export type PushPressListener = (data: Record<string, string>) => void;

let listener: PushPressListener | null = null;
let pending: Record<string, string> | null = null;
let lastOpeningId: string | null = null;

const deliver = (data: Record<string, string>) => {
  if (listener) {
    listener(data);
  } else {
    pending = data;
  }
};

const handleBannerEvent = async ({ type, detail }: Event) => {
  if (type === EventType.PRESS && detail.notification) {
    deliver(toStringData(detail.notification.data));
  }
};

const deliverOpening = (id: string | undefined, data: Record<string, string>) => {
  if (id && id === lastOpeningId) return;
  lastOpeningId = id ?? null;
  deliver(data);
};

// Checked on mount, not at startup: a push to a killed app starts JS before any tap opens it
const checkOpeningPress = async () => {
  try {
    const [fromFirebase, fromBanner] = await Promise.all([
      getInitialNotification(getMessaging()),
      notifee.getInitialNotification(),
    ]);
    if (fromFirebase) {
      deliverOpening(fromFirebase.messageId, toPushMessage(fromFirebase).data);
    } else if (fromBanner) {
      deliverOpening(fromBanner.notification.id, toStringData(fromBanner.notification.data));
    }
  } catch (error) {
    logger.warn('[push] Reading the opening notification failed', { error });
  }
};

export const startPushPressTracking = (): void => {
  onNotificationOpenedApp(getMessaging(), message => deliver(toPushMessage(message).data));
  notifee.onForegroundEvent(handleBannerEvent);
  notifee.onBackgroundEvent(handleBannerEvent);
};

export const onPushPress = (next: PushPressListener): (() => void) => {
  listener = next;
  checkOpeningPress();
  if (pending) {
    const data = pending;
    pending = null;
    next(data);
  }
  return () => {
    if (listener === next) listener = null;
  };
};

export const clearPendingPushPress = (): void => {
  pending = null;
};
