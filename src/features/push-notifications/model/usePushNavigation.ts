import { useEffect } from 'react';
import { parseNotification } from '@/entities/notification';
import { logger } from '@/shared/lib/monitoring';
import { waitForNavigationReady } from '@/shared/lib/navigation';
import { onPushPress } from '@/shared/lib/push';
import { openNotificationTarget } from './openNotificationTarget';

export const usePushNavigation = () => {
  useEffect(
    () =>
      onPushPress(async data => {
        const target = parseNotification(data);
        if (!target) {
          logger.info('[push] Tapped a notification with nothing to open', { type: data.type });
          return;
        }
        if (await waitForNavigationReady()) {
          openNotificationTarget(target);
        }
      }),
    [],
  );
};
