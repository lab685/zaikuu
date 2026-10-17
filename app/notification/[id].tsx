// ==================================================================
// NOTIFICATION DETAIL SCREEN
// ==================================================================

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useNotificationById,
  useUpdateNotification,
} from "@/hooks/useNotifications";
import {
  NotificationStatus,
  NotificationType,
  NotificationTypeLabels,
  OrderStatus,
  OrderStatusLabels,
  UserType,
} from "@/models/enums";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const {
    data: notification,
    isLoading,
    error,
  } = useNotificationById(id || "", user?.user_id || "");
  const updateNotification = useUpdateNotification();

  // Mark as read when viewing
  useEffect(() => {
    if (
      notification &&
      notification.status === NotificationStatus.UNREAD &&
      user?.user_id
    ) {
      updateNotification.mutate({
        notificationId: notification.id,
        userId: user.user_id,
        data: { status: NotificationStatus.READ },
      });
    }
  }, [notification, updateNotification, user?.user_id]);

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
      case NotificationType.REVIEW_RECEIVED:
        return "star";
      case NotificationType.PROMOTION:
        return "pricetag";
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
      case NotificationType.REVIEW_RECEIVED:
        return "#FBBF24";
      case NotificationType.PROMOTION:
        return "#EC4899";
      default:
        return colors.tint;
    }
  };

  const handleAction = () => {
    if (!notification) return;

    const data = notification.data || {};

    const effectiveType =
      data.kind === "status_update"
        ? NotificationType.ORDER_UPDATE
        : data.kind === "review"
          ? NotificationType.REVIEW_RECEIVED
          : notification.type;

    switch (effectiveType) {
      case NotificationType.NEW_ORDER:
      case NotificationType.ORDER_UPDATE:
        if (data.order_id) {
          if (user?.user_type === UserType.VENDOR) {
            router.push(`/order/${data.order_id}`);
          } else {
            router.push(`/order-tracking/${data.order_id}`);
          }
        }
        break;

      case NotificationType.CHAT_MESSAGE:
        if (data.order_id) {
          router.push(`/chat/${data.order_id}`);
        } else if (data.chat_room_id) {
          router.push("/chat");
        } else if (data.ticket_id) {
          router.push(`/support/chat?ticket_id=${data.ticket_id}`);
        }
        break;

      case NotificationType.STORE_UPDATE:
        if (data.store_id) {
          router.push(`/vendor/${data.store_id}`);
        }
        break;

      case NotificationType.REVIEW_RECEIVED:
        if (data.product_id) {
          router.push(`/product/${data.product_id}`);
        } else if (data.store_id) {
          router.push(`/vendor/${data.store_id}`);
        }
        break;

      case NotificationType.PROMOTION:
        if (data.store_id) {
          router.push(`/vendor/${data.store_id}`);
        }
        break;

      default:
        // No specific action
        break;
    }
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {/* Header */}
          <View
            className="flex-row items-center justify-between px-4 py-4 border-b"
            style={{ borderColor: colors.border }}
          >
            <View className="flex-row items-center">
              <Shimmer
                width={24}
                height={24}
                circle
                style={{ marginRight: 16 }}
              />
              <Shimmer width={100} height={18} />
            </View>
          </View>
          <ScrollView className="flex-1">
            {/* Icon and Type */}
            <View className="items-center py-8 px-4">
              <Shimmer
                width={80}
                height={80}
                circle
                style={{ marginBottom: 16 }}
              />
              <Shimmer width={90} height={28} borderRadius={999} />
            </View>
            {/* Content */}
            <View className="px-6">
              <Shimmer
                width="80%"
                height={24}
                style={{ marginBottom: 16, alignSelf: "center" }}
              />
              <Shimmer width="100%" height={12} style={{ marginBottom: 6 }} />
              <Shimmer width="95%" height={12} style={{ marginBottom: 6 }} />
              <Shimmer width="80%" height={12} style={{ marginBottom: 24 }} />
              <View
                className="p-4 rounded-lg mb-6"
                style={{ backgroundColor: colors.surface }}
              >
                <Shimmer width="60%" height={12} style={{ marginBottom: 12 }} />
                <Shimmer width="70%" height={12} />
              </View>
              <Shimmer width="100%" height={48} borderRadius={8} />
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error || !notification) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1">
          {/* Header */}
          <View
            className="flex-row items-center px-4 py-4 border-b"
            style={{ borderColor: colors.border }}
          >
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="subtitle">Notification</ThemedText>
          </View>

          {/* Error State */}
          <View className="flex-1 justify-center items-center px-8">
            <Ionicons
              name="alert-circle-outline"
              size={64}
              color={colors.textSecondary}
            />
            <ThemedText className="text-center mt-4 text-lg font-medium">
              Notification Not Found
            </ThemedText>
            <ThemedText className="text-center mt-2 opacity-70">
              This notification may have been deleted or you don&apos;t have
              permission to view it.
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.back()}
              className="mt-6 px-6 py-3 rounded-lg"
              style={{ backgroundColor: colors.tint }}
            >
              <Text className="text-white font-medium">Go Back</Text>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const iconName = getNotificationIcon(notification.type);
  const iconColor = getNotificationColor(notification.type);
  const hasAction =
    notification.data?.order_id ||
    notification.data?.chat_room_id ||
    notification.data?.store_id ||
    notification.data?.product_id ||
    notification.data?.ticket_id;

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 py-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="subtitle">Notification</ThemedText>
          </View>
        </View>

        <ScrollView className="flex-1">
          {/* Icon and Type */}
          <View className="items-center py-8 px-4">
            <View
              className="w-20 h-20 rounded-full items-center justify-center mb-4"
              style={{ backgroundColor: iconColor + "20" }}
            >
              <Ionicons name={iconName} size={40} color={iconColor} />
            </View>
            <View
              className="px-4 py-2 rounded-full"
              style={{ backgroundColor: iconColor + "20" }}
            >
              <Text
                className="text-sm font-medium"
                style={{ color: iconColor }}
              >
                {NotificationTypeLabels[notification.type]}
              </Text>
            </View>
          </View>

          {/* Content */}
          <View className="px-6">
            {/* Title */}
            <ThemedText className="text-2xl font-bold mb-4 text-center">
              {notification.title}
            </ThemedText>

            {/* Body */}
            <ThemedText className="text-base leading-6 mb-6 text-center opacity-80">
              {notification.body}
            </ThemedText>

            {/* Metadata */}
            <View
              className="p-4 rounded-lg mb-6"
              style={{ backgroundColor: colors.surface }}
            >
              <View className="flex-row items-center mb-3">
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={colors.textSecondary}
                />
                <ThemedText className="ml-3 opacity-70">
                  {formatDateTime(notification.created_at)}
                </ThemedText>
              </View>

              <View className="flex-row items-center">
                <Ionicons
                  name={
                    notification.status === NotificationStatus.UNREAD
                      ? "mail-unread-outline"
                      : "mail-open-outline"
                  }
                  size={20}
                  color={colors.textSecondary}
                />
                <ThemedText className="ml-3 opacity-70">
                  {notification.status === NotificationStatus.UNREAD
                    ? "Unread"
                    : notification.status === NotificationStatus.READ
                      ? "Read"
                      : "Archived"}
                </ThemedText>
              </View>
            </View>

            {/* Additional Data */}
            {notification.data && Object.keys(notification.data).length > 0 && (
              <View
                className="p-4 rounded-lg mb-6"
                style={{ backgroundColor: colors.surface }}
              >
                <ThemedText className="font-semibold mb-3">
                  Additional Information
                </ThemedText>
                {Object.entries(notification.data).map(([key, value]) => {
                  let displayValue: string;
                  if (typeof value === "object") {
                    displayValue = JSON.stringify(value);
                  } else if (
                    (key === "status" || key === "order_status") &&
                    typeof value === "number" &&
                    OrderStatusLabels[value as OrderStatus]
                  ) {
                    displayValue = OrderStatusLabels[value as OrderStatus];
                  } else {
                    displayValue = String(value);
                  }
                  return (
                    <View key={key} className="flex-row mb-2">
                      <ThemedText className="opacity-70 flex-1">
                        {key
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                        :
                      </ThemedText>
                      <ThemedText className="font-medium flex-1 text-right">
                        {displayValue}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Action Button */}
            {hasAction && (
              <TouchableOpacity
                onPress={handleAction}
                className="py-4 rounded-lg mb-6"
                style={{ backgroundColor: colors.tint }}
              >
                <Text className="text-white text-center font-semibold text-base">
                  View Details
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
