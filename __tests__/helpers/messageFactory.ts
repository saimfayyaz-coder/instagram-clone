import type { Message } from '@/entities/message/model/types';

// Minutes after a fixed start, so message times are predictable
export const at = (minutes: number) => new Date(Date.UTC(2026, 11, 30, 12, 0) + minutes * 60_000).toISOString();

export const makeMessage = (id: string, senderId: string, minutes: number, overrides: Partial<Message> = {}): Message => ({
  id,
  conversationId: 'chat-1',
  senderId,
  type: 'text',
  text: `text ${id}`,
  reactions: [],
  clientRequestId: null,
  createdAt: at(minutes),
  ...overrides,
});
