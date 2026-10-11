import { useOptionalTheme } from "@/contexts/ThemeContext";
import { useColorScheme as useSystemColorScheme } from "react-native";

export function useColorScheme() {
  const theme = useOptionalTheme();
  const systemColorScheme = useSystemColorScheme();

  if (theme) {
    return theme.colorScheme;
  }
  return systemColorScheme === "dark" ? "dark" : "light";
}
