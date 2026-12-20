import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { CarUnavailableError } from '@/api/types';
import { EmptyState } from '@/components/empty-state';
import { TextField } from '@/components/form-field';
import { InlineNotice } from '@/components/inline-notice';
import { PriceSummary } from '@/components/price-summary';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useCreateBooking } from '@/hooks/use-bookings';
import type { BookingDraft } from '@/models/booking';
import { paymentFormSchema, type PaymentFormValues } from '@/validation/payment';

export default function CheckoutScreen() {
  const theme = useTheme();
  const { draft } = useLocalSearchParams<{ draft: string }>();
  const { user } = useAuth();
  const createBooking = useCreateBooking();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const bookingDraft = useMemo<BookingDraft | null>(() => {
    try {
      return draft ? (JSON.parse(draft) as BookingDraft) : null;
    } catch {
      return null;
    }
  }, [draft]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      cardholderName: '',
      cardNumber: '',
      expiryMonth: undefined,
      expiryYear: undefined,
      cvv: '',
    },
  });

  if (!bookingDraft) {
    return (
      <Screen>
        <EmptyState
          title="Missing booking details — please start again from the car list."
          description="Open the car list, pick a car and choose your dates."
        />
      </Screen>
    );
  }

  // The card fields are only validated (mock checkout, FR6) and then discarded;
  // the booking stores method, amount and status like the data model's Payment.
  const onSubmit = async () => {
    setSubmitError(null);
    if (!user) {
      // Guests can browse, but a booking needs an account ("Tap Pay + not logged in" → S3).
      router.push({ pathname: '/login', params: { mode: 'login', from: 'checkout' } });
      return;
    }
    try {
      const booking = await createBooking.mutateAsync({
        ...bookingDraft,
        userId: user.id,
        payment: { method: 'card', amount: bookingDraft.price.totalPrice, status: 'paid' },
      });
      // Back to the car overview (S1), closing the car, booking and checkout
      // screens; the list shows a confirmation with a link to the booking.
      router.dismissTo({ pathname: '/', params: { confirmedBookingId: booking.id } });
    } catch (error) {
      setSubmitError(
        error instanceof CarUnavailableError
          ? 'This car is no longer available for those dates. Go back and pick other dates.'
          : "Couldn't complete checkout. Please try again.",
      );
    }
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <Text variant="headlineMedium" style={styles.title}>
          Review and pay
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Check the price, then confirm your booking.
        </Text>
      </View>

      <PriceSummary price={bookingDraft.price} />

      {!user && (
        <InlineNotice message="You're browsing as a guest. You'll be asked to log in or create an account when you pay." />
      )}

      <Section title="Payment" description="Card details are only validated for this demo and are never stored.">
        <Controller
          control={control}
          name="cardholderName"
          render={({ field }) => (
            <TextField
              label="Cardholder name"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.cardholderName?.message}
              accessibilityLabel="Cardholder name"
            />
          )}
        />

        <Controller
          control={control}
          name="cardNumber"
          render={({ field }) => (
            <TextField
              label="Card number"
              value={field.value}
              onChangeText={field.onChange}
              keyboardType="number-pad"
              maxLength={16}
              placeholder="4242424242424242"
              error={errors.cardNumber?.message}
              accessibilityLabel="Card number"
            />
          )}
        />

        <View style={styles.row}>
          <View style={styles.flex1}>
            <Controller
              control={control}
              name="expiryMonth"
              render={({ field }) => (
                <TextField
                  label="Month"
                  value={field.value?.toString() ?? ''}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="MM"
                  error={errors.expiryMonth?.message}
                  accessibilityLabel="Card expiry month"
                />
              )}
            />
          </View>

          <View style={styles.flex1}>
            <Controller
              control={control}
              name="expiryYear"
              render={({ field }) => (
                <TextField
                  label="Year"
                  value={field.value?.toString() ?? ''}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="YYYY"
                  error={errors.expiryYear?.message}
                  accessibilityLabel="Card expiry year"
                />
              )}
            />
          </View>

          <View style={styles.flex1}>
            <Controller
              control={control}
              name="cvv"
              render={({ field }) => (
                <TextField
                  label="CVV"
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry
                  error={errors.cvv?.message}
                  accessibilityLabel="Card CVV"
                />
              )}
            />
          </View>
        </View>
      </Section>

      {submitError ? <InlineNotice tone="error" message={submitError} /> : null}

      <Button
        mode="contained"
        onPress={handleSubmit(onSubmit)}
        loading={createBooking.isPending}
        disabled={createBooking.isPending}
        accessibilityRole="button"
        accessibilityLabel={user ? 'Confirm and pay' : 'Log in to pay'}
        contentStyle={styles.buttonContent}
      >
        {createBooking.isPending ? 'Processing…' : user ? 'Confirm and pay' : 'Log in to pay'}
      </Button>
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
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex1: {
    flex: 1,
  },
  buttonContent: {
    paddingVertical: Spacing.one,
  },
});
