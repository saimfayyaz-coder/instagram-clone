import { BREADCRUMB_CATEGORIES, LOG_LEVELS, MONITORING_CONFIG, type LogLevel } from './config';
import { monitoring } from './monitoring';
import type { MonitoringContext } from './types';

// Pass a caught error as `error` so it keeps its type and stack
export type LogData = MonitoringContext & { error?: unknown };

const isRemote = (level: LogLevel): boolean =>
  MONITORING_CONFIG.LOG_LEVEL_ORDER.indexOf(level) >=
  MONITORING_CONFIG.LOG_LEVEL_ORDER.indexOf(MONITORING_CONFIG.MIN_REMOTE_LOG_LEVEL);

const printToConsole = (level: LogLevel, message: string, data?: LogData): void => {
  const args = data === undefined ? [message] : [message, data];
  // The logger is the one place allowed to write to the console
  // eslint-disable-next-line no-console
  console[level === LOG_LEVELS.DEBUG ? 'log' : level](...args);
};

const write = (level: LogLevel, message: string, data?: LogData): void => {
  if (__DEV__) printToConsole(level, message, data);
  if (!isRemote(level)) return;

  if (level === LOG_LEVELS.ERROR) {
    const { error, ...context } = data ?? {};
    monitoring.captureError(error ?? new Error(message), { message, ...context });
    return;
  }

  monitoring.addBreadcrumb({ category: BREADCRUMB_CATEGORIES.LOG, message, level, data });
};

// Use instead of console.*: debug stays on the device, info and warn become breadcrumbs
// on the next reported error, and error is reported on its own
export const logger = {
  debug: (message: string, data?: LogData) => write(LOG_LEVELS.DEBUG, message, data),
  info: (message: string, data?: LogData) => write(LOG_LEVELS.INFO, message, data),
  warn: (message: string, data?: LogData) => write(LOG_LEVELS.WARN, message, data),
  error: (message: string, data?: LogData) => write(LOG_LEVELS.ERROR, message, data),
};
