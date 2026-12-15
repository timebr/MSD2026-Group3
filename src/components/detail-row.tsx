import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Spacing } from '@/constants/theme';

/** Label/value block used in grouped detail sections (trip status, route, dates). */
export function DetailRow({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.content}>
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {label}
        </Text>
        <View style={styles.value}>{children}</View>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  content: {
    flex: 1,
    gap: Spacing.half,
  },
  value: {
    gap: Spacing.one,
  },
});
