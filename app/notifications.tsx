import NotificationBadge from "@/components/NotificationBadge";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  ListSkeleton,
  MediaListRowSkeleton,
} from "@/components/ui/Skeleton/ListSkeletons";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useMarkAllNotificationsAsRead,
  useNotifications,
} from "@/hooks/useNotifications";
import { NotificationStatus } from "@/models/enums";
import { Notification } from "@/models/notificationsModels";
import { showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { NotificationItem } from "@/components/NotificationItem";

interface NotificationsScreenProps {
  /** Hidden on the student tab, where a back arrow would be meaningless. */
  showBackButton?: boolean;
  /**
   * Both edges by default because the screen is also pushed as a stack view
   * (vendor bell), where the bottom inset is needed. The student tab passes
   * ["top"]: the tab bar already covers that inset, and reserving it again
   * leaves an unpainted strip that renders as a black bar above the tab bar.
   */
  edges?: Edge[];
}

export default function NotificationsScreen({
  showBackButton = true,
  edges = ["top", "bottom"],
}: NotificationsScreenProps) {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const {
    data: notifications = [],
    isLoading,
    refetch,
  } = useNotifications(user?.user_id || "", {
    status: filter === "unread" ? NotificationStatus.UNREAD : undefined,
    sort_by: "created_at",
    sort_order: "desc",
  });

  const markAllAsRead = useMarkAllNotificationsAsRead();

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

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center px-4">
          <Ionicons
            name="notifications-outline"
            size={64}
            color={colors.text}
          />
          <ThemedText type="title" className="mt-4 mb-2 text-center">
            Sign in to view notifications
          </ThemedText>
          <ThemedText className="text-center opacity-70 mb-6">
            Please sign in to see order updates, promotions and alerts
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/auth/login")}
            className="bg-primary-500 px-8 py-3 rounded-2xl"
          >
            <ThemedText className="text-white font-semibold">
              Sign In
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={edges}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center gap-3">
            {showBackButton && (
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
            )}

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
              onPress={() => router.push("/profile/notification-preferences")}
            >
              <Ionicons name="settings" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View className="flex-row px-4 py-3 border-b border-gray-200 dark:border-gray-700">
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

        {/* Notifications List */}
        {isLoading ? (
          <View className="px-4 py-3">
            <ListSkeleton
              itemCount={6}
              renderItem={() => <MediaListRowSkeleton />}
            />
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
            renderItem={({ item }) => (
              <NotificationItem
                notification={item}
                onPress={handleNotificationPress}
              />
            )}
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
