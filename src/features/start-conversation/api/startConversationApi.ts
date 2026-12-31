import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { Conversation, conversationApi } from '@/entities/conversation';

export const startConversationApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Returns the existing chat with this person, or a new empty one
    startConversation: builder.mutation<Conversation, string>({
      query: userId => ({
        url: API_ENDPOINTS.CONVERSATIONS.LIST,
        method: HTTP_METHODS.POST,
        body: { userId },
      }),
      transformResponse: (response: ApiSuccessResponse<{ conversation: Conversation }>) =>
        response.data.conversation,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      // The chat screen opens with its header ready
      async onQueryStarted(_userId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(conversationApi.util.upsertQueryData('getConversation', data.id, data));
        } catch {
          // The caller shows the error
        }
      },
    }),
  }),
});

export const { useStartConversationMutation } = startConversationApi;
