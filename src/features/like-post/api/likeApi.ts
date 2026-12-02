import { baseApi } from '@/shared/api';
import { ApiSuccessResponse } from '@/shared/types';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { LikeState, SetLikeArgs } from '../model/types';

export const likeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    // POST likes, DELETE unlikes; both are safe to retry. The screen is updated by likeSync, not here
    setLike: builder.mutation<ApiSuccessResponse<LikeState>, SetLikeArgs>({
      query: ({ postId, like }) => ({
        url: API_ENDPOINTS.POSTS.LIKE(postId),
        method: like ? HTTP_METHODS.POST : HTTP_METHODS.DELETE,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),
  }),
});
