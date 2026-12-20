import { StyleSheet, View } from 'react-native';
import { Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

import { ChipGroup, type ChipOption } from '@/components/chip-group';
import { Spacing } from '@/constants/theme';
import type { CarFilters, CarType } from '@/models/car';
import type { Location } from '@/models/location';

const CAR_TYPES: CarType[] = ['city', 'suv', 'estate', 'van', 'luxury'];
const TYPE_OPTIONS: ChipOption<CarType>[] = CAR_TYPES.map((carType) => ({ value: carType, label: carType }));

const PRICE_OPTIONS: ChipOption<string>[] = [
  { value: 'any', label: 'Any' },
  { value: '40', label: '40' },
  { value: '60', label: '60' },
  { value: '80', label: '80' },
];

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
  const selectedPrice = value.maxPricePerDay === undefined ? 'any' : String(value.maxPricePerDay);

  const handlePriceChange = (option: string | undefined) => {
    onChange({
      ...value,
      maxPricePerDay: option === undefined || option === 'any' ? undefined : Number(option),
    });
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onClose}>
        <Dialog.Title accessibilityLabel="Search filters">Search filters</Dialog.Title>
        <Dialog.Content>
          <View style={styles.filters}>
            <View style={styles.filter}>
              <Text variant="labelLarge" style={[styles.filterLabel, { color: theme.colors.onSurfaceVariant }]}>
                Pick-up location
              </Text>
              <ChipGroup
                options={locations.map((location) => ({ value: location.id, label: location.name }))}
                value={value.locationId}
                onChange={(locationId) => onChange({ ...value, locationId })}
                allowDeselect
                accessibilityLabel="Pick-up location"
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
              <ChipGroup
                options={PRICE_OPTIONS}
                value={selectedPrice}
                onChange={handlePriceChange}
                allowDeselect
                accessibilityLabel="Max price per day"
              />
            </View>
          </View>
        </Dialog.Content>
        <Dialog.Actions>
          <Button
            onPress={() => onClear({ locationId: undefined, type: undefined, maxPricePerDay: undefined })}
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
  filters: {
    gap: Spacing.three,
  },
  filter: {
    gap: Spacing.two,
  },
  filterLabel: {
    fontWeight: '700',
  },
});
