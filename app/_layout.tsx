import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import "../global.css";
import { Stack } from "expo-router";
import Toast from "react-native-toast-message";
import { StatusBar } from "expo-status-bar";
import { QueryProvider } from "@/providers/QueryProvider";
import { useFonts } from "expo-font";
import { useColorScheme } from "react-native";
import { getToastConfig } from "@/lib/toastUtils";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@/context/ThemeContext";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const toastConfig = getToastConfig(colorScheme ?? "light");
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
          <NavigationThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="(s-tabs)" />
              <Stack.Screen name="(v-tabs)" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="+not-found" />
            </Stack>
            <Toast config={toastConfig} />
            <StatusBar style="auto" />
          </NavigationThemeProvider>
        </ThemeProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
