import { config, BASE_URL } from '@/shared/config';

export const LOG_LEVELS = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
} as const;

export type LogLevel = (typeof LOG_LEVELS)[keyof typeof LOG_LEVELS];

export const MONITORING_CONFIG = {
  // Only stage and prod release builds report; debug builds and the dev flavor print to the console
  ENABLED: !__DEV__ && !config.isDev,
  ENVIRONMENT: config.appEnv,
  SENTRY_DSN: config.sentryDsn,
  // Share of sessions traced for performance; stage traces all of them
  TRACES_SAMPLE_RATE: config.isProd ? 0.2 : 1,
  // Replays are always kept for sessions with an error, and for a small sample of the rest in prod
  REPLAYS_ON_ERROR_SAMPLE_RATE: 1,
  REPLAYS_SESSION_SAMPLE_RATE: config.isProd ? 0.05 : 0,
  // Only our own API gets trace headers, so a request can later be followed into the server
  TRACE_PROPAGATION_TARGETS: [BASE_URL],
  // Lowest logger level that leaves the device; debug never does
  MIN_REMOTE_LOG_LEVEL: config.isProd ? LOG_LEVELS.WARN : LOG_LEVELS.INFO,
  // Lowest to highest severity
  LOG_LEVEL_ORDER: [LOG_LEVELS.DEBUG, LOG_LEVELS.INFO, LOG_LEVELS.WARN, LOG_LEVELS.ERROR],
} as const;

export const ANALYTICS_CONFIG = {
  API_KEY: config.posthogApiKey,
  HOST: config.posthogHost,
  // Events are sent in batches: after this many, or after the interval, whichever comes first
  FLUSH_AT: 20,
  FLUSH_INTERVAL_MS: 30000,
  // Own MMKV instance, so clearing app storage never drops unsent events
  STORAGE_ID: 'instagram-analytics',
} as const;

// Groups breadcrumbs in the steps shown before an error
export const BREADCRUMB_CATEGORIES = {
  LOG: 'log',
  SHEET: 'ui.sheet',
  TOAST: 'ui.toast',
  ALERT: 'ui.alert',
} as const;

export const SCRUB_CONFIG = {
  REDACTED: '[redacted]',
  TRUNCATED: '[truncated]',
  CIRCULAR: '[circular]',
  // Deeper nesting is cut off: telemetry context is never that deep
  MAX_DEPTH: 8,
  // Any object key matching this has its value replaced, whatever the value is
  SENSITIVE_KEY:
    /password|passcode|token|secret|authorization|cookie|session|otp|api_?key|email|phone|mobile|full_?name|first_?name|last_?name|address|birth|cvv/i,
  // Sensitive values hidden inside free text, such as messages, URLs and stack traces
  SENSITIVE_VALUES: [
    { pattern: /\bBearer\s+[\w\-.~+/]+=*/gi, replacement: 'Bearer [redacted]' },
    { pattern: /\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, replacement: '[redacted]' },
    { pattern: /[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}/gi, replacement: '[redacted]' },
    {
      pattern: /([?&](?:token|access_token|refresh_token|code|password|otp|key|api_key)=)[^&#\s]+/gi,
      replacement: '$1[redacted]',
    },
  ],
} as const;
