import { useTheme } from "@/contexts/ThemeContext";
import { useColorScheme as useSystemColorScheme } from "react-native";

export function useColorScheme() {
  try {
    const { colorScheme } = useTheme();
    return colorScheme;
  } catch {
    // Fallback to system color scheme if theme context is not available
    return useSystemColorScheme() || "light";
  }
}
