import { useCallback } from 'react';
import { Message, MessageReactionEmoji } from '@/entities/message';
import { useSetMessageReactionMutation } from '../api/reactionApi';

// Picking my current emoji again takes it off, like Instagram
export const useReactToMessage = (viewerId: string) => {
  const [setReaction] = useSetMessageReactionMutation();

  const react = useCallback(
    (message: Message, emoji: MessageReactionEmoji | null) => {
      const mine = message.reactions.find(reaction => reaction.userId === viewerId)?.emoji ?? null;
      setReaction({
        conversationId: message.conversationId,
        messageId: message.id,
        userId: viewerId,
        emoji: emoji === mine ? null : emoji,
      });
    },
    [setReaction, viewerId],
  );

  return react;
};
