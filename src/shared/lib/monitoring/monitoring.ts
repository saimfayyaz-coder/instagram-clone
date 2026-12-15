import { MONITORING_CONFIG } from './config';
import { scrub } from './scrubber';
import type { Breadcrumb, MonitoringAdapter, MonitoringContext } from './types';

const noopAdapter: MonitoringAdapter = {
  captureError: () => {},
  addBreadcrumb: () => {},
  setUser: () => {},
};

let adapter: MonitoringAdapter = noopAdapter;

// Called once at startup by the vendor setup; until then events are dropped
export const setMonitoringAdapter = (next: MonitoringAdapter): void => {
  adapter = next;
};

// Every event is scrubbed here, so no caller can send sensitive data by mistake
export const monitoring = {
  captureError: (error: unknown, context?: MonitoringContext): void => {
    if (!MONITORING_CONFIG.ENABLED) return;
    adapter.captureError(scrub(error), scrub(context));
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
};
