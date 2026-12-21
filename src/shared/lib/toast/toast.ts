import { TOAST_TYPES, ToastPosition, ToastType } from '@/shared/constants/ui';
import { BREADCRUMB_CATEGORIES, LOG_LEVELS, monitoring } from '../monitoring';
import { createOverlayController } from '../overlay';

export interface ToastPayload {
  message: string;
  type?: ToastType;
  duration?: number;
  position?: ToastPosition;
}

const controller = createOverlayController<ToastPayload>();

export const registerToast = controller.register;

export const showToast = (input: string | ToastPayload) => {
  const payload = typeof input === 'string' ? { message: input } : input;
  monitoring.addBreadcrumb({
    category: BREADCRUMB_CATEGORIES.TOAST,
    message: payload.message,
    level: payload.type === TOAST_TYPES.ERROR ? LOG_LEVELS.WARN : LOG_LEVELS.INFO,
  });
  controller.show(payload);
};
