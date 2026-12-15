import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text, useTheme } from 'react-native-paper';

import { Screen } from '@/components/screen';
import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';



/** S3 entry point on launch: create an account, log in, or browse as a guest. */
export default function WelcomeScreen() {
  const { continueAsGuest } = useAuth();
  const theme = useTheme();

  return (
    <Screen scroll edges={['top', 'bottom']} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: theme.colors.primaryContainer }]}>
        <Text variant="labelLarge" style={[styles.brand, { color: theme.colors.onPrimaryContainer }]}>
          CARSLY
        </Text>
        <Text variant="displaySmall" style={[styles.title, { color: theme.colors.onPrimaryContainer }]}>
          Rent a car
        </Text>
        <Text variant="bodyLarge" style={{ color: theme.colors.onPrimaryContainer }}>
          Browse cars as a guest, or log in to book.
        </Text>
      </View>

 

      <View style={styles.actions}>
        <Button
          mode="contained"
          onPress={() => router.push({ pathname: '/login', params: { mode: 'signup', from: 'welcome' } })}
          accessibilityRole="button"
          accessibilityLabel="Create account"
          contentStyle={styles.buttonContent}
        >
          Create account
        </Button>

        <Button
          mode="outlined"
          onPress={() => router.push({ pathname: '/login', params: { mode: 'login', from: 'welcome' } })}
          accessibilityRole="button"
          accessibilityLabel="Log in"
          contentStyle={styles.buttonContent}
        >
          Log in
        </Button>

        <Button
          mode="text"
          // No navigation here: the guarded stack in _layout.tsx switches to
          // the car list as soon as the guest choice is stored.
          onPress={continueAsGuest}
          accessibilityRole="button"
          accessibilityLabel="Continue as guest"
          contentStyle={styles.buttonContent}
        >
          Continue as guest
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: Spacing.four,
    paddingVertical: Spacing.five,
  },
  hero: {
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
  },
  brand: {
    fontWeight: '700',
    letterSpacing: 3,
  },
  title: {
    fontWeight: '700',
  },
  points: {
    gap: Spacing.two,
  },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: {
    flex: 1,
  },
  actions: {
    gap: Spacing.two,
  },
  buttonContent: {
    paddingVertical: Spacing.one,
  },
});
