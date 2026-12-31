import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useGetUnreadConversationCountQuery } from '../api/conversationApi';

// Rechecked when the app comes back to the front, since messages may have arrived meanwhile
export const useUnreadConversationCount = (): number => {
  const { data = 0, refetch } = useGetUnreadConversationCountQuery();

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refetch();
    });
    return () => subscription.remove();
  }, [refetch]);

  return data;
};
