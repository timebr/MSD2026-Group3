import { Link, Stack } from 'expo-router';
import { Button } from 'react-native-paper';

import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <Screen>
        <EmptyState
          title="This screen doesn't exist."
          description="The link may be broken, or the page may have moved."
          action={
            <Link href="/" asChild>
              <Button mode="contained" accessibilityRole="button" accessibilityLabel="Go to the car list">
                Go to the car list
              </Button>
            </Link>
          }
        />
      </Screen>
    </>
  );
}
