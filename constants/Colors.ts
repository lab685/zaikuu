/**
 * Vendor-Student Marketplace Color Scheme
 * Improved orangish theme with enhanced contrast and readability
 */

const tintColorLight = "#E65100"; // Darker orange for better contrast
const tintColorDark = "#FF8A65"; // Lighter orange for dark mode
const primaryOrange = "#E65100"; // Darker primary for better readability
const secondaryOrange = "#FF7043"; // Adjusted secondary
const accentOrange = "#FFB74D";

export const Colors = {
  light: {
    text: "#212121", // Darker text for better contrast (WCAG AA compliant)
    background: "#FBF5F0", // Warm, soft background color
    tint: tintColorLight,
    icon: "#424242", // Darker icons for better visibility
    tabIconDefault: "#757575", // Improved contrast for inactive tabs
    tabIconSelected: tintColorLight,
    primary: primaryOrange,
    secondary: secondaryOrange,
    accent: accentOrange,
    card: "#FFFFFF", // White cards on warm background
    border: "#E0E0E0", // Slightly darker border for better definition
    success: "#2E7D32", // Darker green for better contrast
    warning: "#F57C00", // Darker warning color
    error: "#D32F2F", // Darker red for better contrast
    info: "#1976D2", // Added info color
    surface: "#FFFFFF", // White surface on warm background
    onSurface: "#212121",
    // Additional semantic colors for better UX
    textSecondary: "#616161", // Secondary text color
    disabled: "#BDBDBD", // Disabled state color
    divider: "#E0E0E0", // Divider color
    overlay: "rgba(0, 0, 0, 0.5)", // Overlay color for modals
  },
  dark: {
    text: "#FFFFFF",
    background: "#121212",
    tint: tintColorDark,
    icon: "#E0E0E0", // Lighter icons for dark mode
    tabIconDefault: "#9E9E9E", // Better contrast for inactive tabs
    tabIconSelected: tintColorDark,
    primary: secondaryOrange,
    secondary: accentOrange,
    accent: "#FFCC80",
    card: "#1E1E1E",
    border: "#424242", // Lighter border for dark mode
    success: "#4CAF50", // Brighter green for dark mode
    warning: "#FFB300", // Brighter warning for dark mode
    error: "#F44336", // Brighter red for dark mode
    info: "#2196F3", // Added info color for dark mode
    surface: "#1E1E1E",
    onSurface: "#FFFFFF",
    // Additional semantic colors for dark mode
    textSecondary: "#B0B0B0", // Secondary text color for dark mode
    disabled: "#616161", // Disabled state color for dark mode
    divider: "#424242", // Divider color for dark mode
    overlay: "rgba(0, 0, 0, 0.7)", // Darker overlay for dark mode
  },
};
