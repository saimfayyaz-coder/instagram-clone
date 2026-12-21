import { isRejectedWithValue, Middleware } from '@reduxjs/toolkit';
import i18n from '@/shared/lib/i18n/i18n';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { API_ERROR_CODES, TOAST_TYPES } from '@/shared/constants';
import { showToast } from '@/shared/lib/toast';
import { logger } from '@/shared/lib/monitoring';

// Global interceptor for network and 5xx server failures
export const errorInterceptorMiddleware: Middleware =
  _store => next => action => {
    if (isRejectedWithValue(action)) {
      const payload = action.payload as any;
      const skipGlobalErrorToast =
        payload?.skipGlobalErrorToast ||
        payload?.data?.skipGlobalErrorToast ||
        (action as any)?.meta?.baseQueryMeta?.skipGlobalErrorToast;

      if (skipGlobalErrorToast) {
        return next(action);
      }

      const status = payload?.status;
      const errorCode = payload?.data?.code;

      if (status === 403 && errorCode !== API_ERROR_CODES.EMAIL_NOT_VERIFIED) {
        logger.warn('[ErrorInterceptor] Forbidden', { status, code: errorCode });
      }

      if (status === 500 || status === 502 || status === 503) {
        logger.warn('[ErrorInterceptor] Server error', { status, code: errorCode });
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_SERVER),
          type: TOAST_TYPES.ERROR,
        });
      }

      if (status === API_ERROR_CODES.FETCH_ERROR) {
        logger.warn('[ErrorInterceptor] Network offline', { status });
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_NETWORK),
          type: TOAST_TYPES.ERROR,
        });
      }

      if (status === API_ERROR_CODES.TIMEOUT_ERROR) {
        logger.warn('[ErrorInterceptor] Request timeout', { status });
        showToast({
          message: i18n.t(TRANSLATION_KEYS.ERROR_TIMEOUT),
          type: TOAST_TYPES.ERROR,
        });
      }
    }

    return next(action);
  };
