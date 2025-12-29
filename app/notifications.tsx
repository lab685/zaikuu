import NotificationBadge from "@/components/NotificationBadge";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useMarkAllNotificationsAsRead,
  useNotifications,
} from "@/hooks/useNotifications";
import { Notification, NotificationStatus, NotificationType } from "@/models";
import { showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Helper function to get notification type label
const getNotificationTypeLabel = (type: NotificationType): string => {
  switch (type) {
    case NotificationType.ORDER_UPDATE:
      return "Order Updates";
    case NotificationType.NEW_ORDER:
      return "New Orders";
    case NotificationType.CHAT_MESSAGE:
      return "Messages";
    case NotificationType.SYSTEM_ANNOUNCEMENT:
      return "Announcements";
    case NotificationType.STORE_UPDATE:
      return "Store Updates";
    case NotificationType.PAYMENT_UPDATE:
      return "Payments";
    case NotificationType.REVIEW_RECEIVED:
      return "Reviews";
    case NotificationType.PROMOTION:
      return "Promotions";
    default:
      return "Other";
  }
};

export default function NotificationsScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selectedTypes, setSelectedTypes] = useState<NotificationType[]>([]);

  const {
    data: notifications = [],
    isLoading,
    refetch,
  } = useNotifications(user?.user_id || "", {
    status: filter === "unread" ? NotificationStatus.UNREAD : undefined,
    types: selectedTypes.length > 0 ? selectedTypes : undefined,
    sort_by: "created_at",
    sort_order: "desc",
  });

  const markAllAsRead = useMarkAllNotificationsAsRead();

  // Get all available notification types
  const allNotificationTypes = Object.values(NotificationType).filter(
    (value) => typeof value === "number"
  ) as NotificationType[];

  // Toggle notification type selection
  const toggleNotificationType = (type: NotificationType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((t) => t !== type);
      } else {
        return [...prev, type];
      }
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleNotificationPress = async (notification: Notification) => {
    // Navigate to notification detail screen
    router.push(`/notification/${notification.id}`);
  };

  const handleMarkAllAsRead = async () => {
    if (!user?.user_id) return;

    try {
      await markAllAsRead.mutateAsync(user.user_id);
      showSuccessToast("Success", "All notifications marked as read");
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const getNotificationIcon = (
    type: NotificationType
  ): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case NotificationType.NEW_ORDER:
        return "bag-add";
      case NotificationType.ORDER_UPDATE:
        return "checkmark-circle";
      case NotificationType.CHAT_MESSAGE:
        return "chatbubble";
      case NotificationType.PAYMENT_UPDATE:
        return "card";
      case NotificationType.STORE_UPDATE:
        return "storefront";
      case NotificationType.SYSTEM_ANNOUNCEMENT:
        return "megaphone";
      default:
        return "notifications";
    }
  };

  const getNotificationColor = (type: NotificationType): string => {
    switch (type) {
      case NotificationType.NEW_ORDER:
        return "#10B981";
      case NotificationType.ORDER_UPDATE:
        return "#3B82F6";
      case NotificationType.CHAT_MESSAGE:
        return "#8B5CF6";
      case NotificationType.PAYMENT_UPDATE:
        return "#F59E0B";
      case NotificationType.STORE_UPDATE:
        return "#EF4444";
      case NotificationType.SYSTEM_ANNOUNCEMENT:
        return "#6B7280";
      default:
        return colors.tint;
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString();
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const isUnread = item.status === NotificationStatus.UNREAD;
    const iconName = getNotificationIcon(item.type);
    const iconColor = getNotificationColor(item.type);

    return (
      <TouchableOpacity
        onPress={() => handleNotificationPress(item)}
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
                {item.title}
              </Text>
              <Text className="text-xs" style={{ color: colors.textSecondary }}>
                {formatTimeAgo(item.created_at)}
              </Text>
            </View>

            <Text
              className="text-sm leading-5"
              style={{ color: colors.textSecondary }}
              numberOfLines={2}
            >
              {item.body}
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
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view notifications</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>

            <View className="flex-row items-center">
              <ThemedText type="subtitle" className="mr-2">
                Notifications
              </ThemedText>
              <NotificationBadge size="small" />
            </View>
          </View>
          <View className="flex-row items-center gap-3">
            <TouchableOpacity
              onPress={handleMarkAllAsRead}
              disabled={markAllAsRead.isPending}
            >
              <ThemedText className="text-orange-500 font-medium">
                Mark All Read
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/profile/notifications")}
            >
              <Ionicons name="settings" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View className="border-b border-gray-200 dark:border-gray-700">
          {/* All/Unread Filter */}
          <View className="flex-row px-4 py-3">
            <TouchableOpacity
              onPress={() => setFilter("all")}
              className={`px-4 py-2 rounded-full mr-3 ${
                filter === "all"
                  ? "bg-orange-500"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              <Text
                className={`font-medium ${
                  filter === "all"
                    ? "text-white"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                All
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setFilter("unread")}
              className={`px-4 py-2 rounded-full ${
                filter === "unread"
                  ? "bg-orange-500"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              <Text
                className={`font-medium ${
                  filter === "unread"
                    ? "text-white"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                Unread
              </Text>
            </TouchableOpacity>
          </View>

          {/* Notification Type Filters */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="px-4 pb-3"
            contentContainerStyle={{ gap: 8 }}
          >
            {allNotificationTypes.map((type) => {
              const isSelected = selectedTypes.includes(type);
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => toggleNotificationType(type)}
                  className={`px-4 py-2 rounded-full border ${
                    isSelected
                      ? "bg-blue-500 border-blue-500"
                      : "bg-transparent border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      isSelected
                        ? "text-white"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {getNotificationTypeLabel(type)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Notifications List */}
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        ) : notifications.length === 0 ? (
          <View className="flex-1 justify-center items-center px-8">
            <Ionicons
              name="notifications-outline"
              size={64}
              color={colors.textSecondary}
            />
            <ThemedText className="text-center mt-4 text-lg font-medium">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications"}
            </ThemedText>
            <ThemedText className="text-center mt-2 opacity-70">
              {filter === "unread"
                ? "All caught up! New notifications will appear here."
                : "You'll receive notifications for orders, messages, and updates here."}
            </ThemedText>
          </View>
        ) : (
          <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[colors.tint]}
                tintColor={colors.tint}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
