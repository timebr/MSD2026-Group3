import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Surface, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';

/**
 * Shared frame for every screen: themed surface, bottom safe area, a centred
 * column that stops growing on tablets, and an optional sticky footer for the
 * screen's primary action.
 */
export function Screen({
  children,
  scroll = false,
  footer,
  padded = true,
  edges = ['bottom'],
  contentContainerStyle,
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  padded?: boolean;
  edges?: ComponentProps<typeof SafeAreaView>['edges'];
  contentContainerStyle?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const content = (
    <View style={[styles.column, !scroll && styles.fill, padded && styles.padded, contentContainerStyle]}>
      {children}
    </View>
  );

  return (
    <Surface style={[styles.fill, { backgroundColor: theme.colors.background }]} elevation={0}>
      <SafeAreaView style={styles.fill} edges={edges}>
        {scroll ? (
          <ScrollView
            style={styles.fill}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {content}
          </ScrollView>
        ) : (
          content
        )}
        {footer}
      </SafeAreaView>
    </Surface>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  column: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  padded: {
    paddingHorizontal: Spacing.three,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
});
