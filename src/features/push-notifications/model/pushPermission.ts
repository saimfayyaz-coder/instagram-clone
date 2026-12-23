import { PERMISSION_KINDS, PERMISSION_STATES, PermissionState } from '@/shared/constants';
import { checkPermission, requestPermission } from '@/shared/lib/media';
import { storage, STORAGE_KEYS } from '@/shared/lib/mmkv/appStorage';

export const askNotificationPermissionOnce = async (): Promise<PermissionState> => {
  const current = await checkPermission(PERMISSION_KINDS.NOTIFICATIONS);
  if (current !== PERMISSION_STATES.DENIED || storage.getBoolean(STORAGE_KEYS.PUSH_PERMISSION_ASKED)) {
    return current;
  }

  storage.setBoolean(STORAGE_KEYS.PUSH_PERMISSION_ASKED, true);
  return requestPermission(PERMISSION_KINDS.NOTIFICATIONS);
};
