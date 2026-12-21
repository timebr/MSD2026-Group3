import { Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

/**
 * Themed confirmation dialog for destructive actions. Mirrors the existing
 * Alert behaviour (same copy, same default cancel action) but uses Paper so it
 * matches the rest of the UI in both color schemes.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Keep',
  destructive = false,
  onConfirm,
  onDismiss,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  const theme = useTheme();

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {message}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} accessibilityRole="button">
            {cancelLabel}
          </Button>
          <Button
            onPress={onConfirm}
            textColor={destructive ? theme.colors.error : undefined}
            accessibilityRole="button"
          >
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
