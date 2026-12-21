import { MONITORING_CONFIG } from './config';
import { scrub } from './scrubber';
import type { Breadcrumb, CaptureOptions, MonitoringAdapter, MonitoringContext } from './types';

const noopAdapter: MonitoringAdapter = {
  captureError: () => {},
  addBreadcrumb: () => {},
  setUser: () => {},
  registerNavigation: () => {},
};

let adapter: MonitoringAdapter = noopAdapter;

// Called once at startup by the vendor setup; until then events are dropped
export const setMonitoringAdapter = (next: MonitoringAdapter): void => {
  adapter = next;
};

// Every event is scrubbed here, so no caller can send sensitive data by mistake
export const monitoring = {
  captureError: (error: unknown, context?: MonitoringContext, options?: CaptureOptions): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.captureError(scrub(error), scrub(context), scrub(options));
  },

  addBreadcrumb: (breadcrumb: Breadcrumb): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.addBreadcrumb(scrub(breadcrumb));
  },

  // Internal user id only, never a name or email
  setUser: (id: string | null): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.setUser(id);
  },

  // Call from the NavigationContainer onReady
  registerNavigation: (navigationRef: unknown): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.registerNavigation(navigationRef);
  },
};
