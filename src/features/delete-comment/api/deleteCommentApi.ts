import { baseApi } from '@/shared/api';
import { ApiSuccessResponse } from '@/shared/types';
import { API_ENDPOINTS, API_ERROR_CODES, HTTP_METHODS } from '@/shared/constants';
import { parseApiError } from '@/shared/lib/errors';
import { commentApi } from '@/entities/comment';
import { removeCachedPost, updateCachedPost } from '@/entities/post';
import { DeleteCommentArgs, DeleteCommentResult } from '../model/types';

// Either way the comment is gone, which is what the user wanted
export const isAlreadyDeletedError = (code?: string) =>
  code === API_ERROR_CODES.COMMENT_NOT_FOUND || code === API_ERROR_CODES.POST_NOT_FOUND;

export const deleteCommentApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    deleteComment: builder.mutation<ApiSuccessResponse<DeleteCommentResult>, DeleteCommentArgs>({
      query: ({ postId, commentId }) => ({
        url: API_ENDPOINTS.POSTS.COMMENT(postId, commentId),
        method: HTTP_METHODS.DELETE,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      // Removes the comment at once; puts it back if the server refuses
      async onQueryStarted({ postId, commentId }, { dispatch, getState, queryFulfilled }) {
        const listPatch = dispatch(
          commentApi.util.updateQueryData('getPostComments', postId, draft => {
            draft.pages.forEach(page => {
              page.comments = page.comments.filter(comment => comment.id !== commentId);
              // The list keeps its own count; it must move with the card's
              page.commentCount = Math.max(0, page.commentCount - 1);
            });
          }),
        );
        const countPatches = updateCachedPost(dispatch, getState(), postId, post => {
          post.commentCount = Math.max(0, post.commentCount - 1);
        });

        try {
          const { data } = await queryFulfilled;
          const { commentCount } = data.data;
          dispatch(
            commentApi.util.updateQueryData('getPostComments', postId, draft => {
              draft.pages.forEach(page => {
                page.commentCount = commentCount;
              });
            }),
          );
          updateCachedPost(dispatch, getState(), postId, post => {
            post.commentCount = commentCount;
          });
        } catch (error) {
          const { code } = parseApiError(error);
          if (code === API_ERROR_CODES.POST_NOT_FOUND) {
            removeCachedPost(dispatch, getState(), postId);
          } else if (!isAlreadyDeletedError(code)) {
            listPatch.undo();
            countPatches.forEach(patch => patch.undo());
          }
        }
      },
    }),
  }),
});

export const { useDeleteCommentMutation } = deleteCommentApi;
