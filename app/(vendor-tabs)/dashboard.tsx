import { ChatNotificationBadge } from "@/components/ChatNotificationBadge";
import NotificationBadge from "@/components/NotificationBadge";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StatCardsSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import {
  ListSkeleton,
  VendorOrderCardSkeleton,
} from "@/components/ui/Skeleton/ListSkeletons";
import { withVendorAuth } from "@/components/withAuth";
import { Colors } from "@/constants/Colors";
import { getOrderStatusLabel, getStatusColor } from "@/helpers/orderHelpers";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useNotificationPreferences } from "@/hooks/useNotifications";
import {
  usePendingOrders,
  useUpdateOrderStatus,
  useVendorDashboardStats,
} from "@/hooks/useOrders";
import { useStoreByUser } from "@/hooks/useStores";
import { NotificationType, OrderStatus } from "@/models/enums";
import { OrderWithDetails } from "@/models/ordersModels";
import { notificationService } from "@/utils/notificationService";
import { realtimeService } from "@/utils/realtimeService";
import { testNotifications } from "@/utils/testNotifications";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

function VendorDashboard() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [refreshing, setRefreshing] = useState(false);

  // Hooks for data fetching
  const {
    data: dashboardStats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useVendorDashboardStats(user?.user_id || "");

  const {
    data: pendingOrders = [],
    isLoading: ordersLoading,
    refetch: refetchOrders,
  } = usePendingOrders(user?.user_id || "");

  const { data: notificationPreferences } = useNotificationPreferences(
    user?.user_id || ""
  );

  const { data: store, isLoading: storeLoading } = useStoreByUser(
    user?.user_id || ""
  );

  const updateOrderStatus = useUpdateOrderStatus();

  // Play notification with haptic feedback
  const playNotification = useCallback(async () => {
    if (
      notificationPreferences?.push_notifications &&
      notificationPreferences?.vibration_enabled
    ) {
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (error) {
        console.log("Haptic feedback failed:", error);
      }
    }
  }, [notificationPreferences]);

  // Set up real-time order subscription (UI side effects only;
  // data refresh is handled by query invalidations inside
  // usePendingOrders / useVendorDashboardStats)
  useEffect(() => {
    if (!user?.user_id) return;

    const unsubscribe = realtimeService.subscribeToVendorOrders(
      user.user_id,
      (payload) => {
        if (payload.eventType === "INSERT") {
          console.log("New order received:", payload);
          playNotification();

          // Show in-app notification
          notificationService.showInAppNotification({
            id: `order-${payload.new.id}`,
            type: NotificationType.NEW_ORDER,
            title: "New Order Received!",
            body: `Order #${payload.new.id.slice(-6)} - ₹${payload.new.total_amount}`,
            timestamp: new Date().toISOString(),
            data: { order_id: payload.new.id },
            onPress: () => router.push(`/order/${payload.new.id}`),
            autoHide: true,
            duration: 5000,
          });
        } else if (
          payload.eventType === "UPDATE" &&
          payload.old.order_status !== payload.new.order_status
        ) {
          console.log("Order updated:", payload);

          notificationService.showInAppNotification({
            id: `order-update-${payload.new.id}`,
            type: NotificationType.ORDER_UPDATE,
            title: "Order Status Updated",
            body: `Order #${payload.new.id.slice(-6)} is now ${getOrderStatusLabel(payload.new.order_status)}`,
            timestamp: new Date().toISOString(),
            data: { order_id: payload.new.id },
            onPress: () => router.push(`/order/${payload.new.id}`),
            autoHide: true,
            duration: 4000,
          });
        }
      }
    );

    return unsubscribe;
  }, [user?.user_id, playNotification]);

  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchOrders()]);
    setRefreshing(false);
  };

  // Handle order status update
  const handleOrderStatusUpdate = async (
    orderId: string,
    status: OrderStatus,
    notes?: string
  ) => {
    try {
      await updateOrderStatus.mutateAsync({
        orderId,
        data: { status, notes },
      });

      Toast.show({
        type: "success",
        text1: "Order Updated",
        text2: `Order status changed to ${getOrderStatusLabel(status)}`,
      });

      // Refresh data after update
      refetchOrders();
      refetchStats();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Update Failed",
        text2: "Failed to update order status",
      });
    }
  };

  // Handle order actions with confirmation
  const handleOrderAction = (order: OrderWithDetails, action: OrderStatus) => {
    Alert.alert(
      `${getOrderStatusLabel(action)} Order`,
      `Are you sure you want to ${getOrderStatusLabel(action)} this order?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => handleOrderStatusUpdate(order.id, action),
        },
      ]
    );
  };

  // Navigate to order details
  const navigateToOrderDetails = (orderId: string) => {
    router.push(`/order/${orderId}`);
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView
          className="flex-1"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Header */}
          <View className="p-4 pb-2">
            <View className="flex-row justify-between items-center mb-4">
              <View>
                <ThemedText className="text-2xl font-bold">
                  Dashboard
                </ThemedText>
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Welcome back, {user?.first_name ?? ""}
                </ThemedText>
              </View>
              <View className="flex-row items-center gap-3">
                <TouchableOpacity
                  onPress={() => router.push("/notifications")}
                  className="p-2 rounded-full relative"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons
                    name="notifications"
                    size={24}
                    color={colors.text}
                  />
                  <View className="absolute -top-1 -right-1">
                    <NotificationBadge size="small" />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => router.push("/chat")}
                  className="p-2 rounded-full relative"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons
                    name="chatbubbles-outline"
                    size={24}
                    color={colors.text}
                  />
                  <View className="absolute -top-1 -right-1">
                    <ChatNotificationBadge size="small" />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    router.push("/profile/notification-preferences")
                  }
                  className="p-2 rounded-full"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons name="settings" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {!storeLoading && store === null && (
            <View className="px-4 mb-6">
              <View className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                <ThemedText className="text-yellow-800 dark:text-yellow-200 font-semibold mb-2 text-center">
                  Store Setup Required
                </ThemedText>
                <ThemedText className="text-yellow-600 dark:text-yellow-300 text-sm text-center mb-3">
                  Complete your store setup to start receiving orders
                </ThemedText>
                <TouchableOpacity
                  onPress={() => router.push("/vendor/store-info")}
                  className="bg-yellow-600 dark:bg-yellow-500 px-4 py-2 rounded-lg"
                >
                  <ThemedText className="text-white font-semibold text-center">
                    Setup Store Now
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Stats Overview */}
          <View className="px-4 mb-6">
            <ThemedText className="text-lg font-semibold mb-3">
              Today&apos;s Overview
            </ThemedText>

            {statsLoading ? (
              <StatCardsSkeleton />
            ) : (
              <View className="flex-row flex-wrap gap-3">
                <StatsCard
                  title="Orders"
                  value={dashboardStats?.today.total_orders || 0}
                  icon="receipt"
                  color={colors.tint}
                />
                <StatsCard
                  title="Revenue"
                  value={`₹${(dashboardStats?.today.total_revenue || 0).toFixed(2)}`}
                  icon="cash"
                  color="#10B981"
                />
                <StatsCard
                  title="Pending"
                  value={dashboardStats?.today.pending_orders || 0}
                  icon="time"
                  color="#F59E0B"
                />
                <StatsCard
                  title="Avg Order"
                  value={`₹${(dashboardStats?.today.average_order_value || 0).toFixed(2)}`}
                  icon="trending-up"
                  color="#8B5CF6"
                />
              </View>
            )}
          </View>

          {/* Pending Orders */}
          <View className="px-4 mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <ThemedText className="text-lg font-semibold">
                Pending Orders ({pendingOrders.length})
              </ThemedText>
              {pendingOrders.length > 0 && (
                <TouchableOpacity
                  onPress={() => router.push("/(vendor-tabs)/orders")}
                  className="px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.tint }}
                >
                  <Text className="text-white text-sm font-medium">
                    View All
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {ordersLoading ? (
              <ListSkeleton
                itemCount={3}
                renderItem={() => <VendorOrderCardSkeleton />}
              />
            ) : pendingOrders.length === 0 ? (
              <View
                className="p-6 rounded-lg items-center"
                style={{ backgroundColor: colors.surface }}
              >
                <Ionicons
                  name="checkmark-circle"
                  size={48}
                  color={colors.text}
                />
                <ThemedText className="text-center mt-2 font-medium">
                  No pending orders
                </ThemedText>
                <ThemedText className="text-center text-gray-600 dark:text-gray-400">
                  All caught up! New orders will appear here.
                </ThemedText>
              </View>
            ) : (
              <View className="gap-y-3">
                {pendingOrders.slice(0, 3).map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusUpdate={handleOrderAction}
                    onViewDetails={navigateToOrderDetails}
                    colors={colors}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Quick Actions */}
          <View className="px-4 mb-6">
            <ThemedText className="text-lg font-semibold mb-3">
              Quick Actions
            </ThemedText>

            <View className="flex-row flex-wrap gap-3">
              <QuickActionButton
                title="Manage Menu"
                icon="restaurant"
                onPress={() => router.push("/(vendor-tabs)/menu")}
                colors={colors}
              />
              <QuickActionButton
                title="View Orders"
                icon="list"
                onPress={() => router.push("/(vendor-tabs)/orders")}
                colors={colors}
              />
              <QuickActionButton
                title="Store Profile"
                icon="storefront"
                onPress={() => router.push("/(vendor-tabs)/profile")}
                colors={colors}
              />
              <QuickActionButton
                title="Analytics"
                icon="analytics"
                onPress={() => router.push("/analytics/earnings")}
                colors={colors}
              />
              <QuickActionButton
                title="Test Notifications"
                icon="notifications"
                onPress={() => testNotifications.showTestOrderNotification()}
                colors={colors}
              />
            </View>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

// Stats Card Component
function StatsCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View
      className="flex-1 min-w-[140px] p-4 rounded-lg"
      style={{ backgroundColor: colors.surface }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text className="text-2xl font-bold" style={{ color: colors.text }}>
        {value}
      </Text>
      <Text className="text-sm" style={{ color: colors.textSecondary }}>
        {title}
      </Text>
    </View>
  );
}

// Order Card Component
export function OrderCard({
  order,
  onStatusUpdate,
  onViewDetails,
  colors,
}: {
  order: OrderWithDetails;
  onStatusUpdate: (order: OrderWithDetails, status: OrderStatus) => void;
  onViewDetails: (orderId: string) => void;
  colors: any;
}) {
  const timeAgo = new Date(order.created_at).toLocaleTimeString();
  const itemsCount = order.items?.length || 0;

  return (
    <TouchableOpacity
      onPress={() => onViewDetails(order.id)}
      className="p-4 rounded-lg border"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text
            className="font-semibold text-base"
            style={{ color: colors.text }}
          >
            Order #{order.id.slice(-6)}
          </Text>
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            {order.buyer?.first_name} {order.buyer?.last_name} • {timeAgo}
          </Text>
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            {itemsCount} item{itemsCount !== 1 ? "s" : ""} • ₹
            {order.total_amount.toFixed(2)}
          </Text>
        </View>
        <View
          className="px-2 py-1 rounded-full"
          style={{ backgroundColor: getStatusColor(order.order_status) }}
        >
          <Text className="text-xs font-medium text-white">
            {getOrderStatusLabel(order.order_status)}
          </Text>
        </View>
      </View>

      {order.order_status === OrderStatus.INITIATED && (
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => onStatusUpdate(order, OrderStatus.CONFIRMED)}
            className="flex-1 py-2 px-3 rounded-lg"
            style={{ backgroundColor: "#10B981" }}
          >
            <Text className="text-white text-center font-medium">Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onStatusUpdate(order, OrderStatus.REJECTED)}
            className="flex-1 py-2 px-3 rounded-lg"
            style={{ backgroundColor: "#EF4444" }}
          >
            <Text className="text-white text-center font-medium">Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

// Quick Action Button Component
function QuickActionButton({
  title,
  icon,
  onPress,
  colors,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  colors: any;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 min-w-[140px] p-4 rounded-lg items-center"
      style={{ backgroundColor: colors.surface }}
    >
      <Ionicons name={icon} size={32} color={colors.tint} />
      <Text
        className="mt-2 text-sm font-medium text-center"
        style={{ color: colors.text }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default withVendorAuth(VendorDashboard);
