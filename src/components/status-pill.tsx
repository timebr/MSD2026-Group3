import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

type Tone = 'neutral' | 'primary' | 'accent' | 'error';

/**
 * Compact status badge. Tones map onto existing MD3 container roles, so the
 * palette stays the single source of color.
 */
export function StatusPill({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const theme = useTheme();
  const palette = {
    neutral: { backgroundColor: theme.colors.surfaceVariant, color: theme.colors.onSurfaceVariant },
    primary: { backgroundColor: theme.colors.primaryContainer, color: theme.colors.onPrimaryContainer },
    accent: { backgroundColor: theme.colors.secondaryContainer, color: theme.colors.onSecondaryContainer },
    error: { backgroundColor: theme.colors.errorContainer, color: theme.colors.onErrorContainer },
  }[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.backgroundColor }]}>
      <Text variant="labelSmall" style={[styles.label, { color: palette.color }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  label: {
    letterSpacing: 0.4,
    textTransform: 'capitalize',
  },
});
