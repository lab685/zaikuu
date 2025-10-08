import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { ActivityIndicator, TouchableOpacity } from "react-native";

interface ActionButtonProps {
  onPress: () => void;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "small" | "medium" | "large";
  className?: string;
}

export default function ActionButton({
  onPress,
  title,
  loading = false,
  disabled = false,
  variant = "primary",
  size = "medium",
  className = "",
}: ActionButtonProps) {
  const isDisabled = disabled || loading;

  const getVariantStyles = () => {
    if (isDisabled) {
      return "bg-gray-300 dark:bg-gray-600";
    }

    switch (variant) {
      case "primary":
        return "bg-primary-500";
      case "secondary":
        return "bg-gray-200 dark:bg-gray-700";
      case "outline":
        return "border border-primary-500 bg-transparent";
      case "danger":
        return "bg-red-500";
      default:
        return "bg-primary-500";
    }
  };

  const getTextStyles = () => {
    if (isDisabled) {
      return "text-gray-500";
    }

    switch (variant) {
      case "primary":
      case "danger":
        return "text-white";
      case "secondary":
        return "text-gray-900 dark:text-gray-100";
      case "outline":
        return "text-primary-500";
      default:
        return "text-white";
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "small":
        return "py-2 px-4";
      case "medium":
        return "py-3 px-6";
      case "large":
        return "py-4 px-8";
      default:
        return "py-3 px-6";
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className={`rounded-2xl items-center justify-center flex-row ${getVariantStyles()} ${getSizeStyles()} ${className}`}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === "outline" ? "#3B82F6" : "white"}
          className="mr-2"
        />
      )}
      <ThemedText className={`text-center font-semibold ${getTextStyles()}`}>
        {title}
      </ThemedText>
    </TouchableOpacity>
  );
}
