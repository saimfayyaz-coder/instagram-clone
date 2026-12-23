import {
  isPushSupported,
  registerBackgroundPushHandler,
  startPushPressTracking,
} from '@/shared/lib/push';

if (isPushSupported) {
  registerBackgroundPushHandler();
  startPushPressTracking();
}
