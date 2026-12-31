import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, Dialog, Portal, Text, TextInput, useTheme } from 'react-native-paper';

import { ChipGroup, type ChipOption } from '@/components/chip-group';
import { Spacing } from '@/constants/theme';
import type { CarFilters, CarType } from '@/models/car';
import type { Location } from '@/models/location';

const CAR_TYPES: CarType[] = ['city', 'suv', 'estate', 'van', 'luxury'];
const TYPE_OPTIONS: ChipOption<CarType>[] = CAR_TYPES.map((carType) => ({ value: carType, label: carType }));

function matchesLocation(location: Location, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return `${location.name} ${location.address}`.toLowerCase().includes(needle);
}

export function SearchFiltersModal({
  visible,
  locations,
  value,
  onChange,
  onClose,
  onClear,
}: {
  visible: boolean;
  locations: Location[];
  value: CarFilters;
  onChange: (filters: CarFilters) => void;
  onClose: () => void;
  onClear: (filters: CarFilters) => void;
}) {
  const theme = useTheme();
  const { height: windowHeight, fontScale } = useWindowDimensions();
  const [pickupQuery, setPickupQuery] = useState('');
  const [dropoffQuery, setDropoffQuery] = useState('');

  const pickupOptions = locations
    .filter((location) => matchesLocation(location, pickupQuery))
    .map((location) => ({ value: location.id, label: location.name }));
  const dropoffOptions = locations
    .filter((location) => matchesLocation(location, dropoffQuery))
    .map((location) => ({ value: location.id, label: location.name }));

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={onClose}
        style={[styles.dialog, { maxHeight: windowHeight * 0.85, marginHorizontal: fontScale >= 1.3 ? 12 : 26 }]}
      >
        <Dialog.Title accessibilityLabel="Search filters">Search filters</Dialog.Title>
        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.scrollView}
            contentContainerStyle={styles.filters}
          >
            <View style={styles.filter}>
              <Text variant="labelLarge" style={[styles.filterLabel, { color: theme.colors.onSurfaceVariant }]}>
                Pick-up location
              </Text>
              <TextInput
                mode="outlined"
                dense
                value={pickupQuery}
                onChangeText={setPickupQuery}
                placeholder="Search pick-up location"
                accessibilityLabel="Search pick-up location"
                contentStyle={styles.inputContent}
              />
              <ChipGroup
                options={pickupOptions}
                value={value.locationId}
                onChange={(locationId) => onChange({ ...value, locationId })}
                allowDeselect
                accessibilityLabel="Pick-up location options"
              />
            </View>

            <View style={styles.filter}>
              <Text variant="labelLarge" style={[styles.filterLabel, { color: theme.colors.onSurfaceVariant }]}>
                Drop-off location
              </Text>
              <TextInput
                mode="outlined"
                dense
                value={dropoffQuery}
                onChangeText={setDropoffQuery}
                placeholder="Search drop-off location"
                accessibilityLabel="Search drop-off location"
                contentStyle={styles.inputContent}
              />
              <ChipGroup
                options={dropoffOptions}
                value={value.dropoffLocationId}
                onChange={(dropoffLocationId) => onChange({ ...value, dropoffLocationId })}
                allowDeselect
                accessibilityLabel="Drop-off location options"
              />
            </View>

            <View style={styles.filter}>
              <Text variant="labelLarge" style={[styles.filterLabel, { color: theme.colors.onSurfaceVariant }]}>
                Car type
              </Text>
              <ChipGroup
                options={TYPE_OPTIONS}
                value={value.type}
                onChange={(type) => onChange({ ...value, type })}
                allowDeselect
                accessibilityLabel="Car type"
              />
            </View>

            <View style={styles.filter}>
              <Text variant="labelLarge" style={[styles.filterLabel, { color: theme.colors.onSurfaceVariant }]}>
                Max price per day
              </Text>
              <TextInput
                mode="outlined"
                dense
                keyboardType="numeric"
                value={value.maxPricePerDay === undefined ? '' : String(value.maxPricePerDay)}
                onChangeText={(text) => {
                  const digits = text.replace(/[^0-9]/g, '');
                  onChange({ ...value, maxPricePerDay: digits ? Number(digits) : undefined });
                }}
                placeholder="e.g. 60"
                accessibilityLabel="Max price per day"
                contentStyle={styles.inputContent}
              />
            </View>
          </ScrollView>
        </Dialog.ScrollArea>
        <Dialog.Actions style={styles.actions}>
          <Button
            onPress={() => {
              setPickupQuery('');
              setDropoffQuery('');
              onClear({
                locationId: undefined,
                dropoffLocationId: undefined,
                type: undefined,
                maxPricePerDay: undefined,
              });
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear filters"
          >
            Clear filters
          </Button>
          <Button onPress={onClose} accessibilityRole="button" accessibilityLabel="Done">
            Done
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    flexShrink: 1,
    marginVertical: 8,
  },
  scrollArea: {
    paddingHorizontal: 0,
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },
  scrollView: {
    flexShrink: 1,
    minHeight: 0,
  },
  filters: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  filter: {
    gap: Spacing.two,
  },
  filterLabel: {
    fontWeight: '700',
  },
  inputContent: {
    height: 'auto',
    minHeight: 48,
    paddingVertical: Spacing.one,
  },
  actions: {
    flexGrow: 0,
    flexShrink: 0,
    flexWrap: 'wrap',
    rowGap: Spacing.two,
  },
});
