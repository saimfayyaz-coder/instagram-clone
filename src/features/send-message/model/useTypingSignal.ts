import { useCallback, useRef } from 'react';
import { useSendTypingMutation } from '../api/sendMessageApi';
import { SEND_MESSAGE_CONFIG } from './constants';

// Tells the other person I'm typing, at most once every few seconds
export const useTypingSignal = (conversationId: string) => {
  const [sendTyping] = useSendTypingMutation();
  const lastSentAtRef = useRef(0);

  return useCallback(() => {
    const now = Date.now();
    if (now - lastSentAtRef.current < SEND_MESSAGE_CONFIG.TYPING_SIGNAL_MS) return;
    lastSentAtRef.current = now;
    sendTyping(conversationId);
  }, [conversationId, sendTyping]);
};
