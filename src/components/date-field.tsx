import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';

import { AvailabilityCalendar } from '@/components/availability-calendar';
import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function DateField({
  value,
  onChange,
  accessibilityLabel,
  minimumDate = startOfToday(),
  disabledDate,
}: {
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
  minimumDate?: Date;
  disabledDate?: (date: Date) => boolean;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.container}>
      <Button
        mode="outlined"
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open }}
        contentStyle={styles.buttonContent}
        style={[styles.input, { borderColor: theme.colors.outline }]}
      >
        {value || 'Choose a date'}
      </Button>
      {!value && !open && (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          Tap to choose
        </Text>
      )}
      {open && (
        <AvailabilityCalendar
          value={value}
          minDate={minimumDate}
          disabledDate={disabledDate}
          onSelect={(nextValue) => {
            onChange(nextValue);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  input: {
    borderRadius: Radius.md,
  },
  buttonContent: {
    justifyContent: 'flex-start',
    paddingVertical: Spacing.two,
  },
});
