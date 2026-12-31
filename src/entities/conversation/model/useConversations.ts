import { useCallback, useMemo } from 'react';
import { useGetConversationsInfiniteQuery } from '../api/conversationApi';

export const useConversations = () => {
  const query = useGetConversationsInfiniteQuery();
  const { data, hasNextPage, isFetching, isFetchingNextPage, fetchNextPage, refetch } = query;

  const conversations = useMemo(
    () => (data ? data.pages.flatMap(page => page.conversations) : []),
    [data],
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetching]);

  return {
    conversations,
    isLoading: query.isLoading,
    isError: query.isError && conversations.length === 0,
    isLoadingMore: isFetchingNextPage,
    loadMore,
    refetch,
  };
};
