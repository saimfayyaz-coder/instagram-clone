import { useCallback, useEffect, useMemo } from 'react';
import { useGetNotificationsInfiniteQuery } from '../api/notificationApi';
import { groupNotifications } from '../lib/groupNotifications';

export const useNotifications = () => {
  const query = useGetNotificationsInfiniteQuery();
  const { data, hasNextPage, isFetching, isFetchingNextPage, fetchNextPage, refetch } = query;

  const rows = useMemo(
    () => groupNotifications(data ? data.pages.flatMap(page => page.notifications) : []),
    [data],
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetching]);

  // A page can come back empty when all its rows were undone, and an empty list never scrolls to load more
  const lastPageIsEmpty = data ? data.pages[data.pages.length - 1].notifications.length === 0 : false;
  useEffect(() => {
    if (lastPageIsEmpty) loadMore();
  }, [lastPageIsEmpty, loadMore]);

  return {
    rows,
    isLoading: query.isLoading,
    isError: query.isError && rows.length === 0,
    isLoadingMore: isFetchingNextPage,
    loadMore,
    refetch,
  };
};
