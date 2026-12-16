import type { LogLevel } from './config';

export type MonitoringContext = Record<string, unknown>;

// How an error is grouped and labelled; errors created in one place otherwise group as one issue
export interface CaptureOptions {
  fingerprint?: string[];
  tags?: Record<string, string>;
}

export interface Breadcrumb {
  category: string;
  message: string;
  level?: LogLevel;
  data?: MonitoringContext;
}

// What a monitoring vendor (Sentry, ...) must provide. The app never calls a vendor directly.
export interface MonitoringAdapter {
  captureError: (error: unknown, context?: MonitoringContext, options?: CaptureOptions) => void;
  addBreadcrumb: (breadcrumb: Breadcrumb) => void;
  setUser: (id: string | null) => void;
  // Hands over the navigation container ref so screen changes are tracked
  registerNavigation: (navigationRef: unknown) => void;
}
