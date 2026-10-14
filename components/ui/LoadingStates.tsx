// ==================================================================
// LOADING STATES AND SKELETON SCREENS
// ==================================================================

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";
import { ThemedText } from "../ThemedText";

/**
 * Generic loading spinner
 */
export interface LoadingSpinnerProps {
  size?: "small" | "large";
  color?: string;
  text?: string;
}

export function LoadingSpinner({
  size = "large",
  color,
  text,
}: LoadingSpinnerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1 justify-center items-center p-4">
      <ActivityIndicator size={size} color={color || colors.primary} />
      {text && (
        <ThemedText className="mt-2 text-center opacity-60">{text}</ThemedText>
      )}
    </View>
  );
}

/**
 * Error state component
 */
export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "Please try again later",
  onRetry,
  retryText = "Retry",
}: ErrorStateProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1 justify-center items-center p-6">
      <View className="items-center">
        <View
          className="w-16 h-16 rounded-full items-center justify-center mb-4"
          style={{ backgroundColor: colors.error + "20" }}
        >
          <Ionicons
            name="alert-circle-outline"
            size={28}
            color={colors.error}
          />
        </View>

        <ThemedText type="subtitle" className="text-center mb-2">
          {title}
        </ThemedText>

        <ThemedText className="text-center opacity-60 mb-6">
          {message}
        </ThemedText>

        {onRetry && (
          <TouchableOpacity
            onPress={onRetry}
            className="px-6 py-3 rounded-full"
            style={{ backgroundColor: colors.primary }}
          >
            <ThemedText style={{ color: "white" }}>{retryText}</ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/**
 * Empty state component
 */
export interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = "Nothing here yet",
  message = "Check back later for updates",
  icon = "archive-outline",
  actionText,
  onAction,
}: EmptyStateProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1 justify-center items-center p-6">
      <View className="items-center">
        <Ionicons
          name={icon}
          size={48}
          color={colors.textSecondary}
          className="mb-4"
        />

        <ThemedText type="subtitle" className="text-center mb-2">
          {title}
        </ThemedText>

        <ThemedText className="text-center opacity-60 mb-6">
          {message}
        </ThemedText>

        {actionText && onAction && (
          <TouchableOpacity
            onPress={onAction}
            className="px-6 py-3 rounded-full"
            style={{ backgroundColor: colors.primary }}
          >
            <ThemedText style={{ color: "white" }}>{actionText}</ThemedText>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
