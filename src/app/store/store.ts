import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  createTransform,
  type PersistConfig,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { reduxPersistStorage } from '@/shared/lib/storage';
import { baseApi } from '@/shared/api';
import { sessionReducer } from '@/entities/session';
import { userReducer, type UserState } from '@/entities/user';
import { postComposerReducer } from '@/features/create-post';
import { errorInterceptorMiddleware } from './errorInterceptorMiddleware';
import { authListenerMiddleware } from './authListenerMiddleware';
import { analyticsMiddleware } from './analyticsMiddleware';

const rootReducer = combineReducers({
  session: sessionReducer,
  user: userReducer,
  // Not in the persist whitelist: an upload doesn't survive a restart
  postComposer: postComposerReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

// An upload in progress shouldn't survive an app restart
const dropAvatarUploadState = createTransform<UserState, UserState>(
  user => ({ ...user, isAvatarUpdating: false, pendingAvatarUri: null }),
  user => user,
  { whitelist: ['user'] },
);

const persistConfig: PersistConfig<ReturnType<typeof rootReducer>> = {
  key: 'root',
  version: 1,
  storage: reduxPersistStorage,
  whitelist: ['user'],
  transforms: [dropAvatarUploadState],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      baseApi.middleware,
      authListenerMiddleware.middleware,
      errorInterceptorMiddleware,
      analyticsMiddleware,
    ),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
