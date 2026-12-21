import type { LogLevel } from './config';

export type MonitoringContext = Record<string, unknown>;

export interface Breadcrumb {
  category: string;
  message: string;
  level?: LogLevel;
  data?: MonitoringContext;
}

// What a monitoring vendor (Sentry, ...) must provide. The app never calls a vendor directly.
export interface MonitoringAdapter {
  captureError: (error: unknown, context?: MonitoringContext) => void;
  addBreadcrumb: (breadcrumb: Breadcrumb) => void;
  setUser: (id: string | null) => void;
}
