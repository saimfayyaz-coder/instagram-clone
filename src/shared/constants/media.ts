export const GALLERY_CONFIG = {
  PAGE_SIZE: 40,
  RECENTS_ALBUM_TITLE: 'Recents',
  DEFAULT_IMAGE_DIMENSION: 1080,
  DEFAULT_TARGET_SIZE: 500,
  MIN_PINCH_ZOOM: 1.0,
  MAX_PINCH_ZOOM: 3.5,
  GRID_COLUMNS: 4,
  GRID_SPACING: 1.5,
} as const;

export const MASK_SHAPES = {
  CIRCLE: 'circle',
  SQUARE: 'square',
  NONE: 'none',
} as const;

export type MaskShape = (typeof MASK_SHAPES)[keyof typeof MASK_SHAPES];

export const MEDIA_SOURCES = {
  CAMERA: 'camera',
  LIBRARY: 'library',
} as const;

export type MediaSource = (typeof MEDIA_SOURCES)[keyof typeof MEDIA_SOURCES];

export const MEDIA_ERROR_CODES = {
  CANCELLED: 'cancelled',
  PERMISSION_DENIED: 'permission_denied',
  PERMISSION_BLOCKED: 'permission_blocked',
  UNAVAILABLE: 'unavailable',
  FAILED: 'failed',
} as const;

export type MediaErrorCode = (typeof MEDIA_ERROR_CODES)[keyof typeof MEDIA_ERROR_CODES];

export const PERMISSION_KINDS = {
  CAMERA: 'camera',
  PHOTOS: 'photos',
  NOTIFICATIONS: 'notifications',
} as const;

export type PermissionKind = (typeof PERMISSION_KINDS)[keyof typeof PERMISSION_KINDS];

export const PERMISSION_STATES = {
  CHECKING: 'checking',
  GRANTED: 'granted',
  LIMITED: 'limited',
  // Not granted, but the system dialog can still be shown
  DENIED: 'denied',
  // Only the Settings app can grant it now
  BLOCKED: 'blocked',
} as const;

export type PermissionState = (typeof PERMISSION_STATES)[keyof typeof PERMISSION_STATES];

export const MIME_TYPES = {
  JPEG: 'image/jpeg',
} as const;

export const IMAGE_FORMATS = {
  JPEG: 'jpeg',
} as const;

export const UPLOAD_FIELDS = {
  AVATAR: 'avatar',
  POST_IMAGE: 'image',
  ASPECT_RATIO: 'aspectRatio',
} as const;

// Looks the same as 0.95 on screen at about half the file size
export const UPLOAD_JPEG_QUALITY = 0.85;

// Largest edge, in pixels, an image is sent at. Bigger images are scaled down before upload
export const UPLOAD_PRESETS = {
  AVATAR: {
    maxEdge: 500,
    quality: UPLOAD_JPEG_QUALITY,
  },
  // Instagram stores feed photos 1080 px wide
  POST: {
    maxEdge: 1080,
    quality: UPLOAD_JPEG_QUALITY,
  },
} as const;

export const CROP_PRESETS = {
  AVATAR: {
    aspect: 1,
    mask: MASK_SHAPES.CIRCLE,
    size: UPLOAD_PRESETS.AVATAR.maxEdge,
    quality: UPLOAD_PRESETS.AVATAR.quality,
  },
} as const;
