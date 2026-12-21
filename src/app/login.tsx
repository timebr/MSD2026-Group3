import { zodResolver } from '@hookform/resolvers/zod';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme, type TextInputProps } from 'react-native-paper';
import { z } from 'zod';

import { EmailTakenError, InvalidCredentialsError } from '@/api/types';
import { TextField } from '@/components/form-field';
import { InlineNotice } from '@/components/inline-notice';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { authSuccessAction } from '@/utils/auth-navigation';
import { logInSchema, signUpSchema, type SignUpValues } from '@/validation/auth';

type Mode = 'login' | 'signup';

/**
 * S3 Login / Sign up. Opened from the welcome screen, from checkout ("Tap Pay +
 * not logged in") and from My bookings; afterwards it returns to where the
 * user came from.
 */
export default function LoginScreen() {
  const params = useLocalSearchParams<{ mode?: Mode; from?: string }>();
  const [mode, setMode] = useState<Mode>(params.mode === 'signup' ? 'signup' : 'login');

  // Remount the form when switching modes so each gets its own validation.
  return <AuthForm key={mode} mode={mode} onSwitchMode={setMode} from={params.from} />;
}

function AuthForm({ mode, onSwitchMode, from }: { mode: Mode; onSwitchMode: (mode: Mode) => void; from?: string }) {
  const { logIn, signUp } = useAuth();
  const theme = useTheme();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSignUp = mode === 'signup';

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    // Both modes share one form; logging in just leaves the name empty.
    resolver: zodResolver(isSignUp ? signUpSchema : logInSchema.extend({ name: z.string() })),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (values: SignUpValues) => {
    setSubmitError(null);
    try {
      if (isSignUp) {
        await signUp(values);
      } else {
        await logIn(values);
      }
      const action = authSuccessAction(from);
      if (action.type === 'replace') {
        router.replace(action.href);
      } else {
        router.back();
      }
    } catch (error) {
      setSubmitError(
        error instanceof EmailTakenError || error instanceof InvalidCredentialsError
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    }
  };

  const field = (name: keyof SignUpValues, label: string, props: Partial<Omit<TextInputProps, 'error'>> = {}) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => (
        <TextField
          label={label}
          value={value}
          onChangeText={onChange}
          error={errors[name]?.message}
          accessibilityLabel={label}
          {...props}
        />
      )}
    />
  );

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: isSignUp ? 'Create account' : 'Log in' }} />

      <View style={styles.heading}>
        <Text variant="headlineMedium" style={styles.title}>
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </Text>
        <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          {isSignUp
            ? 'One account for booking and managing your trips.'
            : 'Log in to book a car and manage your trips.'}
        </Text>
      </View>

      <View style={styles.fields}>
        {isSignUp && field('name', 'Name', { autoComplete: 'name' })}
        {field('email', 'Email', { autoCapitalize: 'none', autoComplete: 'email', keyboardType: 'email-address' })}
        {field('password', 'Password', {
          secureTextEntry: true,
          autoComplete: isSignUp ? 'new-password' : 'current-password',
        })}

        {submitError ? <InlineNotice tone="error" message={submitError} /> : null}
      </View>

      <View style={styles.actions}>
        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          disabled={isSubmitting}
          accessibilityRole="button"
          accessibilityLabel={isSignUp ? 'Create account' : 'Log in'}
          contentStyle={styles.buttonContent}
        >
          {isSignUp ? 'Create account' : 'Log in'}
        </Button>

        <Button
          mode="text"
          onPress={() => onSwitchMode(isSignUp ? 'login' : 'signup')}
          accessibilityRole="button"
          accessibilityLabel={isSignUp ? 'I already have an account' : 'Create a new account'}
        >
          {isSignUp ? 'Already have an account? Log in' : 'New here? Create an account'}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
    paddingVertical: Spacing.three,
  },
  heading: {
    gap: Spacing.one,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    maxWidth: 420,
  },
  fields: {
    gap: Spacing.three,
  },
  actions: {
    gap: Spacing.two,
  },
  buttonContent: {
    paddingVertical: Spacing.one,
  },
});
