import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useNotificationStats } from "@/hooks/useNotifications";
import React from "react";
import { Text, View } from "react-native";

interface NotificationBadgeProps {
  size?: "small" | "medium" | "large";
  className?: string;
  showZero?: boolean;
}

export default function NotificationBadge({
  size = "medium",
  className = "",
  showZero = false,
}: NotificationBadgeProps) {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: stats } = useNotificationStats(user?.user_id || "");

  const unreadCount = stats?.unread_count || 0;

  if (unreadCount === 0 && !showZero) {
    return null;
  }

  const sizeClasses = {
    small: "w-4 h-4 min-w-[16px]",
    medium: "w-5 h-5 min-w-[20px]",
    large: "w-6 h-6 min-w-[24px]",
  };

  const textSizeClasses = {
    small: "text-xs",
    medium: "text-xs",
    large: "text-sm",
  };

  return (
    <View
      className={`${sizeClasses[size]} rounded-full items-center justify-center ${className}`}
      style={{ backgroundColor: colors.tint }}
    >
      <Text className={`text-white font-bold ${textSizeClasses[size]}`}>
        {unreadCount > 99 ? "99+" : unreadCount.toString()}
      </Text>
    </View>
  );
}
