import { colors } from './colors';
import { shadows } from './shadows';
import { radii, spacing } from './spacing';
import { fontFamilies, typography } from './typography';

export const theme = {
  colors,
  fontFamilies,
  typography,
  spacing,
  radii,
  shadows,
} as const;

export { colors, fontFamilies, radii, shadows, spacing, typography };
export type Theme = typeof theme;
