import { Palette, paperDarkTheme, paperLightTheme, navigationDarkTheme, navigationLightTheme } from '@/constants/theme';

const REQUIRED = [
  'primary',
  'primaryContainer',
  'secondary',
  'secondaryContainer',
  'tertiary',
  'tertiaryContainer',
  'surface',
  'surfaceVariant',
  'surfaceDisabled',
  'background',
  'error',
  'errorContainer',
  'onPrimary',
  'onPrimaryContainer',
  'onSecondary',
  'onSecondaryContainer',
  'onTertiary',
  'onTertiaryContainer',
  'onSurface',
  'onSurfaceVariant',
  'onSurfaceDisabled',
  'onError',
  'onErrorContainer',
  'onBackground',
  'outline',
  'outlineVariant',
  'inverseSurface',
  'inverseOnSurface',
  'inversePrimary',
  'shadow',
  'scrim',
  'backdrop',
] as const;

function luminance(hex: string) {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('theme tokens', () => {
  it('uses the reference palette colors', () => {
    expect(Palette).toEqual({
      blue: '#4357AD',
      burgundy: '#A54657',
      offWhite: '#E4DFDA',
      black: '#0A0903',
    });
  });

  it.each([
    ['light', paperLightTheme, false],
    ['dark', paperDarkTheme, true],
  ] as const)('defines every MD3 color role in %s mode', (_name, theme, dark) => {
    expect(theme.dark).toBe(dark);
    for (const role of REQUIRED) {
      expect(typeof theme.colors[role]).toBe('string');
    }
    for (const level of ['level0', 'level1', 'level2', 'level3', 'level4', 'level5'] as const) {
      expect(typeof theme.colors.elevation[level]).toBe('string');
    }
  });

  it.each([
    ['light', paperLightTheme],
    ['dark', paperDarkTheme],
  ] as const)('keeps text and UI contrast readable in %s mode', (_name, theme) => {
    const c = theme.colors;
    expect(contrast(c.onSurface, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onSurface, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onSurfaceVariant, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onSurfaceVariant, c.surfaceVariant)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onSecondary, c.secondary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onError, c.error)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.primary, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.error, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onPrimaryContainer, c.primaryContainer)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onSecondaryContainer, c.secondaryContainer)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.onErrorContainer, c.errorContainer)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.outline, c.surface)).toBeGreaterThanOrEqual(3);
  });

  it('maps navigation colors onto the Paper themes', () => {
    expect(navigationLightTheme.colors.background).toBe(paperLightTheme.colors.background);
    expect(navigationLightTheme.colors.card).toBe(paperLightTheme.colors.surface);
    expect(navigationLightTheme.colors.text).toBe(paperLightTheme.colors.onSurface);
    expect(navigationDarkTheme.colors.background).toBe(paperDarkTheme.colors.background);
    expect(navigationDarkTheme.colors.card).toBe(paperDarkTheme.colors.surface);
    expect(navigationDarkTheme.colors.text).toBe(paperDarkTheme.colors.onSurface);
  });
});
