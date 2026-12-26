import { IconButton } from 'react-native-paper';

import { useThemeMode, type ThemeMode } from '@/hooks/use-theme-mode';

const NEXT_MODE: Record<ThemeMode, ThemeMode> = {
  light: 'dark',
  dark: 'light',
};

const ICON: Record<ThemeMode, string> = {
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
