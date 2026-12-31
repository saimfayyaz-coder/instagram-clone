import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useAppSelector } from '@/app/store/hooks';
import { selectIsAuthenticated } from '@/entities/session';
import { useSendHeartbeatMutation } from '../api/realtimeApi';
import { CHAT_REALTIME_CONFIG } from './constants';

// Keeps me "Active now" for others while the app is in front
export const useActivityHeartbeat = () => {
  const isSignedIn = useAppSelector(selectIsAuthenticated);
  const [sendHeartbeat] = useSendHeartbeatMutation();

  useEffect(() => {
    if (!isSignedIn) return;
    let timer: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (timer) return;
      sendHeartbeat();
      timer = setInterval(() => sendHeartbeat(), CHAT_REALTIME_CONFIG.HEARTBEAT_MS);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    if (AppState.currentState === 'active') start();
    const subscription = AppState.addEventListener('change', state =>
      state === 'active' ? start() : stop(),
    );
    return () => {
      stop();
      subscription.remove();
    };
  }, [isSignedIn, sendHeartbeat]);
};
