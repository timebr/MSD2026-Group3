import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { HelperText, Text, TextInput, useTheme, type TextInputProps } from 'react-native-paper';

import { Spacing } from '@/constants/theme';

/**
 * Label + control + error text for controls that are not Paper text inputs
 * (chips, date pickers). Text inputs use `TextField`.
 */
export function FormField({
  label,
  error,
  style,
  children,
}: {
  label: string;
  error?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.field, style]}>
      <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
        {label}
      </Text>
      {children}
      {error ? (
        <HelperText type="error" padding="none">
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}

/** Outlined Paper text input with consistent spacing and error handling. */
export function TextField({ error, style, ...props }: Omit<TextInputProps, 'mode' | 'error'> & { error?: string }) {
  return (
    <View style={styles.field}>
      <TextInput mode="outlined" error={Boolean(error)} style={style} {...props} />
      {error ? (
        <HelperText type="error" padding="none">
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.half,
  },
});
