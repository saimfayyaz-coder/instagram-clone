import { useSyncExternalStore } from 'react';
import { CHAT_REALTIME_CONFIG } from './constants';

// Chats where the other person is typing right now
let typingChats: Record<string, true> = {};
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach(listener => listener());

export const stopTyping = (conversationId: string): void => {
  clearTimeout(timers.get(conversationId));
  timers.delete(conversationId);
  if (!typingChats[conversationId]) return;
  typingChats = { ...typingChats };
  delete typingChats[conversationId];
  notify();
};

export const startTyping = (conversationId: string): void => {
  clearTimeout(timers.get(conversationId));
  timers.set(
    conversationId,
    setTimeout(() => stopTyping(conversationId), CHAT_REALTIME_CONFIG.TYPING_VISIBLE_MS),
  );
  if (typingChats[conversationId]) return;
  typingChats = { ...typingChats, [conversationId]: true };
  notify();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useTypingChats = (): Record<string, true> =>
  useSyncExternalStore(subscribe, () => typingChats);

export const useIsTyping = (conversationId: string): boolean =>
  useSyncExternalStore(subscribe, () => Boolean(typingChats[conversationId]));
