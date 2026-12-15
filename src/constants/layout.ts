/**
 * Layout tokens that are independent of the colorway. Colors keep coming from
 * the Paper theme (`useTheme()`); this file only holds geometry so corners and
 * spacing stay consistent across screens without touching the theme file.
 */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;
