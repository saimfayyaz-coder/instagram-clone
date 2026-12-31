import type { TFunction } from 'i18next';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { USER_ACTIVITY_CONFIG } from '../model/constants';

const elapsedSince = (lastActiveAt: string, now: number) => now - new Date(lastActiveAt).getTime();

export const isActiveNow = (lastActiveAt: string | null, now: number = Date.now()): boolean =>
  Boolean(lastActiveAt) && elapsedSince(lastActiveAt as string, now) <= USER_ACTIVITY_CONFIG.ACTIVE_NOW_MS;

// "Active now" or "Active 12m ago" like Instagram; nothing once it's over a day old
export const formatActiveStatus = (
  t: TFunction,
  lastActiveAt: string | null,
  now: number = Date.now(),
): string | null => {
  if (!lastActiveAt) return null;
  const elapsed = elapsedSince(lastActiveAt, now);
  if (elapsed <= USER_ACTIVITY_CONFIG.ACTIVE_NOW_MS) return t(TRANSLATION_KEYS.CHAT_ACTIVE_NOW);
  if (elapsed > USER_ACTIVITY_CONFIG.SHOW_FOR_MS) return null;
  return t(TRANSLATION_KEYS.CHAT_ACTIVE_AGO, { time: formatRelativeTime(t, lastActiveAt, now) });
};
