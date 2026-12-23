import { useEffect } from 'react';
import {
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
} from '../api/notificationApi';

// While the screen is open, everything on it counts as seen, including pushes that arrive meanwhile
export const useMarkNotificationsSeen = () => {
  const { data: unreadCount = 0 } = useGetUnreadNotificationCountQuery();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  useEffect(() => {
    if (unreadCount > 0) markAllRead();
  }, [markAllRead, unreadCount]);
};
