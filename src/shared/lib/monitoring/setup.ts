import type { ComponentType } from 'react';
import { MONITORING_CONFIG } from './config';
import { setMonitoringAdapter } from './monitoring';
import { initSentry, sentryAdapter, wrapWithSentry } from './sentry';

export { triggerNativeCrash } from './sentry';

const isActive = (): boolean => MONITORING_CONFIG.ENABLED && Boolean(MONITORING_CONFIG.SENTRY_DSN);

// Must run before the app's own modules load so their startup errors are caught too
export const initMonitoring = (): void => {
  if (!isActive()) return;
  initSentry();
  setMonitoringAdapter(sentryAdapter);
};

export const withMonitoring = <P extends Record<string, unknown>>(
  App: ComponentType<P>,
): ComponentType<P> => (isActive() ? wrapWithSentry(App) : App);
