import { baseApi } from '@/shared/api';
import { ApiSuccessResponse } from '@/shared/types';
import { API_ENDPOINTS, HTTP_METHODS } from '@/shared/constants';

export interface RegisterDeviceTokenArgs {
  token: string;
}

export const pushApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    registerDeviceToken: builder.mutation<ApiSuccessResponse<null>, RegisterDeviceTokenArgs>({
      query: ({ token }) => ({
        url: API_ENDPOINTS.AUTH.DEVICE_TOKEN,
        method: HTTP_METHODS.POST,
        body: { token },
      }),
      extraOptions: {
        skipGlobalErrorToast: true,
      },
    }),
  }),
});

export const { useRegisterDeviceTokenMutation } = pushApi;
