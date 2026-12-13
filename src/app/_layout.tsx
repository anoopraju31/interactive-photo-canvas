import '../global.css';

import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { hide as hideSplash, preventAutoHideAsync } from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ServicesProvider } from '@/components/shared/services-provider';
import { ToastHost } from '@/components/shared/toast-host';
import { palette } from '@/constants/palette';
import { services } from '@/services';

// Keep the splash screen up until the fonts are ready.
preventAutoHideAsync();

export default function RootLayout() {
  // Keys are the family names used in tailwind.config.js (font-display, font-body, ...).
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_700Bold,
  });

  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) {
      console.error('Failed to load fonts', fontError);
    }
    if (ready) {
      hideSplash();
    }
  }, [ready, fontError]);

  // On a font error, render anyway with system fonts rather than staying on the splash.
  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ServicesProvider services={services}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: palette.ink[950] },
              animation: 'slide_from_right',
            }}
          />
          <ToastHost />
        </ServicesProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
