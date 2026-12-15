import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { BottomBar } from '@/components/bottom-bar';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { StatusPill } from '@/components/status-pill';
import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { dailyPriceRange, formatDailyRange, formatMoney } from '@/domain/pricing';
import { useCar, useInsurance, useLocationName } from '@/hooks/use-cars';

export default function CarDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: car, isLoading } = useCar(id);
  const { data: insuranceOptions = [] } = useInsurance();
  const locationName = useLocationName();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const imageHeight = Math.min(Math.round(width * 0.6), 320);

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
          <Link href={{ pathname: '/booking/[carId]', params: { carId: car.id } }} asChild>
            <Button mode="contained" accessibilityRole="button" accessibilityLabel="Book this car">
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
          <Text variant="bodyLarge">{locationName(car.locationId)}</Text>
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
