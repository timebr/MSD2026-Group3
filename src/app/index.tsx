import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CarCard } from '@/components/car-card';
import { EmptyState } from '@/components/empty-state';
import { InlineNotice } from '@/components/inline-notice';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { SearchFiltersModal } from '@/components/search-filters-modal';
import { SyncStatusBanner } from '@/components/sync-status-banner';
import { ThemeToggle } from '@/components/theme-toggle';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useCars, useInsurance, useLocations } from '@/hooks/use-cars';
import type { CarFilters, CarSort, CarType } from '@/models/car';

export default function CarListScreen() {
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const { user, logOut } = useAuth();
  // Set by checkout after a booking is placed.
  const { confirmedBookingId } = useLocalSearchParams<{ confirmedBookingId?: string }>();
  const { data: locations = [] } = useLocations();
  const { data: insuranceOptions = [] } = useInsurance();
  const [locationId, setLocationId] = useState<string | undefined>(undefined);
  const [dropoffLocationId, setDropoffLocationId] = useState<string | undefined>(undefined);
  const [type, setType] = useState<CarType | undefined>(undefined);
  const [maxPricePerDay, setMaxPricePerDay] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<CarSort | undefined>(undefined);
  const [searchVisible, setSearchVisible] = useState(false);

  const filters = useMemo(
    () => ({ locationId, dropoffLocationId, type, maxPricePerDay }),
    [locationId, dropoffLocationId, type, maxPricePerDay],
  );
  const { data: cars, isLoading, isError, isRefetching, refetch } = useCars(filters, sort);
  const hasFilters = Boolean(locationId || dropoffLocationId || type || maxPricePerDay !== undefined);
  const resultLabel = cars ? `${cars.length} car${cars.length === 1 ? '' : 's'}` : '';

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];
    if (locationId)
      labels.push(`Pick-up: ${locations.find((location) => location.id === locationId)?.name ?? locationId}`);
    if (dropoffLocationId) {
      labels.push(
        `Drop-off: ${locations.find((location) => location.id === dropoffLocationId)?.name ?? dropoffLocationId}`,
      );
    }
    if (type) labels.push(type);
    if (maxPricePerDay !== undefined) labels.push(`up to ${maxPricePerDay}/day`);
    return labels.join(' · ');
  }, [locationId, dropoffLocationId, type, maxPricePerDay, locations]);

  const clearFilters = () => {
    setLocationId(undefined);
    setDropoffLocationId(undefined);
    setType(undefined);
    setMaxPricePerDay(undefined);
  };

  const applyFilters = (next: CarFilters) => {
    setLocationId(next.locationId);
    setDropoffLocationId(next.dropoffLocationId);
    setType(next.type);
    setMaxPricePerDay(next.maxPricePerDay);
  };

  const authAction = user ? (
    <Button mode="text" compact onPress={() => void logOut()} accessibilityRole="button" accessibilityLabel="Log out">
      Logout
    </Button>
  ) : (
    <Button
      mode="text"
      compact
      onPress={() => router.push({ pathname: '/login', params: { mode: 'login', from: 'car-list' } })}
      accessibilityRole="button"
      accessibilityLabel="Login or sign up"
    >
      Login / Sign up
    </Button>
  );
  const bookingsAction = (
    <Link href="/bookings" asChild>
      <Button mode="text" compact accessibilityRole="button" accessibilityLabel="My bookings">
        My bookings
      </Button>
    </Link>
  );

  return (
    <Screen padded={false}>
      <Stack.Screen options={{ headerShown: false, title: 'Available cars' }} />

      <SafeAreaView edges={['top']} style={[styles.customHeader, { backgroundColor: theme.colors.surface }]}>
        {fontScale >= 1.3 ? (
          <View style={styles.headerStacked}>
            <Text
              variant="titleLarge"
              accessibilityRole="header"
              style={[styles.headerTitleLarge, { color: theme.colors.onSurface }]}
            >
              Available cars
            </Text>
            <View style={styles.headerActionsWrap}>
              {authAction}
              <ThemeToggle />
              {bookingsAction}
            </View>
          </View>
        ) : (
          <View style={styles.headerCompact}>
            {authAction}
            <Text
              variant="titleMedium"
              accessibilityRole="header"
              style={[styles.headerTitleCompact, { color: theme.colors.onSurface }]}
            >
              Available cars
            </Text>
            <View style={styles.headerRight}>
              <ThemeToggle />
              {bookingsAction}
            </View>
          </View>
        )}
      </SafeAreaView>

      <View style={styles.top}>
        <SyncStatusBanner />

        {confirmedBookingId && (
          <InlineNotice
            title="Booking confirmed!"
            action={
              <>
                <Link href={{ pathname: '/bookings/[id]', params: { id: confirmedBookingId } }} asChild>
                  <Button mode="text" compact accessibilityRole="button" accessibilityLabel="View booking">
                    View booking
                  </Button>
                </Link>
                <Button
                  mode="text"
                  compact
                  onPress={() => router.setParams({ confirmedBookingId: undefined })}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss confirmation"
                >
                  Dismiss
                </Button>
              </>
            }
          />
        )}
      </View>

      <FlatList
        style={styles.fill}
        data={cars}
        keyExtractor={(car) => car.id}
        renderItem={({ item }) => (
          <CarCard
            car={item}
            insuranceOptions={insuranceOptions}
            pickupLocationId={locationId}
            dropoffLocationId={dropoffLocationId}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.searchRow}>
              <Button
                mode="outlined"
                icon="magnify"
                contentStyle={{ minHeight: 48 }}
                onPress={() => setSearchVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Search cars"
              >
                Search
              </Button>
              {hasFilters && (
                <Button
                  mode="text"
                  compact
                  onPress={clearFilters}
                  accessibilityRole="button"
                  accessibilityLabel="Clear filters"
                >
                  Clear
                </Button>
              )}
            </View>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {hasFilters ? activeFilterLabels : 'No filters applied'}
            </Text>

            <View style={styles.toolbar}>
              {resultLabel ? (
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  {resultLabel}
                </Text>
              ) : (
                <View />
              )}
              <Pressable
                onPress={() =>
                  setSort((current) =>
                    current === 'price-asc' ? 'price-desc' : current === 'price-desc' ? undefined : 'price-asc',
                  )
                }
                accessibilityRole="button"
                accessibilityLabel="Sort by price"
                style={[styles.sortButton, { borderColor: theme.colors.outline, borderRadius: theme.roundness * 5 }]}
              >
                <Text
                  selectable={false}
                  accessible={false}
                  importantForAccessibility="no"
                  aria-hidden={true}
                  style={[styles.sortIcon, { color: theme.colors.primary }]}
                >
                  {sort === 'price-asc' ? '↑' : sort === 'price-desc' ? '↓' : '↕'}
                </Text>
                <Text variant="labelLarge" style={[styles.sortLabel, { color: theme.colors.primary }]}>
                  {`Sort: ${sort === 'price-asc' ? 'price low to high' : sort === 'price-desc' ? 'price high to low' : 'none'}`}
                </Text>
              </Pressable>
            </View>

            {isError && (
              <InlineNotice tone="error" message="Couldn't load cars. Pull to refresh once you're back online." />
            )}
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <LoadingState />
          ) : (
            <EmptyState
              title={hasFilters ? 'No cars match those filters.' : 'No cars available right now.'}
              description={hasFilters ? 'Try changing the search filters.' : 'Please check back soon.'}
              action={
                hasFilters ? (
                  <Button
                    mode="outlined"
                    onPress={clearFilters}
                    accessibilityRole="button"
                    accessibilityLabel="Clear filters"
                  >
                    Clear filters
                  </Button>
                ) : null
              }
            />
          )
        }
      />

      <SearchFiltersModal
        visible={searchVisible}
        locations={locations}
        value={filters}
        onChange={applyFilters}
        onClose={() => setSearchVisible(false)}
        onClear={applyFilters}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  customHeader: {
    paddingHorizontal: Spacing.one,
  },
  headerCompact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  headerTitleCompact: {
    flexShrink: 1,
    fontWeight: '600',
    textAlign: 'center',
  },
  headerStacked: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    gap: Spacing.one,
  },
  headerTitleLarge: {
    fontWeight: '600',
  },
  headerActionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.one,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  top: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  header: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  searchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  sortButton: {
    minHeight: 48,
    maxWidth: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  sortIcon: {
    fontSize: 16,
  },
  sortLabel: {
    flexShrink: 1,
    flexWrap: 'wrap',
  },
});
