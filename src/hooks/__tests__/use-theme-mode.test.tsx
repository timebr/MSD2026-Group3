import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { ThemeModeProvider, useThemeMode } from '@/hooks/use-theme-mode';

function wrapper({ children }: { children: ReactNode }) {
  return <ThemeModeProvider>{children}</ThemeModeProvider>;
}

describe('useThemeMode', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('defaults to the system theme and persists manual changes', async () => {
    const { result } = await renderHook(() => useThemeMode(), { wrapper });
    await waitFor(() => expect(result.current.themeMode).toBe('system'));

    await act(async () => {
      await result.current.setThemeMode('dark');
    });

    expect(result.current.themeMode).toBe('dark');
    expect(result.current.resolvedColorScheme).toBe('dark');
    expect(await AsyncStorage.getItem('theme-mode:v1')).toBe('dark');
  });

  it('restores a saved theme after a restart', async () => {
    await AsyncStorage.setItem('theme-mode:v1', 'light');
    const { result } = await renderHook(() => useThemeMode(), { wrapper });

    await waitFor(() => expect(result.current.themeMode).toBe('light'));
    expect(result.current.resolvedColorScheme).toBe('light');
  });

  it('throws when used outside the provider', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useThemeMode())).rejects.toThrow(
      'useThemeMode must be used inside ThemeModeProvider',
    );
    error.mockRestore();
  });
});
