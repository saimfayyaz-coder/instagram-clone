import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useMarkConversationReadMutation } from '../api/conversationApi';

// While the chat is on screen, the other person's newest message counts as seen,
// also one that arrives live or while the app was in the background
export const useMarkConversationRead = (conversationId: string, newestIncomingId: string | null) => {
  const [markRead] = useMarkConversationReadMutation();

  useEffect(() => {
    if (!newestIncomingId) return;
    if (AppState.currentState === 'active') markRead(conversationId);

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') markRead(conversationId);
    });
    return () => subscription.remove();
  }, [conversationId, markRead, newestIncomingId]);
};
