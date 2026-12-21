import type { ComponentType } from 'react';
import * as Sentry from '@sentry/react-native';
import { LOG_LEVELS, MONITORING_CONFIG, type LogLevel } from './config';
import { scrub, scrubString } from './scrubber';
import type { MonitoringAdapter } from './types';

// Context passed to captureError lands under this key on the Sentry event
const DETAILS_CONTEXT = 'details';

// Screen names, screen load times and navigation breadcrumbs
const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

const toSeverity = (level: LogLevel): Sentry.SeverityLevel =>
  level === LOG_LEVELS.WARN ? 'warning' : level;

// Second scrubbing pass for events Sentry builds itself (crashes, network breadcrumbs).
// Only free-text fields are touched so stack frames and device info stay intact.
const scrubEvent = <T extends Sentry.Event>(event: T): T => ({
  ...event,
  message: event.message === undefined ? undefined : scrubString(event.message),
  exception: event.exception && {
    ...event.exception,
    values: event.exception.values?.map(value => ({
      ...value,
      value: value.value === undefined ? undefined : scrubString(value.value),
    })),
  },
  breadcrumbs: event.breadcrumbs?.map(breadcrumb => scrub(breadcrumb)),
  request: event.request && scrub(event.request),
  extra: event.extra && scrub(event.extra),
  contexts: event.contexts && {
    ...event.contexts,
    [DETAILS_CONTEXT]: scrub(event.contexts[DETAILS_CONTEXT]),
  },
  user: event.user?.id === undefined ? undefined : { id: event.user.id },
});

export const initSentry = (): void => {
  Sentry.init({
    dsn: MONITORING_CONFIG.SENTRY_DSN,
    environment: MONITORING_CONFIG.ENVIRONMENT,
    sendDefaultPii: false,
    tracesSampleRate: MONITORING_CONFIG.TRACES_SAMPLE_RATE,
    tracePropagationTargets: [...MONITORING_CONFIG.TRACE_PROPAGATION_TARGETS],
    replaysOnErrorSampleRate: MONITORING_CONFIG.REPLAYS_ON_ERROR_SAMPLE_RATE,
    replaysSessionSampleRate: MONITORING_CONFIG.REPLAYS_SESSION_SAMPLE_RATE,
    integrations: [
      navigationIntegration,
      Sentry.mobileReplayIntegration({
        maskAllText: true,
        maskAllImages: true,
        maskAllVectors: true,
      }),
    ],
    beforeSend: event => scrubEvent(event),
    beforeBreadcrumb: breadcrumb => scrub(breadcrumb),
  });
};

export const sentryAdapter: MonitoringAdapter = {
  captureError: (error, context, options) => {
    Sentry.captureException(error, {
      contexts: context && { [DETAILS_CONTEXT]: context },
      fingerprint: options?.fingerprint,
      tags: options?.tags,
    });
  },
  addBreadcrumb: ({ category, message, level, data }) => {
    Sentry.addBreadcrumb({
      category,
      message,
      level: level === undefined ? undefined : toSeverity(level),
      data,
    });
  },
  setUser: id => {
    Sentry.setUser(id === null ? null : { id });
  },
  registerNavigation: navigationRef => {
    navigationIntegration.registerNavigationContainer(navigationRef);
  },
};

// Kills the app from native code; only for checking native crash reporting
export const triggerNativeCrash = (): void => Sentry.nativeCrash();

// Adds touch breadcrumbs and app start timing around the root component
export const wrapWithSentry = <P extends Record<string, unknown>>(
  App: ComponentType<P>,
): ComponentType<P> => Sentry.wrap(App);
