import { isRejectedWithValue, Middleware } from '@reduxjs/toolkit';
import i18n from '@/shared/lib/i18n/i18n';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { API_ERROR_CODES, HTTP_STATUS, TOAST_TYPES } from '@/shared/constants';
import { showToast } from '@/shared/lib/toast';
import { logger, monitoring } from '@/shared/lib/monitoring';

const API_ERROR_NAME = 'ApiError';

// 5xx are reported as errors, one issue per endpoint and status. Network failures and
// timeouts are usually the user's connection, so they only become breadcrumbs.
const reportApiFailure = (endpoint: string, status: unknown, code: unknown): void => {
  if (typeof status === 'number' && status >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    const error = new Error(`${endpoint} failed with ${status}`);
    error.name = API_ERROR_NAME;
    monitoring.captureError(
      error,
      { endpoint, status, code },
      {
        fingerprint: [API_ERROR_NAME, endpoint, String(status)],
        tags: { endpoint, status: String(status) },
      },
    );
    return;
  }

  if (status === HTTP_STATUS.FORBIDDEN && code !== API_ERROR_CODES.EMAIL_NOT_VERIFIED) {
    logger.warn('[api] Forbidden', { endpoint, status, code });
  } else if (status === API_ERROR_CODES.FETCH_ERROR) {
    logger.warn('[api] Network failure', { endpoint });
  } else if (status === API_ERROR_CODES.TIMEOUT_ERROR) {
    logger.warn('[api] Request timeout', { endpoint });
  }
};

// Global interceptor for network and 5xx server failures
export const errorInterceptorMiddleware: Middleware =
  _store => next => action => {
    if (isRejectedWithValue(action)) {
      const payload = action.payload as any;
      const status = payload?.status;
      const errorCode = payload?.data?.code;
      const endpoint: string = (action as any)?.meta?.arg?.endpointName ?? 'unknown';

      // Reported even when the screen handles the error itself and skips the toast
      reportApiFailure(endpoint, status, errorCode);

      const skipGlobalErrorToast =
        payload?.skipGlobalErrorToast ||
        payload?.data?.skipGlobalErrorToast ||
        (action as any)?.meta?.baseQueryMeta?.skipGlobalErrorToast;

      if (skipGlobalErrorToast) {
        return next(action);
      }

      if (status === 500 || status === 502 || status === 503) {
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_SERVER),
          type: TOAST_TYPES.ERROR,
        });
      }

      if (status === API_ERROR_CODES.FETCH_ERROR) {
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_NETWORK),
          type: TOAST_TYPES.ERROR,
        });
      }

      if (status === API_ERROR_CODES.TIMEOUT_ERROR) {
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_TIMEOUT),
          type: TOAST_TYPES.ERROR,
        });
      }
    }

    return next(action);
  };
