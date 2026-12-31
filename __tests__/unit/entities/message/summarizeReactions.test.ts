import { summarizeReactions } from '@/entities/message/lib/summarizeReactions';

describe('summarizeReactions', () => {
  it('lists each emoji once, most used first, with the total and mine', () => {
    expect(
      summarizeReactions(
        [
          { userId: 'a', emoji: '😂' },
          { userId: 'me', emoji: '❤️' },
          { userId: 'b', emoji: '❤️' },
        ],
        'me',
      ),
    ).toEqual({ emojis: ['❤️', '😂'], count: 3, mine: '❤️' });
  });

  it('has no reaction of mine when I did not react', () => {
    expect(summarizeReactions([{ userId: 'a', emoji: '👍' }], 'me')).toEqual({
      emojis: ['👍'],
      count: 1,
      mine: null,
    });
  });

  it('is empty without reactions', () => {
    expect(summarizeReactions([], 'me')).toEqual({ emojis: [], count: 0, mine: null });
  });
});
