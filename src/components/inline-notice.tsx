import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

/**
 * Inline message panel for sync state, guest notices, confirmations and submit
 * errors. Uses the existing container roles: primary for information, error for
 * failures. Avoids yet another shadowed card.
 */
export function InlineNotice({
  title,
  message,
  tone = 'info',
  action,
}: {
  title?: string;
  message?: string;
  tone?: 'info' | 'error';
  action?: ReactNode;
}) {
  const theme = useTheme();
  const backgroundColor = tone === 'error' ? theme.colors.errorContainer : theme.colors.primaryContainer;
  const textColor = tone === 'error' ? theme.colors.onErrorContainer : theme.colors.onPrimaryContainer;

  return (
    <Surface elevation={0} style={[styles.notice, { backgroundColor }]}>
      <View style={styles.text}>
        {title ? (
          <Text variant="titleSmall" style={[styles.title, { color: textColor }]}>
            {title}
          </Text>
        ) : null}
        {message ? (
          <Text variant="bodySmall" style={{ color: textColor }}>
            {message}
          </Text>
        ) : null}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </Surface>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
  },
  text: {
    flex: 1,
    minWidth: 160,
    gap: Spacing.half,
  },
  title: {
    fontWeight: '700',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
});
