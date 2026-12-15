import { useCallback, useEffect, useMemo, useRef } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { useAppDispatch } from '@/app/store/hooks';
import { Comment, useGetPostCommentsInfiniteQuery } from '@/entities/comment';
import { updateCachedPost } from '@/entities/post';

const EMPTY_COMMENTS: Comment[] = [];

// A post's comments as one list; skipped while no post is open
export const usePostComments = (postId: string | null) => {
  const dispatch = useAppDispatch();
  // Opening the sheet always asks the server, so new comments from others show up
  const query = useGetPostCommentsInfiniteQuery(postId ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });
  // currentData belongs to this post only; `data` could still be the previous post's list
  const { currentData, fulfilledTimeStamp, hasNextPage, isFetching, isFetchingNextPage } = query;
  const { fetchNextPage, refetch } = query;

  const comments = useMemo(
    () => (currentData ? currentData.pages.flatMap(page => page.comments) : EMPTY_COMMENTS),
    [currentData],
  );

  // Every page carries the latest count and setting; the newest one wins
  const lastPage = currentData?.pages[currentData.pages.length - 1];

  // Copies the server's count to the post card, once per server answer. A list already in the
  // cache is never copied: it can be older than the card.
  const syncedAtRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!postId || !lastPage || !fulfilledTimeStamp || syncedAtRef.current === fulfilledTimeStamp) {
      return;
    }
    syncedAtRef.current = fulfilledTimeStamp;
    const { commentCount, commentsDisabled } = lastPage;
    dispatch((thunkDispatch, getState) => {
      updateCachedPost(thunkDispatch, getState(), postId, post => {
        post.commentCount = commentCount;
        post.commentsDisabled = commentsDisabled;
      });
    });
  }, [dispatch, fulfilledTimeStamp, lastPage, postId]);

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetching]);

  const retry = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    comments,
    // Also true while switching to another post, whose list isn't loaded yet
    isLoading: Boolean(postId) && !currentData && isFetching,
    isError: query.isError && comments.length === 0,
    isLoadingMore: isFetchingNextPage,
    loadMore,
    retry,
  };
};
