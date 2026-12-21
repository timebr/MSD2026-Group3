import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppLogo } from '@/components/app-logo';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';

export default function LoadingScreen() {
  return (
    <Screen edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.center}>
        <AppLogo size="large" />
        <LoadingState label="Preparing your Carsly experience…" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
});
