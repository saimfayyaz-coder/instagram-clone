import type { ComponentType } from 'react';
import { ANALYTICS_CONFIG, MONITORING_CONFIG } from './config';
import { setMonitoringAdapter } from './monitoring';
import { setAnalyticsAdapter } from './analytics';
import { initSentry, sentryAdapter, wrapWithSentry } from './sentry';
import { initPostHog, posthogAdapter } from './posthog';

export { triggerNativeCrash } from './sentry';

const isSentryActive = (): boolean =>
  MONITORING_CONFIG.ENABLED && Boolean(MONITORING_CONFIG.SENTRY_DSN);

const isAnalyticsActive = (): boolean =>
  MONITORING_CONFIG.ENABLED && Boolean(ANALYTICS_CONFIG.API_KEY && ANALYTICS_CONFIG.HOST);

// Must run before the app's own modules load so their startup errors are caught too
export const initMonitoring = (): void => {
  if (isSentryActive()) {
    initSentry();
    setMonitoringAdapter(sentryAdapter);
  }
  if (isAnalyticsActive()) {
    initPostHog();
    setAnalyticsAdapter(posthogAdapter);
  }
};

export const withMonitoring = <P extends Record<string, unknown>>(
  App: ComponentType<P>,
): ComponentType<P> => (isSentryActive() ? wrapWithSentry(App) : App);
