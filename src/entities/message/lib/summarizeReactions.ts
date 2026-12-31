import { MessageReaction, ReactionSummary } from '../model/types';

export const summarizeReactions = (
  reactions: MessageReaction[],
  viewerId: string,
): ReactionSummary => {
  const counts = new Map<MessageReaction['emoji'], number>();
  reactions.forEach(({ emoji }) => counts.set(emoji, (counts.get(emoji) ?? 0) + 1));

  return {
    emojis: [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([emoji]) => emoji),
    count: reactions.length,
    mine: reactions.find(reaction => reaction.userId === viewerId)?.emoji ?? null,
  };
};
