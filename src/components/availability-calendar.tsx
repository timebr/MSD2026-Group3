import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';
import { toDateString } from '@/utils/date';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function sameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function fromDateString(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : undefined;
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function buildDays(month: Date): (Date | null)[] {
  const first = startOfMonth(month);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let index = 0; index < offset; index += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function AvailabilityCalendar({
  value,
  minDate,
  disabledDate,
  onSelect,
}: {
  value?: string;
  minDate?: Date;
  disabledDate?: (date: Date) => boolean;
  onSelect: (date: string) => void;
}) {
  const theme = useTheme();
  const selected = fromDateString(value);
  const initialMonth = selected ?? minDate ?? new Date();
  const [visibleMonth, setVisibleMonth] = useState<Date>(startOfMonth(initialMonth));
  const days = useMemo(() => buildDays(visibleMonth), [visibleMonth]);

  const isDisabled = (date: Date) => {
    if (minDate) {
      const min = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
      if (date < min) return true;
    }
    return disabledDate?.(date) ?? false;
  };

  return (
    <View
      style={[styles.container, { borderColor: theme.colors.outlineVariant, backgroundColor: theme.colors.surface }]}
      accessibilityLabel="Availability calendar"
    >
      <View style={styles.header}>
        <IconButton
          icon="chevron-left"
          size={20}
          mode="outlined"
          onPress={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        />
        <Text variant="titleMedium" style={styles.monthLabel}>
          {monthLabel(visibleMonth)}
        </Text>
        <IconButton
          icon="chevron-right"
          size={20}
          mode="outlined"
          onPress={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        />
      </View>

      <View style={styles.weekRow}>
        {WEEK_DAYS.map((day) => (
          <Text key={day} variant="labelMedium" style={[styles.weekDay, { color: theme.colors.onSurfaceVariant }]}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((date, index) => {
          if (!date) {
            return <View key={`empty-${index}`} style={styles.dayCell} />;
          }

          const dateString = toDateString(date);
          const selectedDay = value === dateString;
          const disabled = isDisabled(date);
          const outsideMonth = !sameMonth(date, visibleMonth);

          return (
            <Pressable
              key={dateString}
              disabled={disabled}
              onPress={() => onSelect(dateString)}
              accessibilityRole="button"
              accessibilityLabel={dateString}
              accessibilityState={{ disabled, selected: selectedDay }}
              style={[
                styles.dayCell,
                styles.dayButton,
                { borderColor: 'transparent' },
                !selectedDay && !disabled && { backgroundColor: theme.colors.surface },
                disabled && !selectedDay && { backgroundColor: theme.colors.surfaceVariant },
                selectedDay && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
              ]}
            >
              <Text
                variant="bodyMedium"
                style={[
                  styles.dayText,
                  { color: theme.colors.onSurface },
                  outsideMonth && !disabled && !selectedDay && { color: theme.colors.onSurfaceVariant },
                  disabled && !selectedDay && styles.unavailableDayText,
                  disabled && !selectedDay && { color: theme.colors.onSurfaceVariant },
                  selectedDay && { color: theme.colors.onPrimary, fontWeight: '700' },
                ]}
              >
                {date.getDate()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.legend, { borderTopColor: theme.colors.outlineVariant }]}>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { borderColor: theme.colors.outline, backgroundColor: theme.colors.surface }]}
          />
          <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Available
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { borderColor: theme.colors.outlineVariant, backgroundColor: theme.colors.surfaceVariant },
            ]}
          />
          <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Unavailable
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[styles.legendDot, { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary }]}
          />
          <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Selected
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthLabel: {
    fontWeight: '700',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: Spacing.half,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    paddingVertical: Spacing.half,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.half,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButton: {
    borderRadius: Radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dayText: {
    textAlign: 'center',
  },
  unavailableDayText: {
    opacity: 0.45,
    textDecorationLine: 'line-through',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    paddingTop: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: Radius.full,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
