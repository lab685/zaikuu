import "../global.css";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { CartProvider } from "@/contexts/CartContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { getToastConfig } from "@/utils/toastUtils";
import { offlineManager } from "@/utils/offlineManager";
import { registerDefaultOfflineActions } from "@/utils/offlineActions";
import { ErrorHandler } from "@/utils/errorHandler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useWindowDimensions } from "react-native";
import { useNotificationSetup } from "@/hooks/useNotificationSetup";
import * as ScreenOrientation from "expo-screen-orientation";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  const queryClient = React.useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount) => {
              // Don't retry if offline
              if (!offlineManager.isDeviceOnline()) {
                return false;
              }
              return failureCount < 3;
            },
            retryDelay: (attemptIndex) =>
              Math.min(1000 * 2 ** attemptIndex, 30000),
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
          },
          mutations: {
            retry: (failureCount) => {
              if (!offlineManager.isDeviceOnline()) {
                return false;
              }
              return failureCount < 2;
            },
          },
        },
      }),
    []
  );

  // Initialize offline caching
  React.useEffect(() => {
    registerDefaultOfflineActions();
    offlineManager.initialize(queryClient).catch((error) => {
      ErrorHandler.handle(error, "Initialize offline manager");
    });
  }, [queryClient]);

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <KeyboardProvider
          statusBarTranslucent
          navigationBarTranslucent
          preserveEdgeToEdge
        >
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <RootLayoutContent />
            </ThemeProvider>
          </QueryClientProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const toastConfig = getToastConfig(colorScheme ?? "light");

  // Initialize notifications for authenticated users
  useNotificationSetup();

  // Portrait lock on phone-sized screens only; tablets/foldables stay free
  // (manifest has no screenOrientation so Play's large-screen policy stays clean)
  const { width } = useWindowDimensions();
  React.useEffect(() => {
    const lock =
      width < 600
        ? ScreenOrientation.OrientationLock.PORTRAIT
        : ScreenOrientation.OrientationLock.DEFAULT;
    ScreenOrientation.lockAsync(lock).catch(() => {
      // unsupported on web
    });
  }, [width]);

  return (
    <NotificationProvider>
      <CartProvider>
        <NavigationThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <Stack
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(vendor-tabs)" />
            <Stack.Screen name="product" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="chat" />
            <Stack.Screen name="support" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <Toast config={toastConfig} />
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
        </NavigationThemeProvider>
      </CartProvider>
    </NotificationProvider>
  );
}
