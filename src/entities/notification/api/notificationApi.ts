import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { NOTIFICATIONS_CONFIG } from '../model/constants';
import { NOTIFICATIONS_TAG, UNREAD_NOTIFICATIONS_TAG } from '../model/tags';
import { NotificationPage } from '../model/types';

export const notificationApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getNotifications: builder.infiniteQuery<NotificationPage, void, string | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: lastPage => lastPage.nextCursor,
      },
      query: ({ pageParam }) => ({
        url: API_ENDPOINTS.NOTIFICATIONS.LIST,
        method: HTTP_METHODS.GET,
        params: {
          limit: NOTIFICATIONS_CONFIG.PAGE_SIZE,
          ...(pageParam ? { cursor: pageParam } : {}),
        },
      }),
      transformResponse: (response: ApiSuccessResponse<NotificationPage>) => response.data,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: [NOTIFICATIONS_TAG],
    }),

    getUnreadNotificationCount: builder.query<number, void>({
      query: () => ({
        url: API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT,
        method: HTTP_METHODS.GET,
      }),
      transformResponse: (response: ApiSuccessResponse<{ count: number }>) => response.data.count,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      providesTags: [UNREAD_NOTIFICATIONS_TAG],
    }),

    // Clears the dot at once; it comes back if the server refuses
    markAllNotificationsRead: builder.mutation<void, void>({
      query: () => ({
        url: API_ENDPOINTS.NOTIFICATIONS.READ_ALL,
        method: HTTP_METHODS.PATCH,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          notificationApi.util.updateQueryData('getUnreadNotificationCount', undefined, () => 0),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const {
  useGetNotificationsInfiniteQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
} = notificationApi;

// For a push that arrives while the app is open
export const refreshNotifications = () =>
  notificationApi.util.invalidateTags([NOTIFICATIONS_TAG, UNREAD_NOTIFICATIONS_TAG]);
