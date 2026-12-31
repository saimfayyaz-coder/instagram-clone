import { baseApi } from '@/shared/api';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';
import { ApiSuccessResponse } from '@/shared/types';
import { RealtimeTokenRequest } from '@/shared/lib/realtime';

export const realtimeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getRealtimeToken: builder.mutation<RealtimeTokenRequest, void>({
      query: () => ({
        url: API_ENDPOINTS.REALTIME.TOKEN,
        method: HTTP_METHODS.GET,
      }),
      transformResponse: (response: ApiSuccessResponse<{ tokenRequest: RealtimeTokenRequest }>) =>
        response.data.tokenRequest,
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),

    sendHeartbeat: builder.mutation<void, void>({
      query: () => ({
        url: API_ENDPOINTS.USERS.HEARTBEAT,
        method: HTTP_METHODS.POST,
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),
  }),
});

export const { useGetRealtimeTokenMutation, useSendHeartbeatMutation } = realtimeApi;
