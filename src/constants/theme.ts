/**
 * Carsly design tokens: the brand palette, the Material Design 3 (React Native
 * Paper) themes and the few layout tokens used across the app.
 *
 * Components never use raw hex values. They read the semantic roles from the
 * Paper theme (`useTheme()`), so the palette can be changed in one place.
 */

import '@/global.css';

import { DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationDefaultTheme } from 'expo-router';
import { Platform } from 'react-native';
import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

/**
 * The reference colors from the design document. Everything else in this file
 * is a tint or shade derived from them.
 *
 * - blue: brand and primary actions (buttons, links, selected state)
 * - burgundy: secondary accent, used sparingly (secondary containers)
 * - off-white: warm backgrounds in light mode and text in dark mode
 * - black: dark-mode background, shadows and scrims
 *
 * The neutral scale (text, borders, dark surfaces) is a cool graphite derived
 * from the near-black so the brown tones no longer appear in the UI.
 */
export const Palette = {
  blue: '#4357AD',
  burgundy: '#A54657',
  offWhite: '#E4DFDA',
  black: '#0A0903',
} as const;

/**
 * Cool graphite derived from the near-black. Replaces the removed brown in all
 * text and inverted-surface roles.
 */
const graphite = '#1B1C21';

/**
 * Light-mode MD3 roles. Warm off-white surfaces keep the app's own identity;
 * text and borders use the graphite scale. `elevation` levels are warm tints so
 * raised surfaces (cards, dialogs, menus) don't pick up Paper's default purple
 * cast.
 */
const lightColors: MD3Theme['colors'] = {
  // Brand: primary blue with a light container for low-emphasis fills.
  primary: Palette.blue,
  onPrimary: '#FFFFFF',
  primaryContainer: '#E2E7FA', // blue tinted towards white
  onPrimaryContainer: '#17204F', // blue shaded towards almost black

  // Accent: burgundy, reserved for secondary containers.
  secondary: Palette.burgundy,
  onSecondary: '#FFFFFF',
  secondaryContainer: '#F6E3E8', // burgundy tinted towards white
  onSecondaryContainer: '#45121C', // burgundy shaded towards almost black

  // Quiet third tone: slate blue, derived from the brand blue.
  tertiary: '#5B6578',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#E7EAF0',
  onTertiaryContainer: '#1C2432',

  // Warm off-white surfaces stay, but text and borders are cool graphite so the
  // palette has no brown cast.
  background: Palette.offWhite,
  onBackground: graphite, // graphite derived from the near-black
  surface: '#F6F4F1', // off-white tinted towards white
  onSurface: graphite,
  surfaceVariant: '#EDE8E3', // off-white tint (contained cards, chips)
  onSurfaceVariant: '#5E6067', // muted graphite for secondary text
  surfaceDisabled: 'rgba(27, 28, 33, 0.12)', // graphite at 12% (disabled fills)
  onSurfaceDisabled: 'rgba(27, 28, 33, 0.38)', // graphite at 38% (disabled text)
  outline: '#797C84', // blue-grey for borders and focused outlines
  outlineVariant: '#C8C4BF', // subtle neutral for dividers

  // Status: a true red, deliberately distinct from the burgundy accent.
  error: '#B3261E',
  onError: '#FFFFFF',
  errorContainer: '#F9DEDC',
  onErrorContainer: '#410E0B',

  // Inverted roles (snackbars, tooltips).
  inverseSurface: '#2B2D34', // neutral graphite, no brown cast
  inverseOnSurface: Palette.offWhite,
  inversePrimary: '#C5CCEF', // blue tinted towards white

  shadow: Palette.black,
  scrim: Palette.black,
  backdrop: 'rgba(10, 9, 3, 0.5)', // almost black at 50%

  // MD3 raises light-mode surfaces by tinting them slightly darker.
  elevation: {
    level0: 'transparent',
    level1: '#F1EEEA',
    level2: '#EDE9E4',
    level3: '#E9E4DE',
    level4: '#E6E1DA',
    level5: '#E2DCD4',
  },
};

/**
 * Dark-mode MD3 roles. Almost black stays the page background (it is the brand
 * anchor), while surfaces are lifted along a blue-tinted graphite ramp so cards
 * and panels separate clearly and carry the brand color. The blue and burgundy
 * accents are brighter here so they read as accents instead of pastels.
 */
const darkColors: MD3Theme['colors'] = {
  primary: '#97A9F0', // vivid periwinkle for dark surfaces
  onPrimary: '#101A45',
  primaryContainer: '#3A4A9C', // saturated brand blue
  onPrimaryContainer: '#E1E6FF',

  secondary: '#E6A0AB', // brighter burgundy for dark surfaces
  onSecondary: '#3E1219',
  secondaryContainer: '#7C3243', // saturated burgundy
  onSecondaryContainer: '#FFDDE2',

  tertiary: '#B4C2E0', // slate blue derived from the brand blue
  onTertiary: '#202A3D',
  tertiaryContainer: '#3F4A6B',
  onTertiaryContainer: '#E2E7F5',

  background: Palette.black,
  onBackground: Palette.offWhite,
  surface: '#181B23', // header / base surface: blue-tinted graphite above the near-black
  onSurface: Palette.offWhite,
  surfaceVariant: '#2A2F3E', // contained cards and chips: clearly lighter and bluer than the page
  onSurfaceVariant: '#C3C8D6', // cool light grey for secondary text
  surfaceDisabled: 'rgba(228, 223, 218, 0.12)', // off-white at 12%
  onSurfaceDisabled: 'rgba(228, 223, 218, 0.38)', // off-white at 38%
  outline: '#8F96A8',
  outlineVariant: '#434A5C', // visible dividers on the lifted surfaces

  error: '#F2B8B5',
  onError: '#601410',
  errorContainer: '#8C1D18',
  onErrorContainer: '#F9DEDC',

  inverseSurface: Palette.offWhite,
  inverseOnSurface: graphite,
  inversePrimary: Palette.blue,

  shadow: Palette.black,
  scrim: Palette.black,
  backdrop: 'rgba(10, 9, 3, 0.6)',

  // MD3 raises dark-mode surfaces by tinting them slightly lighter. Cards use
  // level1, so it carries the biggest step above the background.
  elevation: {
    level0: 'transparent',
    level1: '#20242F',
    level2: '#252A36',
    level3: '#2A2F3D',
    level4: '#2E3443',
    level5: '#343A4C',
  },
};

export const paperLightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: lightColors,
};

export const paperDarkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: darkColors,
};

/**
 * Semantic colors for the shared `ThemedText`/`ThemedView` helpers, derived from
 * the Paper themes so there is only one set of color values in the app.
 */
export const Colors = {
  light: {
    text: lightColors.onSurface,
    textSecondary: lightColors.onSurfaceVariant,
    background: lightColors.background,
    backgroundElement: lightColors.surfaceVariant,
    backgroundSelected: lightColors.primary,
    link: lightColors.primary,
  },
  dark: {
    text: darkColors.onSurface,
    textSecondary: darkColors.onSurfaceVariant,
    background: darkColors.background,
    backgroundElement: darkColors.surfaceVariant,
    backgroundSelected: darkColors.primary,
    link: darkColors.primary,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Navigation chrome follows the Paper palette: surfaces for headers, background for screens. */
export const navigationLightTheme = {
  ...NavigationDefaultTheme,
  colors: {
    ...NavigationDefaultTheme.colors,
    primary: paperLightTheme.colors.primary,
    background: paperLightTheme.colors.background,
    card: paperLightTheme.colors.surface,
    text: paperLightTheme.colors.onSurface,
    border: paperLightTheme.colors.outlineVariant,
    notification: paperLightTheme.colors.error,
  },
};

export const navigationDarkTheme = {
  ...NavigationDarkTheme,
  colors: {
    ...NavigationDarkTheme.colors,
    primary: paperDarkTheme.colors.primary,
    background: paperDarkTheme.colors.background,
    card: paperDarkTheme.colors.surface,
    text: paperDarkTheme.colors.onSurface,
    border: paperDarkTheme.colors.outlineVariant,
    notification: paperDarkTheme.colors.error,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
