import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { CONVERSATIONS_CONFIG } from '../model/constants';
import { CONVERSATIONS_TAG, UNREAD_CONVERSATIONS_TAG, conversationTag } from '../model/tags';
import { Conversation, ConversationPage } from '../model/types';

export const conversationApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getConversations: builder.infiniteQuery<ConversationPage, void, string | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: lastPage => lastPage.nextCursor,
      },
      query: ({ pageParam }) => ({
        url: API_ENDPOINTS.CONVERSATIONS.LIST,
        method: HTTP_METHODS.GET,
        params: {
          limit: CONVERSATIONS_CONFIG.PAGE_SIZE,
          ...(pageParam ? { cursor: pageParam } : {}),
        },
      }),
      transformResponse: (response: ApiSuccessResponse<ConversationPage>) => response.data,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: [CONVERSATIONS_TAG],
    }),

    getConversation: builder.query<Conversation, string>({
      query: conversationId => ({
        url: API_ENDPOINTS.CONVERSATIONS.BY_ID(conversationId),
        method: HTTP_METHODS.GET,
      }),
      transformResponse: (response: ApiSuccessResponse<{ conversation: Conversation }>) =>
        response.data.conversation,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: (_result, _error, conversationId) => [conversationTag(conversationId)],
    }),

    getUnreadConversationCount: builder.query<number, void>({
      query: () => ({
        url: API_ENDPOINTS.CONVERSATIONS.UNREAD_COUNT,
        method: HTTP_METHODS.GET,
      }),
      transformResponse: (response: ApiSuccessResponse<{ count: number }>) => response.data.count,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: [UNREAD_CONVERSATIONS_TAG],
    }),

    // Clears the unread look at once; the tab badge is recounted afterwards
    markConversationRead: builder.mutation<void, string>({
      query: conversationId => ({
        url: API_ENDPOINTS.CONVERSATIONS.READ(conversationId),
        method: HTTP_METHODS.POST,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      async onQueryStarted(conversationId, { dispatch, queryFulfilled }) {
        dispatch(
          conversationApi.util.updateQueryData('getConversations', undefined, draft => {
            draft.pages.forEach(page => {
              page.conversations.forEach(conversation => {
                if (conversation.id === conversationId) conversation.isUnread = false;
              });
            });
          }),
        );
        await queryFulfilled.catch(() => undefined);
        dispatch(conversationApi.util.invalidateTags([UNREAD_CONVERSATIONS_TAG]));
      },
    }),
  }),
});

export const {
  useGetConversationsInfiniteQuery,
  useGetConversationQuery,
  useGetUnreadConversationCountQuery,
  useMarkConversationReadMutation,
} = conversationApi;
