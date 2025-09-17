import { Colors } from "@/constants/Colors";
import React from "react";
import Toast, {
  BaseToast,
  ErrorToast,
  ToastConfig,
} from "react-native-toast-message";

export type ToastType = "success" | "error" | "info" | "warning";

interface ShowToastOptions {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onPress?: () => void;
}

export const showToast = ({
  type,
  title,
  message,
  duration = 4000,
  onPress,
}: ShowToastOptions) => {
  Toast.show({
    type,
    text1: title,
    text2: message,
    visibilityTime: duration,
    onPress,
    topOffset: 60, // Account for status bar and safe area
  });
};

// Convenience methods for common toast types
export const showSuccessToast = (title: string, message?: string) => {
  showToast({ type: "success", title, message });
};

export const showErrorToast = (title: string, message?: string) => {
  showToast({ type: "error", title, message });
};

export const showInfoToast = (title: string, message?: string) => {
  showToast({ type: "info", title, message });
};

export const showWarningToast = (title: string, message?: string) => {
  showToast({ type: "warning", title, message });
};

// Custom toast configuration for the app theme
export const getToastConfig = (colorScheme: "light" | "dark"): ToastConfig => {
  const colors = Colors[colorScheme];

  return {
    success: (props) =>
      React.createElement(BaseToast, {
        ...props,
        style: {
          borderLeftColor: colors.success,
          backgroundColor: colors.surface,
          borderRadius: 8,
          marginHorizontal: 16,
        },
        contentContainerStyle: {
          paddingHorizontal: 15,
        },
        text1Style: {
          fontSize: 16,
          fontWeight: "600" as const,
          color: colors.text,
        },
        text2Style: {
          fontSize: 14,
          color: colors.textSecondary,
        },
      }),
    error: (props) =>
      React.createElement(ErrorToast, {
        ...props,
        style: {
          borderLeftColor: colors.error,
          backgroundColor: colors.surface,
          borderRadius: 8,
          marginHorizontal: 16,
        },
        contentContainerStyle: {
          paddingHorizontal: 15,
        },
        text1Style: {
          fontSize: 16,
          fontWeight: "600" as const,
          color: colors.text,
        },
        text2Style: {
          fontSize: 14,
          color: colors.textSecondary,
        },
      }),
    info: (props) =>
      React.createElement(BaseToast, {
        ...props,
        style: {
          borderLeftColor: colors.info,
          backgroundColor: colors.surface,
          borderRadius: 8,
          marginHorizontal: 16,
        },
        contentContainerStyle: {
          paddingHorizontal: 15,
        },
        text1Style: {
          fontSize: 16,
          fontWeight: "600" as const,
          color: colors.text,
        },
        text2Style: {
          fontSize: 14,
          color: colors.textSecondary,
        },
      }),
    warning: (props) =>
      React.createElement(BaseToast, {
        ...props,
        style: {
          borderLeftColor: colors.warning,
          backgroundColor: colors.surface,
          borderRadius: 8,
          marginHorizontal: 16,
        },
        contentContainerStyle: {
          paddingHorizontal: 15,
        },
        text1Style: {
          fontSize: 16,
          fontWeight: "600" as const,
          color: colors.text,
        },
        text2Style: {
          fontSize: 14,
          color: colors.textSecondary,
        },
      }),
  };
};
