import { clearPendingPushPress, deletePushToken, isPushSupported } from '@/shared/lib/push';

export const stopPushNotifications = async (): Promise<void> => {
  if (!isPushSupported) return;
  clearPendingPushPress();
  await deletePushToken();
};
