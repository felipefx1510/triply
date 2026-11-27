export const colors = {
  primary: '#102B35',
  primaryLight: '#1A4252',
  primarySoft: '#D6E9DF',
  background: '#F7F8F5',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF1EE',
  text: '#202A29',
  textSecondary: '#788580',
  textOnPrimary: '#FFFFFF',
  white: '#FFFFFF',
  border: '#E4E8E4',
  danger: '#D64545',
  dangerSoft: '#FDECEC',
  success: '#2E7D5B',
  successSoft: '#E6F4EC',
  warning: '#D98A1F',
  warningSoft: '#FDF3E3',
  overlay: 'rgba(16, 43, 53, 0.55)',
  overlayLight: 'rgba(16, 43, 53, 0.14)',
} as const;

export type ColorName = keyof typeof colors;
