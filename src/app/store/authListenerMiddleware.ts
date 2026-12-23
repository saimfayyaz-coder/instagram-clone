import { createListenerMiddleware } from '@reduxjs/toolkit';
import { clearSession, setAccessToken, authStorage } from '@/entities/session';
import { setUser, selectCurrentUser, type UserState } from '@/entities/user';
import { cancelPendingLikes } from '@/features/like-post';
import { stopPushNotifications } from '@/features/push-notifications';
import { analytics, monitoring } from '@/shared/lib/monitoring';

// RTK async thunks (including RTK Query endpoints) dispatch "<type>/fulfilled" on success
const FULFILLED_ACTION_SUFFIX = '/fulfilled';

export const authListenerMiddleware = createListenerMiddleware();

// 1. Centralized Session Cleanup (Logout or 401 token expiry)
authListenerMiddleware.startListening({
  predicate: (action) =>
    clearSession.match(action),
  effect: async () => {
    cancelPendingLikes();
    await Promise.all([authStorage.removeRefreshToken(), stopPushNotifications()]);
  },
});

// 2. Centralized Auth Success (Save RefreshToken to Keychain & Dispatch Tokens/User)
authListenerMiddleware.startListening({
  predicate: (action: any) =>
    Boolean(
      action?.type?.endsWith(FULFILLED_ACTION_SUFFIX) &&
      action?.payload?.data?.accessToken,
    ),
  effect: async (action: any, listenerApi) => {
    const { accessToken, refreshToken, user } = action.payload.data;
    if (refreshToken) {
      await authStorage.saveRefreshToken(refreshToken);
    }
    if (accessToken) {
      listenerApi.dispatch(setAccessToken(accessToken));
    }
    if (user) {
      listenerApi.dispatch(setUser(user));
    }
  },
});

// 3. Monitoring and analytics user: follows the signed-in user through login, app restart (rehydrate) and logout
const currentUserId = (state: unknown): string | null =>
  selectCurrentUser(state as { user: UserState })?.id ?? null;

authListenerMiddleware.startListening({
  predicate: (_action, currentState, previousState) =>
    currentUserId(currentState) !== currentUserId(previousState),
  effect: (_action, listenerApi) => {
    const userId = currentUserId(listenerApi.getState());
    monitoring.setUser(userId);
    if (userId) {
      analytics.identify(userId);
    } else {
      analytics.reset();
    }
  },
});
