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

// Flat values only: analytics tools index event properties, they do not store nested objects
export type AnalyticsProperties = Record<string, string | number | boolean | null>;

// What a product analytics vendor (PostHog, ...) must provide
export interface AnalyticsAdapter {
  track: (event: string, properties?: AnalyticsProperties) => void;
  screen: (name: string) => void;
  identify: (userId: string) => void;
  reset: () => void;
}
