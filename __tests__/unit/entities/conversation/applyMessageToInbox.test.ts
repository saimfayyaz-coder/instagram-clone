import { applyMessageToInbox } from '@/entities/conversation/lib/applyMessageToInbox';
import type { Conversation, ConversationPage, InboxMessage } from '@/entities/conversation/model/types';

const chat = (id: string): Conversation => ({
  id,
  user: { id: `user-${id}`, username: id, name: '', avatarUrl: null, lastActiveAt: null },
  lastMessage: null,
  isUnread: false,
  otherLastReadAt: null,
});

const message = (conversationId: string, senderId: string): InboxMessage => ({
  id: 'm1',
  conversationId,
  senderId,
  text: 'hello',
  createdAt: '2026-12-30T12:00:00.000Z',
});

const ids = (pages: ConversationPage[]) => pages.map(page => page.conversations.map(item => item.id));

describe('applyMessageToInbox', () => {
  it('moves the chat to the top, unread, when the other person writes', () => {
    const pages: ConversationPage[] = [
      { conversations: [chat('a')], nextCursor: 'c' },
      { conversations: [chat('b')], nextCursor: null },
    ];
    expect(applyMessageToInbox(pages, message('b', 'user-b'), 'me')).toBe(true);
    expect(ids(pages)).toEqual([['b', 'a'], []]);

    const moved = pages[0].conversations[0];
    expect(moved.isUnread).toBe(true);
    expect(moved.lastMessage).toEqual({ id: 'm1', senderId: 'user-b', text: 'hello', createdAt: '2026-12-30T12:00:00.000Z' });
    expect(moved.user.lastActiveAt).toBe('2026-12-30T12:00:00.000Z');
  });

  it('keeps my own message read', () => {
    const pages: ConversationPage[] = [{ conversations: [chat('a'), chat('b')], nextCursor: null }];
    applyMessageToInbox(pages, message('b', 'me'), 'me');
    expect(ids(pages)).toEqual([['b', 'a']]);
    expect(pages[0].conversations[0].isUnread).toBe(false);
    expect(pages[0].conversations[0].user.lastActiveAt).toBeNull();
  });

  it('returns false for a chat that is not loaded', () => {
    const pages: ConversationPage[] = [{ conversations: [chat('a')], nextCursor: null }];
    expect(applyMessageToInbox(pages, message('new', 'user-new'), 'me')).toBe(false);
    expect(ids(pages)).toEqual([['a']]);
  });
});
