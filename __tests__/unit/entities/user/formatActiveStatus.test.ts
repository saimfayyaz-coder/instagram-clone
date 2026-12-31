import type { TFunction } from 'i18next';
import { formatActiveStatus, isActiveNow } from '@/entities/user/lib/formatActiveStatus';

// Returns the key and its values, so the test doesn't depend on a language
const t = ((key: string, values?: Record<string, unknown>) =>
  values ? `${key} ${JSON.stringify(values)}` : key) as unknown as TFunction;

const NOW = Date.UTC(2026, 11, 30, 12, 0);
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

describe('formatActiveStatus', () => {
  it('is "Active now" within 3 minutes', () => {
    expect(formatActiveStatus(t, ago(2), NOW)).toBe('chat.activeNow');
    expect(isActiveNow(ago(2), NOW)).toBe(true);
  });

  it('shows minutes and hours ago within a day', () => {
    expect(formatActiveStatus(t, ago(12), NOW)).toBe('chat.activeAgo {"time":"time.minutes {\\"value\\":12}"}');
    expect(formatActiveStatus(t, ago(180), NOW)).toBe('chat.activeAgo {"time":"time.hours {\\"value\\":3}"}');
    expect(isActiveNow(ago(12), NOW)).toBe(false);
  });

  it('shows nothing after a day or without activity', () => {
    expect(formatActiveStatus(t, ago(25 * 60), NOW)).toBeNull();
    expect(formatActiveStatus(t, null, NOW)).toBeNull();
    expect(isActiveNow(null, NOW)).toBe(false);
  });
});
