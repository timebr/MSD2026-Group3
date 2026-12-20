import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { BottomBar } from '@/components/bottom-bar';
import { ChipGroup } from '@/components/chip-group';
import { DateField } from '@/components/date-field';
import { EmptyState } from '@/components/empty-state';
import { FormField } from '@/components/form-field';
import { InlineNotice } from '@/components/inline-notice';
import { LoadingState } from '@/components/loading-state';
import { PriceSummary } from '@/components/price-summary';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Spacing } from '@/constants/theme';
import { isDateBlockedForCar } from '@/domain/availability';
import { calculatePrice, formatMoney } from '@/domain/pricing';
import { checkAvailability, useBookings } from '@/hooks/use-bookings';
import { useCar, useInsurance, useLocations } from '@/hooks/use-cars';
import { toDateString } from '@/utils/date';
import type { Booking, BookingDraft } from '@/models/booking';
import type { Car } from '@/models/car';
import type { Insurance } from '@/models/insurance';
import type { Location } from '@/models/location';
import { resolveBookingLocations } from '@/domain/locations';
import { bookingFormSchema, type BookingFormValues } from '@/validation/booking';

export default function BookingFormScreen() {
  const { carId, pickupLocationId, dropoffLocationId } = useLocalSearchParams<{
    carId: string;
    pickupLocationId?: string;
    dropoffLocationId?: string;
  }>();
  const { data: car, isLoading } = useCar(carId);
  const { data: locations } = useLocations();
  const { data: insuranceOptions } = useInsurance();
  const { data: bookings = [] } = useBookings();

  if (isLoading || !locations || !insuranceOptions) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (!car) {
    return (
      <Screen>
        <EmptyState title="Car not found." description="It may have been removed from the fleet." />
      </Screen>
    );
  }

  return (
    <BookingForm
      car={car}
      locations={locations}
      insuranceOptions={insuranceOptions}
      initialPickupLocationId={pickupLocationId}
      initialDropoffLocationId={dropoffLocationId}
      bookings={bookings}
    />
  );
}

function BookingForm({
  car,
  locations,
  insuranceOptions,
  initialPickupLocationId,
  initialDropoffLocationId,
  bookings,
}: {
  car: Car;
  locations: Location[];
  insuranceOptions: Insurance[];
  initialPickupLocationId?: string;
  initialDropoffLocationId?: string;
  bookings: Booking[];
}) {
  const theme = useTheme();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPickupOptions, setShowPickupOptions] = useState(false);
  const [showDropoffOptions, setShowDropoffOptions] = useState(false);
  const { pickupLocationId: defaultPickupLocationId, dropoffLocationId: defaultDropoffLocationId } =
    resolveBookingLocations(car, {
      pickupLocationId: initialPickupLocationId,
      dropoffLocationId: initialDropoffLocationId,
    });
  const pickupOptions = car.pickupLocationIds.map((id) => ({
    value: id,
    label: locations.find((location) => location.id === id)?.name ?? id,
  }));
  const dropoffOptions = car.dropoffLocationIds.map((id) => ({
    value: id,
    label: locations.find((location) => location.id === id)?.name ?? id,
  }));

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      pickupLocationId: defaultPickupLocationId,
      dropoffLocationId: defaultDropoffLocationId,
      startDate: '',
      endDate: '',
      insuranceId: insuranceOptions[0]?.id,
    },
  });

  const values = useWatch({ control });
  const preview = bookingFormSchema.safeParse(values);
  const priceFor = (form: BookingFormValues) =>
    calculatePrice({
      car,
      insurance: insuranceOptions.find((option) => option.id === form.insuranceId),
      startDate: form.startDate,
      endDate: form.endDate,
      pickupLocationId: form.pickupLocationId,
      dropoffLocationId: form.dropoffLocationId,
    });

  const onSubmit = async (form: BookingFormValues) => {
    setSubmitError(null);
    if (!(await checkAvailability(car.id, form.startDate, form.endDate))) {
      setSubmitError('This car is already booked for some of those dates. Try other dates.');
      return;
    }
    const draft: BookingDraft = { carId: car.id, ...form, price: priceFor(form) };
    router.push({ pathname: '/checkout', params: { draft: JSON.stringify(draft) } });
  };

  const isDateBlocked = (date: Date) => isDateBlockedForCar(bookings, car.id, toDateString(date));

  const dateInput = (name: 'startDate' | 'endDate', label: string) => (
    <FormField label={label} error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <DateField
            value={field.value}
            onChange={field.onChange}
            accessibilityLabel={label}
            disabledDate={isDateBlocked}
          />
        )}
      />
    </FormField>
  );

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <BottomBar>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Continue to checkout"
            style={styles.fill}
            contentStyle={styles.buttonContent}
          >
            Continue to checkout
          </Button>
        </BottomBar>
      }
    >
      <View style={styles.body}>
        <View style={styles.heading}>
          <Text variant="headlineSmall" style={styles.title}>
            {car.brand} {car.model}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Choose where and when to pick the car up.
          </Text>
        </View>

        <Section title="Locations">
          <FormField label="Pick-up location" error={errors.pickupLocationId?.message}>
            <Controller
              control={control}
              name="pickupLocationId"
              render={({ field }) => (
                <View style={styles.locationChoice}>
                  <Text variant="bodyLarge">
                    {pickupOptions.find((option) => option.value === field.value)?.label ?? field.value}
                  </Text>
                  {pickupOptions.length > 1 && (
                    <Button
                      mode="text"
                      compact
                      onPress={() => setShowPickupOptions((current) => !current)}
                      accessibilityRole="button"
                      accessibilityLabel="Change pick-up location"
                    >
                      {showPickupOptions ? 'Hide pick-up locations' : 'Change pick-up location'}
                    </Button>
                  )}
                  {showPickupOptions && (
                    <ChipGroup
                      options={pickupOptions}
                      value={field.value}
                      onChange={(value) => {
                        if (!value) return;
                        field.onChange(value);
                        setShowPickupOptions(false);
                      }}
                      accessibilityLabel="Available pick-up locations"
                    />
                  )}
                </View>
              )}
            />
          </FormField>

          <FormField label="Drop-off location" error={errors.dropoffLocationId?.message}>
            <Controller
              control={control}
              name="dropoffLocationId"
              render={({ field }) => (
                <View style={styles.locationChoice}>
                  <Text variant="bodyLarge">
                    {dropoffOptions.find((option) => option.value === field.value)?.label ?? field.value}
                  </Text>
                  {dropoffOptions.length > 1 && (
                    <Button
                      mode="text"
                      compact
                      onPress={() => setShowDropoffOptions((current) => !current)}
                      accessibilityRole="button"
                      accessibilityLabel="Change drop-off location"
                    >
                      {showDropoffOptions ? 'Hide drop-off locations' : 'Change drop-off location'}
                    </Button>
                  )}
                  {showDropoffOptions && (
                    <ChipGroup
                      options={dropoffOptions}
                      value={field.value}
                      onChange={(value) => {
                        if (!value) return;
                        field.onChange(value);
                        setShowDropoffOptions(false);
                      }}
                      accessibilityLabel="Available drop-off locations"
                    />
                  )}
                </View>
              )}
            />
          </FormField>
        </Section>

        <Section title="Dates" description="The price updates as you change the dates.">
          {dateInput('startDate', 'Pick-up date')}
          {dateInput('endDate', 'Return date')}
        </Section>

        <Section title="Insurance">
          <Controller
            control={control}
            name="insuranceId"
            render={({ field }) => (
              <ChipGroup
                options={insuranceOptions.map((option) => ({
                  value: option.id,
                  label: `${option.name}${option.pricePerDay > 0 ? ` (+${formatMoney(option.pricePerDay)}/day)` : ''}`,
                }))}
                value={field.value}
                onChange={field.onChange}
                accessibilityLabel="Insurance"
              />
            )}
          />
        </Section>

        {preview.success && <PriceSummary price={priceFor(preview.data)} />}

        {submitError ? <InlineNotice tone="error" message={submitError} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  body: {
    gap: Spacing.four,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
  },
  heading: {
    gap: Spacing.one,
  },
  title: {
    fontWeight: '700',
  },
  locationChoice: {
    gap: Spacing.one,
    alignItems: 'flex-start',
  },
  buttonContent: {
    paddingVertical: Spacing.one,
  },
});
