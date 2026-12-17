import PostHog from 'posthog-react-native';
import { createMMKV } from 'react-native-mmkv';
import { ANALYTICS_CONFIG, MONITORING_CONFIG } from './config';
import type { AnalyticsAdapter } from './types';

let client: PostHog | null = null;

export const initPostHog = (): void => {
  const storage = createMMKV({ id: ANALYTICS_CONFIG.STORAGE_ID });

  client = new PostHog(ANALYTICS_CONFIG.API_KEY, {
    host: ANALYTICS_CONFIG.HOST,
    flushAt: ANALYTICS_CONFIG.FLUSH_AT,
    flushInterval: ANALYTICS_CONFIG.FLUSH_INTERVAL_MS,
    customStorage: {
      getItem: key => storage.getString(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => {
        storage.remove(key);
      },
    },
    // Analytics only: Sentry already covers replay and errors, and no feature flags are used
    enableSessionReplay: false,
    preloadFeatureFlags: false,
    disableSurveys: true,
  });

  // Every event carries its environment, so staging can be filtered out of production numbers
  client.register({ environment: MONITORING_CONFIG.ENVIRONMENT });
};

export const posthogAdapter: AnalyticsAdapter = {
  track: (event, properties) => client?.capture(event, properties),
  screen: name => {
    client?.screen(name);
  },
  identify: userId => client?.identify(userId),
  reset: () => client?.reset(),
};
