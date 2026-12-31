import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { MESSAGES_CONFIG } from '../model/constants';
import { messagesTag } from '../model/tags';
import { MessagePage } from '../model/types';

export const messageApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Pages go back in time: the first page holds the newest messages
    getMessages: builder.infiniteQuery<MessagePage, string, string | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: lastPage => lastPage.nextCursor,
      },
      query: ({ queryArg: conversationId, pageParam }) => ({
        url: API_ENDPOINTS.CONVERSATIONS.MESSAGES(conversationId),
        method: HTTP_METHODS.GET,
        params: {
          limit: MESSAGES_CONFIG.PAGE_SIZE,
          ...(pageParam ? { cursor: pageParam } : {}),
        },
      }),
      transformResponse: (response: ApiSuccessResponse<MessagePage>) => response.data,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: (_result, _error, conversationId) => [messagesTag(conversationId)],
    }),
  }),
});

export const { useGetMessagesInfiniteQuery } = messageApi;

// Changes one chat's cached messages, e.g. for a message that arrived live
export const updateCachedMessages = (
  conversationId: string,
  recipe: (pages: MessagePage[]) => void,
) => messageApi.util.updateQueryData('getMessages', conversationId, draft => recipe(draft.pages));
