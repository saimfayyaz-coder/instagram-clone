import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { addMessageToInbox } from '@/entities/conversation';
import {
  MESSAGE_STATUS,
  MESSAGE_TYPES,
  MESSAGES_CONFIG,
  Message,
  updateCachedMessages,
  upsertMessage,
} from '@/entities/message';
import { SendMessageArgs, SendMessageResult } from '../model/types';

export const sendMessageApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Shows the bubble at once, faded; swapped for the saved message, or marked "Not delivered"
    sendMessage: builder.mutation<SendMessageResult, SendMessageArgs>({
      query: ({ conversationId, text, clientRequestId }) => ({
        url: API_ENDPOINTS.CONVERSATIONS.MESSAGES(conversationId),
        method: HTTP_METHODS.POST,
        body: { text, clientRequestId },
      }),
      transformResponse: (response: ApiSuccessResponse<SendMessageResult>) => response.data,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      async onQueryStarted(
        { conversationId, text, clientRequestId, senderId },
        { dispatch, queryFulfilled },
      ) {
        const pending: Message = {
          id: `${MESSAGES_CONFIG.PENDING_ID_PREFIX}${clientRequestId}`,
          conversationId,
          senderId,
          type: MESSAGE_TYPES.TEXT,
          text,
          reactions: [],
          clientRequestId,
          createdAt: new Date().toISOString(),
          status: MESSAGE_STATUS.PENDING,
        };
        dispatch(updateCachedMessages(conversationId, pages => upsertMessage(pages, pending)));

        try {
          const { data } = await queryFulfilled;
          dispatch(updateCachedMessages(conversationId, pages => upsertMessage(pages, data.message)));
          dispatch(addMessageToInbox(data.message, senderId));
        } catch {
          dispatch(
            updateCachedMessages(conversationId, pages =>
              upsertMessage(pages, { ...pending, status: MESSAGE_STATUS.FAILED }),
            ),
          );
        }
      },
    }),

    sendTyping: builder.mutation<void, string>({
      query: conversationId => ({
        url: API_ENDPOINTS.CONVERSATIONS.TYPING(conversationId),
        method: HTTP_METHODS.POST,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),
  }),
});

export const { useSendMessageMutation, useSendTypingMutation } = sendMessageApi;
