import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

/**
 * Groups related content under a quiet heading. Plain sections separate with
 * whitespace; `card` sections use one contained surface for lists (insurance,
 * trip details) instead of a stack of individual cards.
 */
export function Section({
  title,
  description,
  action,
  card = false,
  children,
  style,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  card?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.section, style]}>
      {(title || action) && (
        <View style={styles.head}>
          {title ? (
            <Text
              variant="labelLarge"
              style={[styles.title, { color: theme.colors.onSurfaceVariant }]}
              accessibilityRole="header"
            >
              {title}
            </Text>
          ) : (
            <View />
          )}
          {action}
        </View>
      )}

      {description ? (
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {description}
        </Text>
      ) : null}

      {card ? (
        <Card mode="contained" style={styles.card}>
          <Card.Content style={styles.cardContent}>{children}</Card.Content>
        </Card>
      ) : (
        <View style={styles.content}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    minHeight: 24,
  },
  title: {
    flex: 1,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  card: {
    borderRadius: Radius.lg,
  },
  cardContent: {
    gap: Spacing.three,
  },
  content: {
    gap: Spacing.three,
  },
});
