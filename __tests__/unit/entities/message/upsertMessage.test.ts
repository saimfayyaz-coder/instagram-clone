import { upsertMessage } from '@/entities/message/lib/upsertMessage';
import type { MessagePage } from '@/entities/message/model/types';
import { makeMessage } from '../../../helpers/messageFactory';

const ids = (pages: MessagePage[]) => pages.map(page => page.messages.map(message => message.id));

describe('upsertMessage', () => {
  it('adds a new message as the newest', () => {
    const pages: MessagePage[] = [{ messages: [makeMessage('a', 'them', 1)], nextCursor: null }];
    upsertMessage(pages, makeMessage('b', 'them', 2));
    expect(ids(pages)).toEqual([['b', 'a']]);
  });

  it('replaces the pending copy with the saved one in place', () => {
    const pending = makeMessage('pending-x', 'me', 2, { clientRequestId: 'x', status: 'pending' });
    const pages: MessagePage[] = [{ messages: [pending, makeMessage('a', 'them', 1)], nextCursor: null }];
    upsertMessage(pages, makeMessage('saved', 'me', 2, { clientRequestId: 'x' }));
    expect(ids(pages)).toEqual([['saved', 'a']]);
    expect(pages[0].messages[0].status).toBeUndefined();
  });

  it('keeps one copy when the live event and the send reply both arrive', () => {
    const saved = makeMessage('saved', 'me', 2, { clientRequestId: 'x' });
    const pages: MessagePage[] = [{ messages: [], nextCursor: null }];
    upsertMessage(pages, saved);
    upsertMessage(pages, { ...saved });
    expect(ids(pages)).toEqual([['saved']]);
  });

  it('drops the pending copy when the saved one is already listed', () => {
    const pending = makeMessage('pending-x', 'me', 2, { clientRequestId: 'x', status: 'pending' });
    const saved = makeMessage('saved', 'me', 2, { clientRequestId: 'x' });
    const pages: MessagePage[] = [{ messages: [saved, pending], nextCursor: null }];
    upsertMessage(pages, saved);
    expect(ids(pages)).toEqual([['saved']]);
  });

  it('updates a message on an older page without moving it', () => {
    const old = makeMessage('old', 'them', 1);
    const pages: MessagePage[] = [
      { messages: [makeMessage('new', 'them', 5)], nextCursor: 'c' },
      { messages: [old], nextCursor: null },
    ];
    upsertMessage(pages, { ...old, reactions: [{ userId: 'me', emoji: '❤️' }] });
    expect(ids(pages)).toEqual([['new'], ['old']]);
    expect(pages[1].messages[0].reactions).toHaveLength(1);
  });

  it('does not match another sender with the same clientRequestId', () => {
    const mine = makeMessage('mine', 'me', 1, { clientRequestId: 'x' });
    const pages: MessagePage[] = [{ messages: [mine], nextCursor: null }];
    upsertMessage(pages, makeMessage('theirs', 'them', 2, { clientRequestId: 'x' }));
    expect(ids(pages)).toEqual([['theirs', 'mine']]);
  });

  it('does nothing before the first page loads', () => {
    const pages: MessagePage[] = [];
    upsertMessage(pages, makeMessage('a', 'me', 1));
    expect(pages).toEqual([]);
  });
});
