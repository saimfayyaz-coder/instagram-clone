export const palette = {
  bluePrimary: '#0095F6',
  bluePressed: '#1877F2',
  blueDisabled: '#0095F680',
  redError: '#ED4956',
  redLike: '#FF3040',
  greenSuccess: '#00BA88',
  greenOnline: '#78DE45',
  white: '#FFFFFF',
  black: '#000000',
  gray900: '#1C1C1C',
  gray800: '#262626',
  gray700: '#363636',
  gray200: '#EFEFEF',
  gray100: '#F5F5F5',
  facebookBlue: '#1877F2',
  transparent: 'transparent',
};

// Instagram brand gradient stops (logo), from bottom-left to top-right
export const brandGradient = [
  { offset: '0%', color: '#FFDC80' },
  { offset: '10%', color: '#FCAF45' },
  { offset: '30%', color: '#F77737' },
  { offset: '50%', color: '#F56040' },
  { offset: '70%', color: '#FD1D1D' },
  { offset: '85%', color: '#C13584' },
  { offset: '100%', color: '#833AB4' },
];

export const lightColors = {
  bgPrimary: '#FFFFFF',
  bgSecondary: '#FAFAFA',
  surface: '#FFFFFF',
  border: '#DBDBDB',
  borderFocus: palette.bluePrimary,
  textPrimary: '#262626',
  textSecondary: '#737373',
  textLink: palette.bluePrimary,
  actionPrimary: palette.bluePrimary,
  actionPrimaryDisabled: '#B2DFFC',
  actionSecondary: palette.gray200,
  actionSecondaryDisabled: palette.gray100,
  actionSecondaryText: palette.facebookBlue,
  error: palette.redError,
  errorSurface: '#FDE8E8',
  success: palette.greenSuccess,
  // "Active now" dot on avatars
  online: palette.greenOnline,
  // The other person's chat bubble
  bubbleIncoming: palette.gray200,
  // Text and icons drawn on actionPrimary (primary buttons)
  onPrimary: palette.white,
  divider: '#DBDBDB',
  toastBg: palette.gray800,
  toastText: palette.white,
  bottomSheetHandleBar: '#C7C7CC',
  backdropColor: '#000000',
  backdropOverlay: 'rgba(0, 0, 0, 0.4)',
  // Behind a photo opened full screen (e.g. profile picture)
  mediaViewerBackdrop: 'rgba(0, 0, 0, 0.85)',
  // Icons and spinners drawn on backdropOverlay
  onOverlay: palette.white,
  // Filled heart on a liked post
  like: palette.redLike,
  // Image carousel page dots
  dotActive: palette.bluePrimary,
  dotInactive: '#C7C7CC',
  avatarShimmer: '#E1E1E1',
  shimmerHighlight: '#F5F5F5',
  dialogBg: '#FFFFFF',
};

export const darkColors = {
  bgPrimary: '#000000',
  bgSecondary: '#121212',
  surface: '#121212',
  border: '#262626',
  borderFocus: palette.bluePrimary,
  textPrimary: '#F5F5F5',
  textSecondary: '#A8A8A8',
  textLink: '#3797EF',
  actionPrimary: palette.bluePrimary,
  actionPrimaryDisabled: '#002D4A',
  actionSecondary: palette.gray800,
  actionSecondaryDisabled: palette.gray900,
  actionSecondaryText: palette.facebookBlue,
  error: palette.redError,
  errorSurface: '#2D1215',
  success: palette.greenSuccess,
  online: palette.greenOnline,
  bubbleIncoming: palette.gray800,
  onPrimary: palette.white,
  divider: '#262626',
  toastBg: palette.gray700,
  toastText: palette.white,
  bottomSheetHandleBar: '#545458',
  backdropColor: '#000000',
  backdropOverlay: 'rgba(0, 0, 0, 0.6)',
  mediaViewerBackdrop: 'rgba(0, 0, 0, 0.9)',
  onOverlay: palette.white,
  like: palette.redLike,
  dotActive: palette.bluePrimary,
  dotInactive: '#545458',
  avatarShimmer: '#262626',
  shimmerHighlight: '#383838',
  dialogBg: '#262626',
};


export type ThemeColors = typeof lightColors;
