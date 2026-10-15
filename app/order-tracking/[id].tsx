import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import { getOrderStatusLabel } from "@/helpers/orderHelpers";
import { useCancelOrder, useCurrentUser, useOrder } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OrderStatus } from "@/models/enums";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const statusConfig = {
  initiated: {
    icon: "receipt-outline",
    color: "#6B7280",
    label: "Order Placed",
  },
  confirmed: {
    icon: "checkmark-circle-outline",
    color: "#3B82F6",
    label: "Confirmed",
  },
  preparing: {
    icon: "restaurant-outline",
    color: "#F59E0B",
    label: "Preparing",
  },
  out_for_delivery: {
    icon: "bicycle-outline",
    color: "#8B5CF6",
    label: "Out for Delivery",
  },
  delivered: {
    icon: "checkmark-done-circle-outline",
    color: "#10B981",
    label: "Delivered",
  },
  cancelled: {
    icon: "close-circle-outline",
    color: "#EF4444",
    label: "Cancelled",
  },
};

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams();
  const orderId = Array.isArray(id) ? id[0] : id;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data } = useCurrentUser();
  const user = data?.user;

  const {
    data: orderDetails,
    isLoading,
    error,
    refetch,
  } = useOrder(orderId || "");
  const { mutateAsync: cancelOrder, isPending: isCancelling } =
    useCancelOrder();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCopyOrderId = async () => {
    if (orderDetails?.id) {
      const { setString } = await import("@/utils/clipboardUtils");
      const success = await setString(orderDetails.id);
      if (success) {
        showSuccessToast("Copied", "Order ID copied to clipboard");
      } else {
        showErrorToast("Error", "Could not copy to clipboard");
      }
    }
  };

  const handleCallVendor = () => {
    if (!orderDetails?.seller?.phone_no) {
      showErrorToast("Error", "Vendor phone number not available");
      return;
    }

    Alert.alert(
      "Call Vendor",
      `Do you want to call ${orderDetails.store?.name || "the vendor"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Call",
          onPress: () => {
            if (orderDetails.seller?.phone_no) {
              Linking.openURL(`tel:${orderDetails.seller.phone_no}`);
            }
          },
        },
      ]
    );
  };

  const handleCancelOrder = async () => {
    if (!orderDetails) return;

    if (
      orderDetails.order_status === OrderStatus.DELIVERED ||
      orderDetails.order_status === OrderStatus.CANCELLED
    ) {
      showErrorToast("Error", "Cannot cancel this order");
      return;
    }

    Alert.alert("Cancel Order", "Are you sure you want to cancel this order?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelOrder({
              orderId: orderDetails.id,
              reason: "Cancelled by customer",
            });
            showSuccessToast("Success", "Order cancelled successfully");
          } catch (error) {
            showErrorToast("Error", "Failed to cancel order");
          }
        },
      },
    ]);
  };

  const getStatusIndex = (status: OrderStatus) => {
    const statusOrder = [
      OrderStatus.INITIATED,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING,
      OrderStatus.OUT_FOR_DELIVERY,
      OrderStatus.DELIVERED,
    ];
    return statusOrder.indexOf(status);
  };

  const currentStatusIndex = orderDetails
    ? getStatusIndex(orderDetails.order_status)
    : -1;

  const renderStatusStep = (
    status: keyof typeof statusConfig,
    index: number
  ) => {
    if (!orderDetails) return null;

    const config = statusConfig[status];
    const isCompleted = index <= currentStatusIndex;
    const isCurrent = index === currentStatusIndex;
    const isCancelled = orderDetails.order_status === OrderStatus.CANCELLED;

    return (
      <View key={status} className="flex-row items-center mb-6">
        <View className="items-center mr-4">
          <View
            className={`w-12 h-12 rounded-full items-center justify-center ${
              isCancelled && status !== "cancelled"
                ? "bg-gray-200 dark:bg-gray-700"
                : isCompleted || isCurrent
                  ? "bg-primary-500"
                  : "bg-gray-200 dark:bg-gray-700"
            }`}
          >
            <Ionicons
              name={config.icon as any}
              size={24}
              color={
                isCancelled && status !== "cancelled"
                  ? "#9CA3AF"
                  : isCompleted || isCurrent
                    ? "white"
                    : "#9CA3AF"
              }
            />
          </View>

          {index < Object.keys(statusConfig).length - 2 && (
            <View
              className={`w-0.5 h-8 mt-2 ${
                isCompleted && !isCancelled
                  ? "bg-primary-500"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            />
          )}
        </View>

        <View className="flex-1">
          <ThemedText
            type="defaultSemiBold"
            className={`mb-1 ${
              isCancelled && status !== "cancelled" ? "opacity-50" : ""
            }`}
          >
            {config.label}
          </ThemedText>

          {(() => {
            const statusKey = status.toUpperCase().replace(/_/g, "_");
            const statusHistory = orderDetails.status_history?.find(
              (s: any) =>
                s.status === OrderStatus[statusKey as keyof typeof OrderStatus]
            );

            if (!statusHistory) return null;

            return (
              <View>
                <ThemedText
                  className={`text-sm opacity-70 ${
                    isCancelled && status !== "cancelled" ? "opacity-30" : ""
                  }`}
                >
                  {new Date(statusHistory.created_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </ThemedText>
                {statusHistory.notes && (
                  <ThemedText
                    className={`text-xs opacity-60 mt-1 ${
                      isCancelled && status !== "cancelled" ? "opacity-30" : ""
                    }`}
                  >
                    {statusHistory.notes}
                  </ThemedText>
                )}
              </View>
            );
          })()}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {/* Header — mirrors the hydrated header, minus the query-derived
              order-id/copy row and the call-vendor action. */}
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center">
              <TouchableOpacity onPress={() => router.back()} className="mr-4">
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <ThemedText type="title">Track Order</ThemedText>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Status Card */}
            <View className="px-4 py-6">
              <ThemedView className="rounded-2xl p-6 mb-6">
                <Shimmer width="40%" height={20} style={{ marginBottom: 16 }} />
                <Shimmer width="100%" height={8} borderRadius={4} style={{ marginBottom: 16 }} />
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} className="flex-row items-center py-2 gap-3">
                    <Shimmer width={32} height={32} circle />
                    <View className="flex-1 gap-1">
                      <Shimmer width="50%" height={14} />
                      <Shimmer width="70%" height={12} />
                    </View>
                  </View>
                ))}
              </ThemedView>
            </View>
            {/* Store Card with item rows */}
            <View className="px-4">
              <ThemedView className="rounded-2xl p-4">
                <Shimmer width="50%" height={16} style={{ marginBottom: 12 }} />
                {[0, 1, 2].map((i) => (
                  <View key={i} className="flex-row items-center py-2 gap-3">
                    <Shimmer width={40} height={40} borderRadius={8} />
                    <View className="flex-1 gap-1">
                      <Shimmer width="60%" height={14} />
                      <Shimmer width="40%" height={12} />
                    </View>
                    <Shimmer width={48} height={14} />
                  </View>
                ))}
              </ThemedView>
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error || !orderDetails) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <View className="px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mb-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons
              name="alert-circle-outline"
              size={64}
              color={colors.text}
            />
            <ThemedText type="subtitle" className="mt-4 text-center">
              Order Not Found
            </ThemedText>
            <ThemedText className="mt-2 text-center opacity-70">
              The order you're looking for doesn't exist or has been removed.
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.back()}
              className="mt-6 bg-primary-500 px-6 py-3 rounded-2xl"
            >
              <ThemedText className="text-white font-medium">
                Go Back
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View>
              <ThemedText type="title">Track Order</ThemedText>
              <View className="flex-row items-center">
                <ThemedText className="text-sm opacity-70">
                  #{orderDetails.id.substring(0, 8)}
                </ThemedText>
                <TouchableOpacity
                  onPress={handleCopyOrderId}
                  className="ml-2 p-1"
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="copy-outline"
                    size={16}
                    color={colors.text}
                    style={{ opacity: 0.7 }}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity onPress={handleCallVendor}>
            <Ionicons name="call-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Order Status Card */}
          <View className="px-4 py-6">
            <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 mb-6">
              <View className="flex-row items-center justify-between mb-4">
                <ThemedText type="subtitle">Order Status</ThemedText>
                <View
                  className={`px-3 py-1 rounded-full ${
                    orderDetails.order_status === OrderStatus.DELIVERED
                      ? "bg-green-100 dark:bg-green-900/30"
                      : orderDetails.order_status === OrderStatus.CANCELLED
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-blue-100 dark:bg-blue-900/30"
                  }`}
                >
                  <ThemedText
                    className={`text-sm font-medium ${
                      orderDetails.order_status === OrderStatus.DELIVERED
                        ? "text-green-600 dark:text-green-400"
                        : orderDetails.order_status === OrderStatus.CANCELLED
                          ? "text-red-600 dark:text-red-400"
                          : "text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {getOrderStatusLabel(orderDetails.order_status)}
                  </ThemedText>
                </View>
              </View>

              {orderDetails.estimated_delivery_time && (
                <ThemedText className="opacity-70 mb-4">
                  Estimated delivery: {orderDetails.estimated_delivery_time}
                </ThemedText>
              )}

              {/* Status Timeline */}
              <View className="mt-4">
                {(
                  [
                    "initiated",
                    "confirmed",
                    "preparing",
                    "out_for_delivery",
                    "delivered",
                  ] as const
                ).map((status, index) => renderStatusStep(status, index))}

                {orderDetails.order_status === OrderStatus.CANCELLED &&
                  renderStatusStep("cancelled", 999)}
              </View>
            </ThemedView>
          </View>

          {/* Order Items */}
          <View className="px-4 pb-6">
            <ThemedText type="subtitle" className="mb-4">
              Order Items
            </ThemedText>

            <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center justify-between mb-4">
                <ThemedText type="defaultSemiBold">
                  {orderDetails.store?.name || "Store"}
                </ThemedText>
                <TouchableOpacity onPress={handleCallVendor}>
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              {orderDetails.items?.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.7}
                  onPress={() => router.push(`/product/${item.product_id}`)}
                  className={`flex-row items-center py-3 gap-3 ${
                    index < (orderDetails.items?.length || 0) - 1
                      ? "border-b border-gray-200 dark:border-gray-700"
                      : ""
                  }`}
                >
                  <Image
                    source={{
                      uri:
                        item.product?.product_images?.[0] ||
                        "https://via.placeholder.com/50",
                    }}
                    style={{ width: 50, height: 50, borderRadius: 10 }}
                    contentFit="cover"
                  />

                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold" className="mb-1">
                      {item.product?.name || "Product"}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Qty: {item.quantity}
                    </ThemedText>
                  </View>

                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{item.unit_price}
                  </ThemedText>
                </TouchableOpacity>
              )) || (
                <ThemedText className="opacity-70 text-center py-4">
                  No items in this order
                </ThemedText>
              )}

              <View className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <View className="flex-row justify-between">
                  <ThemedText type="defaultSemiBold">Total Amount</ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{orderDetails.total_amount}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          </View>

          {/* Payment Details */}
          <View className="px-4 pb-6">
            <ThemedText type="subtitle" className="mb-4">
              Payment Details
            </ThemedText>

            <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-6">
              <View className="gap-3">
                <View className="flex-row justify-between">
                  <ThemedText className="opacity-70">Subtotal</ThemedText>
                  <ThemedText className="font-medium">₹{orderDetails.subtotal?.toFixed(2) || "0.00"}</ThemedText>
                </View>
                <View className="flex-row justify-between">
                  <ThemedText className="opacity-70">Delivery Fee</ThemedText>
                  <ThemedText className="font-medium">₹{orderDetails.delivery_fee?.toFixed(2) || "0.00"}</ThemedText>
                </View>
                <View className="flex-row justify-between">
                  <ThemedText className="opacity-70">Tax</ThemedText>
                  <ThemedText className="font-medium">₹{orderDetails.tax_amount?.toFixed(2) || "0.00"}</ThemedText>
                </View>
                <View className="flex-row justify-between border-t border-gray-200 dark:border-gray-700 pt-3">
                  <ThemedText type="defaultSemiBold">Total</ThemedText>
                  <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>₹{orderDetails.total_amount?.toFixed(2) || "0.00"}</ThemedText>
                </View>
              </View>
            </ThemedView>

            {/* Store Info */}
            <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 mb-6">
              <View className="flex-row items-center mb-4">
                {orderDetails.store?.store_image && (
                  <Image
                    source={{ uri: orderDetails.store.store_image }}
                    style={{ width: 48, height: 48, borderRadius: 8 }}
                    className="mr-3"
                    contentFit="cover"
                  />
                )}
                <View className="flex-1">
                  <ThemedText type="defaultSemiBold">{orderDetails.store?.name || "Store"}</ThemedText>
                  <ThemedText className="text-sm opacity-70">{orderDetails.store?.address || "Address not available"}</ThemedText>
                </View>
                <TouchableOpacity onPress={handleCallVendor}>
                  <Ionicons name="call-outline" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <View className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="location-outline" size={20} color={colors.primary} style={{ marginRight: 12 }} />
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold" className="mb-1">Delivery Address</ThemedText>
                    <ThemedText className="opacity-70">
                      {orderDetails.delivery_address?.full_address ||
                        orderDetails.delivery_address?.address_name ||
                        "Address not provided"}
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-center">
                  <Ionicons name="card-outline" size={20} color={colors.primary} style={{ marginRight: 12 }} />
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold" className="mb-1">Payment Method</ThemedText>
                    <ThemedText className="opacity-70">Cash on Delivery</ThemedText>
                  </View>
                </View>
              </View>
            </ThemedView>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        {orderDetails.order_status !== OrderStatus.DELIVERED &&
          orderDetails.order_status !== OrderStatus.CANCELLED && (
            <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <View className="flex-row gap-x-3">
                <TouchableOpacity
                  onPress={handleCallVendor}
                  className="flex-1 border border-primary-500 py-3 rounded-2xl"
                >
                  <ThemedText
                    className="text-center font-medium"
                    style={{ color: colors.primary }}
                  >
                    Call Vendor
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleCancelOrder}
                  disabled={isCancelling}
                  className={`flex-1 py-3 rounded-2xl ${
                    isCancelling ? "bg-red-300" : "bg-red-500"
                  }`}
                >
                  <ThemedText className="text-white text-center font-medium">
                    {isCancelling ? "Cancelling..." : "Cancel Order"}
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}
      </ThemedView>
    </SafeAreaView>
  );
}
