import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { CarUnavailableError } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { DateField } from '@/components/date-field';
import { DetailRow } from '@/components/detail-row';
import { EmptyState } from '@/components/empty-state';
import { FormField } from '@/components/form-field';
import { InlineNotice } from '@/components/inline-notice';
import { LoadingState } from '@/components/loading-state';
import { PriceSummary } from '@/components/price-summary';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { StatusPill } from '@/components/status-pill';
import { Spacing } from '@/constants/theme';
import { isDateBlockedForCar } from '@/domain/availability';
import { calculatePrice } from '@/domain/pricing';
import { useBooking, useBookings, useCancelBooking, useUpdateBooking } from '@/hooks/use-bookings';
import { useCar, useInsurance, useLocationName } from '@/hooks/use-cars';
import { useIsOnline } from '@/offline/connectivity';
import { requestSync } from '@/offline/syncManager';
import { toDateString } from '@/utils/date';
import { bookingDatesSchema, type BookingDatesValues } from '@/validation/booking';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { data: booking, isLoading } = useBooking(id);
  const { data: car } = useCar(booking?.carId);
  const { data: insuranceOptions = [] } = useInsurance();
  const { data: bookings = [] } = useBookings();
  const locationName = useLocationName();
  const isOnline = useIsOnline();
  const updateBooking = useUpdateBooking();
  const cancelBooking = useCancelBooking();
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingDatesValues>({
    resolver: zodResolver(bookingDatesSchema),
    defaultValues: { startDate: '', endDate: '' },
  });

  useEffect(() => {
    if (booking) {
      reset({ startDate: booking.startDate.slice(0, 10), endDate: booking.endDate.slice(0, 10) });
    }
  }, [booking, reset]);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (!booking) {
    return (
      <Screen>
        <EmptyState title="Booking not found." description="It may have been cancelled or removed." />
      </Screen>
    );
  }

  const onSaveDates = async (dates: BookingDatesValues) => {
    if (!car) return;
    setSaveError(null);
    // New dates mean a new price; recalculated with the same rules as booking.
    const price = calculatePrice({
      car,
      insurance: insuranceOptions.find((option) => option.id === booking.insuranceId),
      startDate: dates.startDate,
      endDate: dates.endDate,
      pickupLocationId: booking.pickupLocationId,
      dropoffLocationId: booking.dropoffLocationId,
    });
    try {
      await updateBooking.mutateAsync({ id: booking.id, patch: { ...dates, price } });
      setEditing(false);
    } catch (error) {
      setSaveError(
        error instanceof CarUnavailableError
          ? 'The car is already booked for some of those dates.'
          : "Couldn't save the new dates. Please try again.",
      );
    }
  };

  const onCancel = () => {
    setConfirmingCancel(true);
  };

  const confirmCancel = async () => {
    setConfirmingCancel(false);
    await cancelBooking.mutateAsync(booking.id);
    router.back();
  };

  const syncSuffix =
    booking.syncState === 'pending' ? ' · waiting to sync' : booking.syncState === 'failed' ? ' · sync failed' : '';
  const canEdit = booking.status !== 'cancelled';

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        {car && (
          <Text variant="headlineSmall" style={styles.title}>
            {car.brand} {car.model}
          </Text>
        )}
        <StatusPill label={booking.status} tone={booking.status === 'cancelled' ? 'neutral' : 'primary'} />
      </View>

      <Section
        title="Trip"
        card
        action={
          canEdit ? (
            editing ? (
              <Button
                mode="contained"
                compact
                onPress={handleSubmit(onSaveDates)}
                accessibilityRole="button"
                accessibilityLabel="Save dates"
              >
                Save dates
              </Button>
            ) : (
              <Button
                mode="text"
                compact
                onPress={() => setEditing(true)}
                accessibilityRole="button"
                accessibilityLabel="Modify dates"
              >
                Modify dates
              </Button>
            )
          ) : undefined
        }
      >
        <DetailRow label="Status">
          <View style={styles.statusRow}>
            <Text variant="bodyLarge">
              {booking.status}
              {syncSuffix}
            </Text>
            {booking.syncState === 'failed' && isOnline && (
              <Button
                mode="text"
                compact
                onPress={() => requestSync()}
                accessibilityRole="button"
                accessibilityLabel="Retry sync"
              >
                Retry
              </Button>
            )}
          </View>
        </DetailRow>

        <DetailRow label="Route">
          <Text variant="bodyLarge">
            {locationName(booking.pickupLocationId)} → {locationName(booking.dropoffLocationId)}
          </Text>
        </DetailRow>

        <DetailRow label="Dates">
          {!editing ? (
            <Text variant="bodyLarge">
              {booking.startDate.slice(0, 10)} – {booking.endDate.slice(0, 10)}
            </Text>
          ) : (
            <View style={styles.editFields}>
              <FormField label="Pick-up date">
                <Controller
                  control={control}
                  name="startDate"
                  render={({ field }) => (
                    <DateField
                      value={field.value}
                      onChange={field.onChange}
                      accessibilityLabel="Pick-up date"
                      disabledDate={(date) =>
                        isDateBlockedForCar(bookings, booking.carId, toDateString(date), booking.id)
                      }
                    />
                  )}
                />
              </FormField>
              <FormField label="Return date">
                <Controller
                  control={control}
                  name="endDate"
                  render={({ field }) => (
                    <DateField
                      value={field.value}
                      onChange={field.onChange}
                      accessibilityLabel="Return date"
                      disabledDate={(date) =>
                        isDateBlockedForCar(bookings, booking.carId, toDateString(date), booking.id)
                      }
                    />
                  )}
                />
              </FormField>
            </View>
          )}
          {(errors.startDate || errors.endDate) && (
            <Text variant="bodySmall" style={{ color: theme.colors.error }}>
              {errors.startDate?.message || errors.endDate?.message}
            </Text>
          )}
          {saveError ? <InlineNotice tone="error" message={saveError} /> : null}
        </DetailRow>
      </Section>

      <PriceSummary price={booking.price} />

      {canEdit && (
        <Button
          mode="outlined"
          textColor={theme.colors.error}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel booking"
          contentStyle={styles.buttonContent}
        >
          Cancel booking
        </Button>
      )}

      <ConfirmDialog
        visible={confirmingCancel}
        title="Cancel booking"
        message="Are you sure you want to cancel this booking?"
        cancelLabel="Keep booking"
        confirmLabel="Cancel booking"
        destructive
        onDismiss={() => setConfirmingCancel(false)}
        onConfirm={confirmCancel}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
    paddingVertical: Spacing.three,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  title: {
    flexShrink: 1,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  editFields: {
    gap: Spacing.three,
    marginTop: Spacing.one,
  },
  buttonContent: {
    paddingVertical: Spacing.one,
  },
});
