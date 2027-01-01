import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { dailyPriceRange, formatDailyRange } from '@/domain/pricing';
import type { Car } from '@/models/car';
import type { Insurance } from '@/models/insurance';

export function CarCard({
  car,
  insuranceOptions,
  pickupLocationId,
  dropoffLocationId,
}: {
  car: Car;
  insuranceOptions: Insurance[];
  pickupLocationId?: string;
  dropoffLocationId?: string;
}) {
  const theme = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const isLargeText = fontScale >= 1.3;
  const imageHeight = Math.min(Math.round(width / 2.1), 220);

  return (
    <Link href={{ pathname: '/car/[id]', params: { id: car.id, pickupLocationId, dropoffLocationId } }} asChild>
      <Pressable accessibilityRole="button" accessibilityLabel={`View details for ${car.brand} ${car.model}`}>
        <Card mode="elevated" style={styles.card}>
          <Image source={{ uri: car.imageUrl }} style={[styles.image, { height: imageHeight }]} contentFit="cover" />
          <Card.Content style={styles.info}>
            <View style={[styles.titleRow, isLargeText && styles.titleRowLarge]}>
              <Text variant="titleMedium" style={[styles.title, isLargeText && styles.titleLarge]}>
                {car.brand} {car.model}
              </Text>
              <Text
                variant="titleMedium"
                style={[styles.price, isLargeText && styles.priceLarge, { color: theme.colors.primary }]}
              >
                {formatDailyRange(dailyPriceRange(car, insuranceOptions))}
              </Text>
            </View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {car.type} · {car.fuelType} · {car.transmission} · {car.seats} seats
            </Text>
          </Card.Content>
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
  },
  image: {
    width: '100%',
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
  },
  info: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    gap: Spacing.half,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  titleRowLarge: {
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    gap: Spacing.one,
  },
  title: {
    flex: 1,
    fontWeight: '700',
  },
  titleLarge: {
    flexGrow: 0,
    flexBasis: 'auto',
    alignSelf: 'stretch',
  },
  price: {
    flexShrink: 0,
    fontWeight: '700',
    textAlign: 'right',
  },
  priceLarge: {
    flexShrink: 1,
    maxWidth: '100%',
    textAlign: 'left',
  },
});
