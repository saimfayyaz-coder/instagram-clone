import type { AnalyticsEvent } from '@/shared/constants/analytics';
import { MONITORING_CONFIG } from './config';
import { scrub } from './scrubber';
import type { AnalyticsAdapter, AnalyticsProperties } from './types';

const noopAdapter: AnalyticsAdapter = {
  track: () => {},
  screen: () => {},
  identify: () => {},
  reset: () => {},
};

let adapter: AnalyticsAdapter = noopAdapter;

// Called once at startup by the vendor setup; until then events are dropped
export const setAnalyticsAdapter = (next: AnalyticsAdapter): void => {
  adapter = next;
};

// Product analytics: what users do. Errors and crashes go through `monitoring` instead.
export const analytics = {
  track: (event: AnalyticsEvent, properties?: AnalyticsProperties): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.track(event, scrub(properties));
  },

  screen: (name: string): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.screen(name);
  },

  // Internal user id only, never a name or email
  identify: (userId: string): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.identify(userId);
  },

  // On logout, so the next user on this device is not merged with the previous one
  reset: (): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.reset();
  },
};
