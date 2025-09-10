/**
 * Vendor-Student Marketplace Color Scheme
 * Orangish theme with light and dark mode support
 */

const tintColorLight = "#FF6B35"; // Vibrant orange
const tintColorDark = "#FF8A65"; // Lighter orange for dark mode
const primaryOrange = "#FF6B35";
const secondaryOrange = "#FF8A65";
const accentOrange = "#FFB74D";

export const Colors = {
  light: {
    text: "#1A1A1A",
    background: "#FFFFFF",
    tint: tintColorLight,
    icon: "#666666",
    tabIconDefault: "#999999",
    tabIconSelected: tintColorLight,
    primary: primaryOrange,
    secondary: secondaryOrange,
    accent: accentOrange,
    card: "#F8F9FA",
    border: "#E5E5E5",
    success: "#4CAF50",
    warning: "#FFC107",
    error: "#F44336",
    surface: "#FFFFFF",
    onSurface: "#1A1A1A",
  },
  dark: {
    text: "#FFFFFF",
    background: "#121212",
    tint: tintColorDark,
    icon: "#CCCCCC",
    tabIconDefault: "#888888",
    tabIconSelected: tintColorDark,
    primary: secondaryOrange,
    secondary: accentOrange,
    accent: "#FFCC80",
    card: "#1E1E1E",
    border: "#333333",
    success: "#66BB6A",
    warning: "#FFD54F",
    error: "#EF5350",
    surface: "#1E1E1E",
    onSurface: "#FFFFFF",
  },
};
