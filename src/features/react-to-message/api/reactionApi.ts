import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { MessageReactionEmoji, updateCachedMessages } from '@/entities/message';

interface ReactionArgs {
  conversationId: string;
  messageId: string;
  userId: string;
  // Null removes my reaction
  emoji: MessageReactionEmoji | null;
}

export const reactionApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Shows my reaction at once and takes it back if the server refuses
    setMessageReaction: builder.mutation<void, ReactionArgs>({
      query: ({ conversationId, messageId, emoji }) => ({
        url: API_ENDPOINTS.CONVERSATIONS.REACTION(conversationId, messageId),
        method: emoji ? HTTP_METHODS.PUT : HTTP_METHODS.DELETE,
        body: emoji ? { emoji } : undefined,
      }),
      async onQueryStarted({ conversationId, messageId, userId, emoji }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          updateCachedMessages(conversationId, pages => {
            pages.forEach(page => {
              const message = page.messages.find(item => item.id === messageId);
              if (!message) return;
              message.reactions = message.reactions.filter(reaction => reaction.userId !== userId);
              if (emoji) message.reactions.push({ userId, emoji });
            });
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const { useSetMessageReactionMutation } = reactionApi;
