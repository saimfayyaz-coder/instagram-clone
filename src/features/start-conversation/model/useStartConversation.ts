import { useCallback } from 'react';
import { Conversation } from '@/entities/conversation';
import { TOAST_TYPES } from '@/shared/constants';
import { parseApiError } from '@/shared/lib/errors';
import { showToast } from '@/shared/lib/toast';
import { useStartConversationMutation } from '../api/startConversationApi';

// Opens the chat with a person: onReady gets the chat, or an error toast shows
export const useStartConversation = (onReady: (conversation: Conversation) => void) => {
  const [startConversation, { isLoading }] = useStartConversationMutation();

  const start = useCallback(
    async (userId: string) => {
      try {
        onReady(await startConversation(userId).unwrap());
      } catch (error) {
        showToast({ message: parseApiError(error).message, type: TOAST_TYPES.ERROR });
      }
    },
    [onReady, startConversation],
  );

  return { start, isStarting: isLoading };
};
