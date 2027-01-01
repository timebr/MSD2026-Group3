import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Single-choice row of chips, used instead of free-text input wherever the
 * choices are known (locations, car types, insurance).
 */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  allowDeselect = false,
  accessibilityLabel,
}: {
  options: ChipOption<T>[];
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  allowDeselect?: boolean;
  accessibilityLabel: string;
}) {
  const theme = useTheme();

  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(selected && allowDeselect ? undefined : option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={[
              styles.chip,
              selected
                ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                : { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant },
            ]}
          >
            <Text
              variant="labelLarge"
              selectable={false}
              style={[
                selected ? styles.selectedText : styles.text,
                { color: selected ? theme.colors.onPrimary : theme.colors.onSurfaceVariant },
                styles.chipLabel,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    minHeight: 48,
    minWidth: 48,
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: Radius.full,
  },
  chipLabel: {
    flexShrink: 1,
    textAlign: 'center',
  },
  text: {
    fontSize: 13,
  },
  selectedText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
