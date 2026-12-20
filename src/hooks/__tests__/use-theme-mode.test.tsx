import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { ThemeModeProvider, useThemeMode } from '@/hooks/use-theme-mode';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  return <ThemeModeProvider>{children}</ThemeModeProvider>;
}

describe('useThemeMode', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.mocked(useColorScheme).mockReturnValue('light');
  });

  it('uses the system theme initially and toggles to the opposite with one change', async () => {
    const { result } = await renderHook(() => useThemeMode(), { wrapper });

    expect(result.current.themeMode).toBe('light');
    expect(result.current.resolvedColorScheme).toBe('light');

    await act(async () => {
      await result.current.setThemeMode('dark');
    });

    expect(result.current.themeMode).toBe('dark');
    expect(result.current.resolvedColorScheme).toBe('dark');
    await waitFor(async () => expect(await AsyncStorage.getItem('theme-mode:v1')).toBe('dark'));
  });

  it('restores a saved theme after a restart', async () => {
    await AsyncStorage.setItem('theme-mode:v1', 'light');
    const { result } = await renderHook(() => useThemeMode(), { wrapper });

    await waitFor(() => expect(result.current.themeMode).toBe('light'));
    expect(result.current.resolvedColorScheme).toBe('light');
  });

  it('treats a legacy system preference as no manual choice', async () => {
    jest.mocked(useColorScheme).mockReturnValue('dark');
    await AsyncStorage.setItem('theme-mode:v1', 'system');
    const { result } = await renderHook(() => useThemeMode(), { wrapper });

    await waitFor(() => expect(result.current.themeMode).toBe('dark'));

    await act(async () => {
      await result.current.setThemeMode('light');
    });

    expect(result.current.themeMode).toBe('light');
    expect(await AsyncStorage.getItem('theme-mode:v1')).toBe('light');
  });

  it('throws when used outside the provider', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useThemeMode())).rejects.toThrow(
      'useThemeMode must be used inside ThemeModeProvider',
    );
    error.mockRestore();
  });
});
