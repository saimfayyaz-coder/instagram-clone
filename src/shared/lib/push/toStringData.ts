export const toStringData = (data?: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(Object.entries(data ?? {}).map(([key, value]) => [key, String(value)]));
