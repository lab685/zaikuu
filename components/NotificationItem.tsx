import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { Notification } from "@/models/notificationsModels";
import { NotificationStatus, NotificationType } from "@/models/enums";
import { getNotificationIcon, getNotificationColor, formatTimeAgo } from "@/helpers/notificationHelpers";
import React from "react";
import { TouchableOpacity, View, Text } from "react-native";

interface NotificationItemProps {
  notification: Notification;
  onPress: (notification: Notification) => void;
}

export function NotificationItem({
  notification,
  onPress,
}: NotificationItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const isUnread = notification.status === NotificationStatus.UNREAD;
  const iconName = getNotificationIcon(notification.type);
  const iconColor = getNotificationColor(notification.type);

  return (
    <TouchableOpacity
      onPress={() => onPress(notification)}
      className={`p-4 border-b border-gray-200 dark:border-gray-700 ${
        isUnread ? "bg-blue-50 dark:bg-blue-900/20" : ""
      }`}
    >
      <View className="flex-row items-start">
        {/* Icon */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3 mt-1"
          style={{ backgroundColor: iconColor + "20" }}
        >
          <Ionicons name={iconName} size={20} color={iconColor} />
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-1">
            <Text
              className={`text-base flex-1 mr-2 ${
                isUnread ? "font-semibold" : "font-medium"
              }`}
              style={{ color: colors.text }}
            >
              {notification.title}
            </Text>
            <Text className="text-xs" style={{ color: colors.textSecondary }}>
              {formatTimeAgo(notification.created_at)}
            </Text>
          </View>

          <Text
            className="text-sm leading-5"
            style={{ color: colors.textSecondary }}
            numberOfLines={2}
          >
            {notification.body}
          </Text>

          {/* Unread indicator */}
          {isUnread && (
            <View className="flex-row items-center mt-2">
              <View
                className="w-2 h-2 rounded-full mr-2"
                style={{ backgroundColor: colors.tint }}
              />
              <Text
                className="text-xs font-medium"
                style={{ color: colors.tint }}
              >
                New
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}