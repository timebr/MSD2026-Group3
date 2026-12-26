import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { Radius } from '@/constants/layout';
import { Spacing } from '@/constants/theme';

export function AppLogo({
  size = 'medium',
  tone = 'default',
}: {
  size?: 'small' | 'medium' | 'large';
  tone?: 'default' | 'onPrimary';
}) {
  const theme = useTheme();
  const isLarge = size === 'large';
  const isSmall = size === 'small';
  const markSize = isLarge ? 72 : isSmall ? 36 : 52;
  const markColor = tone === 'onPrimary' ? theme.colors.onPrimaryContainer : theme.colors.primary;
  const letterColor = tone === 'onPrimary' ? theme.colors.primaryContainer : theme.colors.onPrimary;
  const wordColor = tone === 'onPrimary' ? theme.colors.onPrimaryContainer : theme.colors.onSurface;

  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="Carsly logo">
      <View
        style={[
          styles.mark,
          {
            backgroundColor: markColor,
            width: markSize,
            height: markSize,
            borderRadius: Radius.full,
          },
        ]}
      >
        <Text
          variant={isLarge ? 'headlineMedium' : isSmall ? 'titleMedium' : 'titleLarge'}
          style={{ color: letterColor, fontWeight: '700' }}
        >
          C
        </Text>
      </View>
      <Text
        variant={isLarge ? 'displaySmall' : isSmall ? 'titleLarge' : 'headlineSmall'}
        style={[styles.word, { color: wordColor }]}
      >
        Carsly
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  word: {
    fontWeight: '700',
  },
});
