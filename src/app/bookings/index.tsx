import { Link, router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Button, Card, Switch, Text, useTheme } from 'react-native-paper';

import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { StatusPill } from '@/components/status-pill';
import { SyncStatusBanner } from '@/components/sync-status-banner';
import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { formatMoney } from '@/domain/pricing';
import { useAuth } from '@/hooks/use-auth';
import { useMyBookings } from '@/hooks/use-bookings';
import { useLocationName } from '@/hooks/use-cars';
import type { Booking } from '@/models/booking';
import { isSimulatingSyncFailure, setSimulateSyncFailure } from '@/offline/syncManager';

/** Local-write state worth surfacing on a card; synced bookings stay quiet. */
function syncCaption(booking: Booking): string | null {
  if (booking.syncState === 'pending') return 'waiting to sync';
  if (booking.syncState === 'failed') return 'sync failed';
  return null;
}

/** Dev builds only: lets the team demo the failed-sync state (S6b) without a backend. */
function SimulateFailureToggle() {
  const theme = useTheme();
  const [enabled, setEnabled] = useState(isSimulatingSyncFailure());
  return (
    <View style={styles.devRow}>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        Simulate sync failure (dev)
      </Text>
      <Switch
        value={enabled}
        onValueChange={(value) => {
          setSimulateSyncFailure(value);
          setEnabled(value);
        }}
        accessibilityLabel="Simulate sync failure"
      />
    </View>
  );
}

export default function BookingsListScreen() {
  const theme = useTheme();
  const { user, logOut } = useAuth();
  const { data: bookings, isLoading, isRefetching, refetch } = useMyBookings();
  const locationName = useLocationName();

  if (!user) {
    // "Tap My Bookings + not logged in" → S3.
    return (
      <Screen>
        <EmptyState
          title="Log in to see your bookings."
          description="Sign in or create an account to keep track of your trips."
          action={
            <Button
              mode="contained"
              onPress={() => router.push({ pathname: '/login', params: { mode: 'login' } })}
              accessibilityRole="button"
              accessibilityLabel="Log in"
              contentStyle={styles.buttonContent}
            >
              Log in or create account
            </Button>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              mode="text"
              compact
              onPress={() => logOut()}
              accessibilityRole="button"
              accessibilityLabel="Log out"
            >
              Log out
            </Button>
          ),
        }}
      />

      <View style={styles.top}>
        <SyncStatusBanner />
      </View>

      <FlatList
        style={styles.fill}
        data={bookings}
        keyExtractor={(booking) => booking.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        ListHeaderComponent={__DEV__ ? <SimulateFailureToggle /> : null}
        renderItem={({ item }) => {
          const caption = syncCaption(item);
          return (
            <Link href={{ pathname: '/bookings/[id]', params: { id: item.id } }} asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`View booking from ${item.startDate.slice(0, 10)}`}
              >
                <Card mode="elevated" style={styles.card}>
                  <Card.Content style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <Text variant="titleMedium" style={styles.route} numberOfLines={1}>
                        {locationName(item.pickupLocationId)} → {locationName(item.dropoffLocationId)}
                      </Text>
                      <StatusPill label={item.status} tone={item.status === 'cancelled' ? 'neutral' : 'primary'} />
                    </View>

                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {item.startDate.slice(0, 10)} – {item.endDate.slice(0, 10)}
                    </Text>

                    <View style={styles.cardFooter}>
                      <Text
                        variant="bodySmall"
                        style={{
                          color: item.syncState === 'failed' ? theme.colors.error : theme.colors.onSurfaceVariant,
                        }}
                      >
                        {caption}
                      </Text>
                      <Text variant="titleSmall" style={[styles.price, { color: theme.colors.primary }]}>
                        {formatMoney(item.price.totalPrice)}
                      </Text>
                    </View>
                  </Card.Content>
                </Card>
              </Pressable>
            </Link>
          );
        }}
        ListEmptyComponent={
          isLoading ? (
            <LoadingState />
          ) : (
            <EmptyState title="No bookings yet." description="Book a car and its details will show up here." />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  top: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  list: {
    flexGrow: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  card: {
    borderRadius: Radius.lg,
  },
  cardContent: {
    gap: Spacing.one,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  route: {
    flex: 1,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
    minHeight: 24,
  },
  price: {
    fontWeight: '700',
  },
  devRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  buttonContent: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
});
