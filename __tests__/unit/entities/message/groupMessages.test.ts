import { groupMessages } from '@/entities/message/lib/groupMessages';
import { makeMessage } from '../../../helpers/messageFactory';

const describeRows = (rows: ReturnType<typeof groupMessages>) =>
  rows.map(row => (row.kind === 'time' ? 'time' : `${row.message.id}:${row.position}`));

describe('groupMessages', () => {
  it('returns rows oldest first with one time label for a block', () => {
    const newestFirst = [makeMessage('b', 'me', 2), makeMessage('a', 'me', 1)];
    expect(describeRows(groupMessages(newestFirst))).toEqual(['time', 'a:first', 'b:last']);
  });

  it('shapes runs of the same sender as first, middle and last', () => {
    const newestFirst = [
      makeMessage('d', 'them', 4),
      makeMessage('c', 'me', 3),
      makeMessage('b', 'me', 2),
      makeMessage('a', 'me', 1),
    ];
    expect(describeRows(groupMessages(newestFirst))).toEqual([
      'time',
      'a:first',
      'b:middle',
      'c:last',
      'd:single',
    ]);
  });

  it('starts a new block with a time label after an hour gap, breaking the run', () => {
    const newestFirst = [makeMessage('b', 'me', 90), makeMessage('a', 'me', 0)];
    expect(describeRows(groupMessages(newestFirst))).toEqual(['time', 'a:single', 'time', 'b:single']);
  });

  it('keys a sent message by its clientRequestId so the pending bubble keeps its row', () => {
    const pending = makeMessage('pending-x', 'me', 1, { clientRequestId: 'x', status: 'pending' });
    const saved = makeMessage('saved-id', 'me', 1, { clientRequestId: 'x' });
    expect(groupMessages([pending])[1].id).toBe(groupMessages([saved])[1].id);
  });

  it('returns nothing for no messages', () => {
    expect(groupMessages([])).toEqual([]);
  });
});
