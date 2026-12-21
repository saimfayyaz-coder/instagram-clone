import { SCRUB_CONFIG } from './config';

export const scrubString = (value: string): string =>
  SCRUB_CONFIG.SENSITIVE_VALUES.reduce(
    (text, { pattern, replacement }) => text.replace(pattern, replacement),
    value,
  );

// An Error stays an Error so the vendor can still group it by type and stack
const scrubError = (error: Error): Error => {
  const scrubbed = new Error(scrubString(error.message));
  scrubbed.name = error.name;
  scrubbed.stack = error.stack === undefined ? undefined : scrubString(error.stack);
  return scrubbed;
};

const scrubValue = (value: unknown, depth: number, seen: WeakSet<object>): unknown => {
  if (typeof value === 'string') return scrubString(value);
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Error) return scrubError(value);
  if (value instanceof Date) return value;
  if (depth >= SCRUB_CONFIG.MAX_DEPTH) return SCRUB_CONFIG.TRUNCATED;
  if (seen.has(value)) return SCRUB_CONFIG.CIRCULAR;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map(item => scrubValue(item, depth + 1, seen));
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SCRUB_CONFIG.SENSITIVE_KEY.test(key)
        ? SCRUB_CONFIG.REDACTED
        : scrubValue(item, depth + 1, seen),
    ]),
  );
};

// Returns a copy with sensitive keys and values removed; the input is never changed
export const scrub = <T>(value: T): T => scrubValue(value, 0, new WeakSet()) as T;
