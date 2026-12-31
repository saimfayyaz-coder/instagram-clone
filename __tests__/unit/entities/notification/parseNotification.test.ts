import { parseNotification } from '@/entities/notification/lib/parseNotification';

const sender = { senderId: 'u1', senderUsername: 'saim' };

describe('parseNotification', () => {
  it('opens the chat for a direct message', () => {
    expect(parseNotification({ type: 'direct_message', conversationId: 'c1', messageId: 'm1', ...sender })).toEqual({
      type: 'direct_message',
      conversationId: 'c1',
      sender: { id: 'u1', username: 'saim' },
    });
  });

  it('ignores a direct message without its chat', () => {
    expect(parseNotification({ type: 'direct_message', ...sender })).toBeNull();
  });

  it('still reads follows and likes', () => {
    expect(parseNotification({ type: 'user_follow', ...sender })).toEqual({
      type: 'user_follow',
      sender: { id: 'u1', username: 'saim' },
    });
    expect(parseNotification({ type: 'post_like', postId: 'p1', ...sender })).toMatchObject({ postId: 'p1' });
  });

  it('ignores unknown types and missing senders', () => {
    expect(parseNotification({ type: 'other', ...sender })).toBeNull();
    expect(parseNotification({ type: 'user_follow' })).toBeNull();
  });
});
