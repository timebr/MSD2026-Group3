import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
// Since SDK 56, expo-router owns these re-exports of the React Navigation
// theming primitives; importing from @react-navigation/native is an error.
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { type ComponentProps, type ReactNode, useEffect, useState } from 'react';
import { Text } from 'react-native';
import { PaperProvider, useTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { persistOptions, queryClient } from '@/api/queryClient';
import { navigationDarkTheme, navigationLightTheme, paperDarkTheme, paperLightTheme } from '@/constants/theme';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { useCars, useInsurance, useLocations } from '@/hooks/use-cars';
import { ThemeModeProvider, useThemeMode } from '@/hooks/use-theme-mode';
import { useAutoSync } from '@/offline/syncManager';

SplashScreen.preventAutoHideAsync();

const ICON_GLYPHS: Record<string, string> = {
  check: '✓',
  'sort-ascending': '↑',
  'sort-descending': '↓',
  'chevron-left': '‹',
  'chevron-right': '›',
  calendar: '📅',
  magnify: '🔍',
  close: '✕',
  'close-circle': '✕',
  'brightness-auto': '◐',
  'weather-sunny': '☀',
  'weather-night': '☾',
};

const paperSettings: ComponentProps<typeof PaperProvider>['settings'] = {
  icon: ({ name, color, size, testID }) => (
    <Text
      selectable={false}
      accessible={false}
      importantForAccessibility="no"
      aria-hidden={true}
      testID={testID}
      style={{ color, fontSize: size * 0.8, lineHeight: size, textAlign: 'center' }}
    >
      {ICON_GLYPHS[String(name)] ?? '•'}
    </Text>
  ),
};

const BOOT_FILTERS = { locationId: undefined, dropoffLocationId: undefined, type: undefined };
const MIN_LOADING_MS = process.env.NODE_ENV === 'test' ? 0 : 600;

function AppShell() {
  // Kicks off a sync pass on launch and whenever connectivity returns (NFR2).
  useAutoSync();
  const theme = useTheme();
  const { ready, user, isGuest } = useAuth();
  const cars = useCars(BOOT_FILTERS, 'price-asc');
  const locations = useLocations();
  const insurance = useInsurance();
  const [minElapsed, setMinElapsed] = useState(process.env.NODE_ENV === 'test');
  const hasEntered = user !== null || isGuest;

  useEffect(() => {
    if (minElapsed) {
      return;
    }
    const timer = setTimeout(() => setMinElapsed(true), MIN_LOADING_MS);
    return () => clearTimeout(timer);
  }, [minElapsed]);

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  const dataReady = !cars.isLoading && !locations.isLoading && !insurance.isLoading;
  const bootReady = ready && dataReady && minElapsed;

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTitleStyle: { color: theme.colors.onSurface, fontWeight: '600' },
        contentStyle: { backgroundColor: theme.colors.background },
        headerRight: () => <ThemeToggle />,
      }}
    >
      {/*
        The welcome screen (S3) and the rest of the app are guarded by who is
        using the app, so choosing "Continue as guest" or logging in only has to
        update useAuth() and the router moves to the right screen by itself.
      */}
      <Stack.Protected guard={!bootReady}>
        <Stack.Screen name="loading" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={bootReady && !hasEntered}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={bootReady && hasEntered}>
        <Stack.Screen name="index" options={{ title: 'Available cars' }} />
        <Stack.Screen name="car/[id]" options={{ title: 'Car details' }} />
        <Stack.Screen name="booking/[carId]" options={{ title: 'Booking Details' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
        <Stack.Screen name="bookings/index" options={{ title: 'My bookings' }} />
        <Stack.Screen name="bookings/[id]" options={{ title: 'Booking Management' }} />
      </Stack.Protected>
      <Stack.Protected guard={bootReady}>
        <Stack.Screen name="login" options={{ title: 'Account' }} />
      </Stack.Protected>
    </Stack>
  );
}

function ThemedProviders({ children }: { children: ReactNode }) {
  const { resolvedColorScheme } = useThemeMode();
  const isDark = resolvedColorScheme === 'dark';

  return (
    <PaperProvider theme={isDark ? paperDarkTheme : paperLightTheme} settings={paperSettings}>
      <ThemeProvider value={isDark ? navigationDarkTheme : navigationLightTheme}>{children}</ThemeProvider>
    </PaperProvider>
  );
}

export default function RootLayout() {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <SafeAreaProvider>
        <ThemeModeProvider>
          <ThemedProviders>
            <AuthProvider>
              <AppShell />
            </AuthProvider>
          </ThemedProviders>
        </ThemeModeProvider>
      </SafeAreaProvider>
    </PersistQueryClientProvider>
  );
}
