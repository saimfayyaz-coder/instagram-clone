import { baseApi } from '@/shared/api';
import { ApiSuccessResponse } from '@/shared/types';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiCommentsPage, CommentsPage } from '../model/types';
import { COMMENTS_CONFIG } from '../model/constants';
import { mapApiComment } from '../lib/mapApiComment';

export const commentApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // Arg is the post id; pages are fetched by cursor, newest first
    getPostComments: builder.infiniteQuery<CommentsPage, string, string | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: lastPage => lastPage.nextCursor,
      },
      query: ({ queryArg, pageParam }) => ({
        url: API_ENDPOINTS.POSTS.COMMENTS(queryArg),
        method: HTTP_METHODS.GET,
        params: {
          limit: COMMENTS_CONFIG.PAGE_SIZE,
          ...(pageParam ? { cursor: pageParam } : {}),
        },
      }),
      transformResponse: (response: ApiSuccessResponse<ApiCommentsPage>) => ({
        ...response.data,
        comments: response.data.comments.map(mapApiComment),
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),
  }),
});

export const { useGetPostCommentsInfiniteQuery } = commentApi;
