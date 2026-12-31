import { useCallback, useState } from 'react';
import { useAppSelector } from '@/app/store/hooks';
import { selectCurrentUser } from '@/entities/user';
import { Message } from '@/entities/message';
import { createClientRequestId } from '@/shared/lib/ids';
import { logger } from '@/shared/lib/monitoring';
import { useSendMessageMutation } from '../api/sendMessageApi';

// The message box of one chat. A failed message stays in the chat with "Not delivered" and can be retried.
export const useSendMessage = (conversationId: string) => {
  const currentUser = useAppSelector(selectCurrentUser);
  const [sendMessage] = useSendMessageMutation();
  const [text, setText] = useState('');

  const trimmedText = text.trim();
  const canSend = Boolean(currentUser && trimmedText);

  const deliver = useCallback(
    (messageText: string, clientRequestId: string) => {
      if (!currentUser) return;
      sendMessage({ conversationId, text: messageText, clientRequestId, senderId: currentUser.id })
        .unwrap()
        .catch(error => logger.warn('[chat] Sending a message failed', { error }));
    },
    [conversationId, currentUser, sendMessage],
  );

  const send = useCallback(() => {
    if (!trimmedText) return;
    setText('');
    deliver(trimmedText, createClientRequestId());
  }, [deliver, trimmedText]);

  const retry = useCallback(
    (message: Message) => {
      if (message.clientRequestId) deliver(message.text, message.clientRequestId);
    },
    [deliver],
  );

  return { text, setText, canSend, send, retry };
};
