import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fetchMenu } from '../src/api/client';
import { useCartStore } from '../src/store/cartStore';
import { useOrderStore } from '../src/store/orderStore';

export default function RootLayout() {
  const setMenu = useCartStore((s) => s.setMenu);
  const hydrateOrders = useOrderStore((s) => s.hydrate);

  useEffect(() => {
    fetchMenu()
      .then(setMenu)
      .catch(() => {
        /* menu loads on screen retry */
      });
    hydrateOrders();
  }, [setMenu, hydrateOrders]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="order-confirmation"
            options={{ presentation: 'modal', gestureEnabled: false }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
