import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useGetUnreadNotificationCountQuery } from '../api/notificationApi';

// Rechecked when the app comes back to the front, since pushes may have arrived meanwhile
export const useUnreadNotificationCount = (): number => {
  const { data = 0, refetch } = useGetUnreadNotificationCountQuery();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refetch();
    });
    return () => subscription.remove();
  }, [refetch]);

  return data;
};
