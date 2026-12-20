import { IconButton } from 'react-native-paper';

import { useThemeMode, type ThemeMode } from '@/hooks/use-theme-mode';

const NEXT_MODE: Record<ThemeMode, ThemeMode> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

const ICON: Record<ThemeMode, string> = {
  system: 'brightness-auto',
  light: 'weather-sunny',
  dark: 'weather-night',
};

export function ThemeToggle() {
  const { themeMode, setThemeMode } = useThemeMode();

  return (
    <IconButton
      icon={ICON[themeMode]}
      size={20}
      onPress={() => void setThemeMode(NEXT_MODE[themeMode])}
      accessibilityRole="button"
      accessibilityLabel={`Theme: ${themeMode}. Change theme`}
    />
  );
}
