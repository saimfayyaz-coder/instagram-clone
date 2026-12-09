import { baseApi } from '@/shared/api';
import { ApiSuccessResponse } from '@/shared/types';
import { API_ENDPOINTS, API_ERROR_CODES, HTTP_METHODS } from '@/shared/constants';
import { parseApiError } from '@/shared/lib/errors';
import { Comment, CommentsPage, COMMENTS_CONFIG, commentApi, mapApiComment } from '@/entities/comment';
import { removeCachedPost, updateCachedPost } from '@/entities/post';
import { CreateCommentArgs, CreateCommentResult } from '../model/types';

export const addCommentApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    createComment: builder.mutation<ApiSuccessResponse<CreateCommentResult>, CreateCommentArgs>({
      query: ({ postId, text, clientRequestId }) => ({
        url: API_ENDPOINTS.POSTS.COMMENTS(postId),
        method: HTTP_METHODS.POST,
        body: { text, clientRequestId },
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      // Shows the comment at once, faded; swapped for the saved one or removed if the server refuses
      async onQueryStarted(
        { postId, text, clientRequestId, author },
        { dispatch, getState, queryFulfilled },
      ) {
        const pendingId = `${COMMENTS_CONFIG.PENDING_ID_PREFIX}${clientRequestId}`;
        const pending: Comment = {
          id: pendingId,
          postId,
          author,
          text,
          canDelete: false,
          createdAt: new Date().toISOString(),
          isPending: true,
        };

        const listPatch = dispatch(
          commentApi.util.updateQueryData('getPostComments', postId, draft => {
            draft.pages[0]?.comments.unshift(pending);
            // The list keeps its own count; it must move with the card's
            draft.pages.forEach(page => {
              page.commentCount += 1;
            });
          }),
        );
        const countPatches = updateCachedPost(dispatch, getState(), postId, post => {
          post.commentCount += 1;
        });

        try {
          const { data } = await queryFulfilled;
          const saved = mapApiComment(data?.data?.comment);
          dispatch(
            commentApi.util.updateQueryData('getPostComments', postId, draft => {
              // A refetch may already have brought the saved comment in
              const alreadyListed = draft.pages.some((page: CommentsPage) =>
                page.comments.some(comment => comment.id === saved.id),
              );
              draft.pages.forEach(page => {
                page.comments = alreadyListed
                  ? page.comments.filter(comment => comment.id !== pendingId)
                  : page.comments.map(comment => (comment.id === pendingId ? saved : comment));
                page.commentCount = data.data.commentCount;
              });
            }),
          );
          updateCachedPost(dispatch, getState(), postId, post => {
            post.commentCount = data.data.commentCount;
          });
        } catch (error) {
          listPatch.undo();
          countPatches.forEach(patch => patch.undo());
          const { code } = parseApiError(error);
          if (code === API_ERROR_CODES.POST_NOT_FOUND) {
            removeCachedPost(dispatch, getState(), postId);
          } else if (code === API_ERROR_CODES.COMMENTS_DISABLED) {
            updateCachedPost(dispatch, getState(), postId, post => {
              post.commentsDisabled = true;
            });
          }
        }
      },
    }),
  }),
});

export const { useCreateCommentMutation } = addCommentApi;
