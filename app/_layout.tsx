import { ThemeProvider } from "@/context/ThemeContext";
import { useIsLoggedIn } from "@/hooks/useAuth";
import { useUserById } from "@/hooks/useUser";
import { getToastConfig } from "@/lib/toastUtils";
import { QueryProvider } from "@/providers/QueryProvider";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { router, Stack, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import "../global.css";
import { ThemedText } from "@/components/theme/ThemedText";

function AppNavigator() {
  const colorScheme = useColorScheme();
  const toastConfig = getToastConfig(colorScheme ?? "light");
  const segments = useSegments();
  const { data: user, isLoading, error } = useIsLoggedIn();
  const {
    data: userProfile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useUserById();
  console.log(user, "user");

  useEffect(() => {
    if (isLoading || error || isProfileLoading || profileError) return;
    console.log(HermesInternal, "heresdfgs");
    console.log(user, "user");
    console.log(userProfile, "userProfile");
    console.log(segments, "segments");
    const inAuthGroup = segments[0] === "(auth)";
    const inProtectedGroup = segments[0] === "(protected)";
    const inRoleSelection = segments[1] === "role";
    const userRole = userProfile?.role;

    if (!user && inProtectedGroup) {
      router.replace("/(auth)/login");
    } else if (user && userProfile) {
      if (userRole === null || userRole === undefined) {
        if (!inRoleSelection) {
          router.replace("/(auth)/role");
        }
      } else {
        if (inAuthGroup && !inRoleSelection) {
          router.replace("/(protected)/(tabs)");
        }
      }
    }
  }, [
    user,
    userProfile,
    isLoading,
    error,
    isProfileLoading,
    profileError,
    segments,
  ]);

  if (isLoading || isProfileLoading) {
    console.log(
      "Showing loading state - isLoading:",
      isLoading,
      "isProfileLoading:",
      isProfileLoading
    );
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={{ marginTop: 10, fontSize: 16 }}>
          Loading...
        </ThemedText>
        <ThemedText style={{ marginTop: 5, fontSize: 12, color: "gray" }}>
          Auth: {isLoading ? "Loading" : "Done"} | Profile:{" "}
          {isProfileLoading ? "Loading" : "Done"}
        </ThemedText>
      </View>
    );
  }

  if (error || (profileError && user)) {
    console.log("Showing error state:", { error, profileError });
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ThemedText style={{ fontSize: 16, color: "red" }}>
          Error loading app
        </ThemedText>
        <ThemedText style={{ marginTop: 10, fontSize: 14, color: "gray" }}>
          {error?.message || profileError?.message || "Unknown error"}
        </ThemedText>
      </View>
    );
  }

  return (
    <NavigationThemeProvider
      value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(protected)" />
      </Stack>

      <Toast config={toastConfig} />
      <StatusBar style="auto" />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <ThemeProvider>
          <AppNavigator />
        </ThemeProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
