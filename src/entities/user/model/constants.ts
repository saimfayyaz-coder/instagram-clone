import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

export const USER_LIST_CONFIG = {
  PAGE_SIZE: 20,
  // Enough rows to fill the screen while the first page loads
  SKELETON_ROWS: 8,
} as const;

export const USER_ACTIVITY_CONFIG = {
  // Matches the app's heartbeat, so an open app always reads as "Active now"
  ACTIVE_NOW_MS: 3 * 60 * 1000,
  // Like Instagram, activity older than a day isn't shown
  SHOW_FOR_MS: 24 * 60 * 60 * 1000,
} as const;

export const USER_SEARCH_CONFIG = {
  // Matches the server's limit
  MAX_LENGTH: 30,
  DEBOUNCE_MS: 300,
} as const;

export const GENDER_TYPES = {
  FEMALE: 'female',
  MALE: 'male',
  CUSTOM: 'custom',
  PREFER_NOT_TO_SAY: 'prefer_not_to_say',
} as const;

export type GenderType = (typeof GENDER_TYPES)[keyof typeof GENDER_TYPES];

export interface GenderOption {
  key: GenderType;
  labelKey: TRANSLATION_KEYS;
}

export const GENDER_TRANSLATION_MAP: Record<GenderType, TRANSLATION_KEYS> = {
  [GENDER_TYPES.FEMALE]: TRANSLATION_KEYS.PROFILE_GENDER_FEMALE,
  [GENDER_TYPES.MALE]: TRANSLATION_KEYS.PROFILE_GENDER_MALE,
  [GENDER_TYPES.CUSTOM]: TRANSLATION_KEYS.PROFILE_GENDER_CUSTOM,
  [GENDER_TYPES.PREFER_NOT_TO_SAY]: TRANSLATION_KEYS.PROFILE_GENDER_PREFER_NOT_TO_SAY,
};

export const GENDER_OPTIONS: GenderOption[] = [
  { key: GENDER_TYPES.FEMALE, labelKey: TRANSLATION_KEYS.PROFILE_GENDER_FEMALE },
  { key: GENDER_TYPES.MALE, labelKey: TRANSLATION_KEYS.PROFILE_GENDER_MALE },
  { key: GENDER_TYPES.CUSTOM, labelKey: TRANSLATION_KEYS.PROFILE_GENDER_CUSTOM },
  { key: GENDER_TYPES.PREFER_NOT_TO_SAY, labelKey: TRANSLATION_KEYS.PROFILE_GENDER_PREFER_NOT_TO_SAY },
];

export const MAX_PROFILE_LINKS = 5;
