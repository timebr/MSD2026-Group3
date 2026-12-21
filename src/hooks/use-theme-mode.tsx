import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark';

const THEME_MODE_KEY = 'theme-mode:v1';

interface ThemeModeState {
  themeMode: ThemeMode;
  resolvedColorScheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeModeContext = createContext<ThemeModeState | null>(null);

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_MODE_KEY)
      .then((saved) => {
        if (active && isThemeMode(saved)) {
          setMode(saved);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setMode(mode);
    await AsyncStorage.setItem(THEME_MODE_KEY, mode);
  }, []);

  const resolvedColorScheme = themeMode ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const value = useMemo(
    () => ({ themeMode: resolvedColorScheme, resolvedColorScheme, setThemeMode }),
    [resolvedColorScheme, setThemeMode],
  );

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

export function useThemeMode(): ThemeModeState {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode must be used inside ThemeModeProvider');
  }
  return context;
}
