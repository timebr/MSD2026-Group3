import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { BottomBar } from '@/components/bottom-bar';
import { ChipGroup } from '@/components/chip-group';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { StatusPill } from '@/components/status-pill';
import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { resolveBookingLocations } from '@/domain/locations';
import { dailyPriceRange, formatDailyRange, formatMoney } from '@/domain/pricing';
import { useCar, useInsurance, useLocations } from '@/hooks/use-cars';

export default function CarDetailScreen() {
  const {
    id,
    pickupLocationId: initialPickupLocationId,
    dropoffLocationId: initialDropoffLocationId,
  } = useLocalSearchParams<{ id: string; pickupLocationId?: string; dropoffLocationId?: string }>();
  const { data: car, isLoading } = useCar(id);
  const { data: insuranceOptions = [] } = useInsurance();
  const { data: locations = [] } = useLocations();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const imageHeight = Math.min(Math.round(width * 0.6), 320);
  const [showOtherLocations, setShowOtherLocations] = useState(false);
  const [showOtherDropoffLocations, setShowOtherDropoffLocations] = useState(false);
  const [pickupOverride, setPickupOverride] = useState<string | undefined>(undefined);
  const [dropoffOverride, setDropoffOverride] = useState<string | undefined>(undefined);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (!car) {
    return (
      <Screen>
        <EmptyState
          title="Car not found."
          description="It may have been removed from the fleet."
          action={
            <Link href="/" asChild>
              <Button mode="contained" accessibilityRole="button" accessibilityLabel="Browse cars">
                Browse cars
              </Button>
            </Link>
          }
        />
      </Screen>
    );
  }

  const specs = [
    { label: 'Transmission', value: car.transmission },
    { label: 'Fuel', value: car.fuelType },
    { label: 'Seats', value: `${car.seats} seats` },
    { label: 'Fuel policy', value: car.fuelPolicy.replace(/-/g, ' ') },
  ];

  const locationName = (locationId: string | undefined) =>
    locations.find((location) => location.id === locationId)?.name ?? locationId ?? 'Select location';
  const requestedPickupLocationId =
    pickupOverride && car.pickupLocationIds.includes(pickupOverride) ? pickupOverride : initialPickupLocationId;
  const requestedDropoffLocationId =
    dropoffOverride && car.dropoffLocationIds.includes(dropoffOverride) ? dropoffOverride : initialDropoffLocationId;
  const { pickupLocationId, dropoffLocationId } = resolveBookingLocations(car, {
    pickupLocationId: requestedPickupLocationId,
    dropoffLocationId: requestedDropoffLocationId,
  });
  const pickupOptions = car.pickupLocationIds.map((locationId) => ({
    value: locationId,
    label: locationName(locationId),
  }));
  const dropoffOptions = car.dropoffLocationIds.map((locationId) => ({
    value: locationId,
    label: locationName(locationId),
  }));
  const selectedPickupName = locationName(pickupLocationId);
  const selectedDropoffName = locationName(dropoffLocationId);

  return (
    <Screen
      scroll
      padded={false}
      footer={
        <BottomBar>
          <View style={styles.footerPrice}>
            <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              From
            </Text>
            <Text variant="titleMedium" style={[styles.bold, { color: theme.colors.primary }]}>
              {formatDailyRange(dailyPriceRange(car, insuranceOptions))}
            </Text>
          </View>
          <Link
            href={{
              pathname: '/booking/[carId]',
              params: { carId: car.id, pickupLocationId, dropoffLocationId },
            }}
            asChild
          >
            <Button
              mode="contained"
              contentStyle={{ minHeight: 48 }}
              accessibilityRole="button"
              accessibilityLabel="Book this car"
            >
              Book this car
            </Button>
          </Link>
        </BottomBar>
      }
    >
      <Image source={{ uri: car.imageUrl }} style={[styles.image, { height: imageHeight }]} contentFit="cover" />

      <View style={styles.body}>
        <View style={styles.heading}>
          <Text variant="headlineSmall" style={styles.title}>
            {car.brand} {car.model}
          </Text>
          <StatusPill label={car.type} tone="accent" />
        </View>

        <Text variant="bodyLarge">{car.description}</Text>

        <View style={styles.specs}>
          {specs.map((spec) => (
            <View key={spec.label} style={[styles.spec, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {spec.label}
              </Text>
              <Text variant="titleSmall" style={styles.specValue}>
                {spec.value}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.location, { borderColor: theme.colors.outlineVariant }]}>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Pick up at
          </Text>
          <Text variant="bodyLarge">{selectedPickupName}</Text>
          {pickupOptions.length > 1 && (
            <Button
              mode="text"
              compact
              onPress={() => setShowOtherLocations((current) => !current)}
              accessibilityRole="button"
              accessibilityLabel="Or other pick-up locations"
            >
              {showOtherLocations ? 'Hide pick-up locations' : 'Or other pick-up locations'}
            </Button>
          )}
          {showOtherLocations && (
            <ChipGroup
              options={pickupOptions}
              value={pickupLocationId}
              onChange={(value) => {
                if (!value) return;
                setPickupOverride(value);
                setDropoffOverride((current) =>
                  current && car.dropoffLocationIds.includes(current) ? current : undefined,
                );
              }}
              accessibilityLabel="Available pick-up locations"
            />
          )}
        </View>

        <View style={[styles.location, { borderColor: theme.colors.outlineVariant }]}>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Drop off to
          </Text>
          <Text variant="bodyLarge">{selectedDropoffName}</Text>
          {dropoffOptions.length > 1 && (
            <Button
              mode="text"
              compact
              onPress={() => setShowOtherDropoffLocations((current) => !current)}
              accessibilityRole="button"
              accessibilityLabel="Or other drop-off locations"
            >
              {showOtherDropoffLocations ? 'Hide drop-off locations' : 'Or other drop-off locations'}
            </Button>
          )}
          {showOtherDropoffLocations && (
            <ChipGroup
              options={dropoffOptions}
              value={dropoffLocationId}
              onChange={(value) => {
                if (!value) return;
                setDropoffOverride(value);
              }}
              accessibilityLabel="Available drop-off locations"
            />
          )}
        </View>

        <Section
          title="Insurance"
          description="Prices are per day. A one-way fee applies if you return the car to a different location."
          card
        >
          {insuranceOptions.map((option) => (
            <View key={option.id} style={styles.insuranceRow}>
              <View style={styles.insuranceText}>
                <Text variant="titleSmall" style={styles.bold}>
                  {option.name}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {option.coverage} · {formatMoney(option.deductible)} deductible
                </Text>
              </View>
              <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
                {option.pricePerDay > 0 ? `+${formatMoney(option.pricePerDay)}/day` : 'Included'}
              </Text>
            </View>
          ))}
        </Section>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
  },
  body: {
    gap: Spacing.four,
    padding: Spacing.three,
    paddingBottom: Spacing.five,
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
  specs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  spec: {
    flexBasis: '45%',
    flexGrow: 1,
    gap: Spacing.half,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
  },
  specValue: {
    textTransform: 'capitalize',
  },
  location: {
    gap: Spacing.half,
    paddingLeft: Spacing.three,
    borderLeftWidth: 2,
  },
  insuranceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  insuranceText: {
    flex: 1,
    gap: Spacing.half,
  },
  bold: {
    fontWeight: '700',
  },
  footerPrice: {
    flexShrink: 1,
  },
});
