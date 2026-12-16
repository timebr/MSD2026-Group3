import { Button, useTheme } from 'react-native-paper';

import { InlineNotice } from '@/components/inline-notice';
import { useSyncStatus } from '@/hooks/use-bookings';
import { useIsOnline } from '@/offline/connectivity';
import { requestSync } from '@/offline/syncManager';

/** Makes booking sync state visible to the user, per NFR3. */
export function SyncStatusBanner() {
  const theme = useTheme();
  const isOnline = useIsOnline();
  const { pending, failed } = useSyncStatus();

  if (isOnline && pending === 0 && failed === 0) {
    return null;
  }

  const plural = (n: number) => `${n} booking change${n === 1 ? '' : 's'}`;
  const message = !isOnline
    ? `You're offline. ${pending + failed > 0 ? `${plural(pending + failed)} will sync` : 'Changes will sync'} once you're back online.`
    : failed > 0
      ? `${plural(failed)} failed to sync.`
      : `Syncing ${plural(pending)}…`;

  return (
    <InlineNotice
      tone={failed > 0 ? 'error' : 'info'}
      message={message}
      action={
        isOnline && failed > 0 ? (
          <Button
            mode="text"
            compact
            textColor={theme.colors.onErrorContainer}
            onPress={() => requestSync()}
            accessibilityRole="button"
            accessibilityLabel="Retry sync"
          >
            Retry
          </Button>
        ) : undefined
      }
    />
  );
}
