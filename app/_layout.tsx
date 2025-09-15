import "../global.css";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useReactQueryDevTools } from "@dev-plugins/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorHandler } from "@/utils/errorHandler";
import { imageOptimizer } from "@/utils/imageOptimizer";
import { offlineManager } from "@/utils/offlineManager";
import { MemoryMonitor } from "@/utils/performanceMonitor";
import { getToastConfig } from "@/utils/toastUtils";
import { useReactQueryDevTools } from "@dev-plugins/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  // Enhanced QueryClient with better error handling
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

  useReactQueryDevTools(queryClient);

  // Initialize performance optimizations
  React.useEffect(() => {
    const initializeOptimizations = async () => {
      try {
        await Promise.all([
          offlineManager.initialize(queryClient),
          imageOptimizer.initialize(),
        ]);

        // Start memory monitoring in development
        if (__DEV__) {
          MemoryMonitor.startMonitoring(30000); // Every 30 seconds
        }
      } catch (error) {
        ErrorHandler.handle(error, "Initialize performance optimizations");
      }
    };

    initializeOptimizations();
  }, [queryClient]);

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <RootLayoutContent />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const toastConfig = getToastConfig(colorScheme ?? "light");

  return (
    <AuthProvider>
      <NotificationProvider>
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
            <Stack.Screen name="favourites" />
          <Stack.Screen name="+not-found" />
          </Stack>
          <Toast config={toastConfig} />
          <StatusBar style="auto" />
        </NavigationThemeProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
