// ==================================================================
// LOADING STATES AND SKELETON SCREENS
// ==================================================================

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  View,
} from "react-native";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";

const { width } = Dimensions.get("window");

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
 * Full screen loading overlay
 */
export interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
}

export function LoadingOverlay({
  visible,
  text = "Loading...",
}: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <View className="absolute inset-0 bg-black/50 justify-center items-center z-50">
      <ThemedView className="bg-white dark:bg-gray-800 p-6 rounded-2xl mx-4 items-center">
        <LoadingSpinner text={text} />
      </ThemedView>
    </View>
  );
}

/**
 * Skeleton box for loading placeholders
 */
export interface SkeletonBoxProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export function SkeletonBox({
  width = "100%",
  height = 20,
  borderRadius = 4,
  className = "",
}: SkeletonBoxProps) {
  const colorScheme = useColorScheme();

  return (
    <View
      className={`bg-gray-200 dark:bg-gray-700 ${className}`}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      style={{
        width,
        height,
        borderRadius,
      } as any}
    />
  );
}

/**
 * Product card skeleton
 */
export function ProductCardSkeleton() {
  const cardWidth = (width - 48) / 2;

  return (
    <ThemedView className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 mb-4">
      {/* Image skeleton */}
      <SkeletonBox width="100%" height={140} borderRadius={0} />

      {/* Content skeleton */}
      <View className="p-3">
        <SkeletonBox width="80%" height={16} className="mb-2" />
        <SkeletonBox width="60%" height={12} className="mb-3" />

        <View className="flex-row items-center justify-between">
          <SkeletonBox width={60} height={16} />
          <SkeletonBox width={32} height={32} borderRadius={16} />
        </View>
      </View>
    </ThemedView>
  );
}

/**
 * Order card skeleton
 */
export function OrderCardSkeleton() {
  return (
    <ThemedView className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800 mb-3">
      <View className="flex-row items-center justify-between mb-3">
        <SkeletonBox width={100} height={16} />
        <SkeletonBox width={80} height={20} borderRadius={10} />
      </View>

      <SkeletonBox width="70%" height={14} className="mb-2" />
      <SkeletonBox width="50%" height={12} className="mb-3" />

      <View className="flex-row items-center justify-between">
        <SkeletonBox width={80} height={16} />
        <SkeletonBox width={60} height={14} />
      </View>
    </ThemedView>
  );
}

/**
 * Chat message skeleton
 */
export function ChatMessageSkeleton({ isOwn = false }: { isOwn?: boolean }) {
  return (
    <View
      className={`flex-row mb-3 ${isOwn ? "justify-end" : "justify-start"}`}
    >
      {!isOwn && (
        <SkeletonBox
          width={32}
          height={32}
          borderRadius={16}
          className="mr-2"
        />
      )}

      <View className={`max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
        <SkeletonBox
          width={Math.random() * 100 + 100}
          height={40}
          borderRadius={16}
          className="mb-1"
        />
        <SkeletonBox width={60} height={10} />
      </View>
    </View>
  );
}

/**
 * List skeleton with multiple items
 */
export interface ListSkeletonProps {
  itemCount?: number;
  renderItem: () => React.ReactNode;
}

export function ListSkeleton({ itemCount = 5, renderItem }: ListSkeletonProps) {
  return (
    <View>
      {Array.from({ length: itemCount }, (_, index) => (
        <View key={index}>{renderItem()}</View>
      ))}
    </View>
  );
}

/**
 * Dashboard stats skeleton
 */
export function DashboardStatsSkeleton() {
  return (
    <View className="flex-row flex-wrap justify-between mb-6">
      {Array.from({ length: 4 }, (_, index) => (
        <ThemedView
          key={index}
          className="w-[48%] p-4 rounded-2xl border border-gray-100 dark:border-gray-800 mb-3"
        >
          <SkeletonBox width="60%" height={12} className="mb-2" />
          <SkeletonBox width="80%" height={20} className="mb-1" />
          <SkeletonBox width="40%" height={10} />
        </ThemedView>
      ))}
    </View>
  );
}

/**
 * Profile skeleton
 */
export function ProfileSkeleton() {
  return (
    <ThemedView className="p-4">
      {/* Profile header */}
      <View className="items-center mb-6">
        <SkeletonBox
          width={80}
          height={80}
          borderRadius={40}
          className="mb-3"
        />
        <SkeletonBox width={120} height={18} className="mb-1" />
        <SkeletonBox width={100} height={14} />
      </View>

      {/* Profile sections */}
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} className="mb-4">
          <SkeletonBox width="30%" height={16} className="mb-3" />

          {Array.from({ length: 3 }, (_, itemIndex) => (
            <View
              key={itemIndex}
              className="flex-row items-center py-3 border-b border-gray-100 dark:border-gray-800"
            >
              <SkeletonBox
                width={24}
                height={24}
                borderRadius={12}
                className="mr-3"
              />
              <View className="flex-1">
                <SkeletonBox width="70%" height={14} className="mb-1" />
                <SkeletonBox width="50%" height={12} />
              </View>
              <SkeletonBox width={20} height={20} borderRadius={10} />
            </View>
          ))}
        </View>
      ))}
    </ThemedView>
  );
}

/**
 * Analytics chart skeleton
 */
export function ChartSkeleton() {
  return (
    <ThemedView className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
      <SkeletonBox width="40%" height={16} className="mb-4" />

      {/* Chart bars */}
      <View className="flex-row items-end justify-between h-32 mb-3">
        {Array.from({ length: 7 }, (_, index) => (
          <SkeletonBox
            key={index}
            width={20}
            height={Math.random() * 80 + 20}
            borderRadius={2}
          />
        ))}
      </View>

      {/* Chart labels */}
      <View className="flex-row justify-between">
        {Array.from({ length: 7 }, (_, index) => (
          <SkeletonBox key={index} width={20} height={10} />
        ))}
      </View>
    </ThemedView>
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
          <Ionicons name="alert-circle-outline" size={28} color={colors.error} />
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
        <Ionicons name={icon} size={48} color={colors.textSecondary} className="mb-4" />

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
