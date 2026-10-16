import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import { getOrderStatusLabel } from "@/helpers/orderHelpers";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useOrder, useUpdateOrderStatus } from "@/hooks/useOrders";
import { OrderStatus, UserType } from "@/models/enums";
import { getUserTypeLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [updating, setUpdating] = useState(false);

  const { data: order, isLoading, refetch } = useOrder(id || "");
  const updateOrderStatus = useUpdateOrderStatus();

  // Handle order status update
  const handleStatusUpdate = async (status: OrderStatus, notes?: string) => {
    if (!order) return;

    setUpdating(true);
    try {
      await updateOrderStatus.mutateAsync({
        orderId: order.id,
        data: { status, notes },
      });

      Toast.show({
        type: "success",
        text1: "Order Updated",
        text2: `Order status changed to ${getOrderStatusLabel(status)}`,
      });

      refetch();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Update Failed",
        text2: "Failed to update order status",
      });
    } finally {
      setUpdating(false);
    }
  };

  // Handle order actions with confirmation
  const handleOrderAction = (action: OrderStatus) => {
    const actionText = getOrderStatusLabel(action);

    Alert.alert(
      `${actionText} Order`,
      `Are you sure you want to change this order to ${actionText}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => handleStatusUpdate(action),
        },
      ]
    );
  };

  // Handle phone call
  const handleCall = (phoneNumber?: string) => {
    if (phoneNumber) {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  // Get status color
  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.INITIATED:
        return "#F59E0B";
      case OrderStatus.CONFIRMED:
        return "#3B82F6";
      case OrderStatus.PREPARING:
        return "#8B5CF6";
      case OrderStatus.OUT_FOR_DELIVERY:
        return "#06B6D4";
      case OrderStatus.DELIVERED:
        return "#10B981";
      case OrderStatus.CANCELLED:
      case OrderStatus.REJECTED:
        return "#EF4444";
      default:
        return colors.textSecondary;
    }
  };

  // Get available actions based on current status
  const getAvailableActions = (currentStatus: OrderStatus) => {
    switch (currentStatus) {
      case OrderStatus.INITIATED:
        return [
          {
            status: OrderStatus.CONFIRMED,
            label: "Accept",
            color: "#10B981",
          },
          {
            status: OrderStatus.REJECTED,
            label: "Reject",
            color: "#EF4444",
          },
        ];
      case OrderStatus.CONFIRMED:
        return [
          {
            status: OrderStatus.PREPARING,
            label: "Start Preparing",
            color: "#8B5CF6",
          },
          {
            status: OrderStatus.CANCELLED,
            label: "Cancel",
            color: "#EF4444",
          },
        ];
      case OrderStatus.PREPARING:
        return [
          {
            status: OrderStatus.OUT_FOR_DELIVERY,
            label: "Out for Delivery",
            color: "#06B6D4",
          },
        ];
      case OrderStatus.OUT_FOR_DELIVERY:
        return [
          {
            status: OrderStatus.DELIVERED,
            label: "Mark Delivered",
            color: "#10B981",
          },
        ];
      default:
        return [];
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <ScrollView className="flex-1">
            {/* Header */}
            <View className="flex-row items-center p-4 border-b" style={{ borderColor: colors.border }}>
              <Shimmer width={24} height={24} circle style={{ marginRight: 16 }} />
              <View className="flex-1 gap-2">
                <Shimmer width="35%" height={20} />
                <Shimmer width="60%" height={14} />
              </View>
            </View>
            {/* Customer Information */}
            <View className="p-4 border-b" style={{ borderColor: colors.border }}>
              <Shimmer width="40%" height={18} style={{ marginBottom: 12 }} />
              <Shimmer width="50%" height={14} style={{ marginBottom: 6 }} />
              <Shimmer width="75%" height={14} />
            </View>
            {/* Delivery Address */}
            <View className="p-4 border-b" style={{ borderColor: colors.border }}>
              <Shimmer width="40%" height={18} style={{ marginBottom: 12 }} />
              <Shimmer width="50%" height={14} style={{ marginBottom: 6 }} />
              <Shimmer width="90%" height={14} />
            </View>
            {/* Order Items */}
            <View className="p-4 border-b" style={{ borderColor: colors.border }}>
              <Shimmer width="30%" height={18} style={{ marginBottom: 12 }} />
              {[0, 1].map((i) => (
                <View key={i} className="flex-row items-center py-3 gap-3">
                  <Shimmer width={48} height={48} borderRadius={8} />
                  <View className="flex-1 gap-2">
                    <Shimmer width="60%" height={14} />
                    <Shimmer width="40%" height={12} />
                  </View>
                  <Shimmer width={48} height={14} />
                </View>
              ))}
            </View>
            {/* Order Summary */}
            <View className="p-4 border-b" style={{ borderColor: colors.border }}>
              <Shimmer width="35%" height={18} style={{ marginBottom: 12 }} />
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="flex-row justify-between py-1">
                  <Shimmer width={80} height={14} />
                  <Shimmer width={60} height={14} />
                </View>
              ))}
            </View>
            {/* Status History */}
            <View className="p-4">
              <Shimmer width="35%" height={18} style={{ marginBottom: 12 }} />
              {[0, 1, 2].map((i) => (
                <View key={i} className="flex-row items-center py-2 gap-3">
                  <Shimmer width={12} height={12} circle />
                  <View className="flex-1 gap-1">
                    <Shimmer width="50%" height={14} />
                    <Shimmer width="70%" height={12} />
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1 justify-center items-center p-4">
          <Ionicons
            name="document-text-outline"
            size={64}
            color={colors.textSecondary}
          />
          <ThemedText className="text-xl font-semibold mt-4 mb-2">
            Order Not Found
          </ThemedText>
          <ThemedText className="text-center text-gray-600 dark:text-gray-400 mb-6">
            The order you&apos;re looking for doesn&apos;t exist or has been
            removed.
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.back()}
            className="px-6 py-3 rounded-lg"
            style={{ backgroundColor: colors.tint }}
          >
            <Text className="text-white font-medium">Go Back</Text>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const availableActions = getAvailableActions(order.order_status);

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center p-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View className="flex-1">
            <ThemedText className="text-xl font-bold">
              Order #{order.id.slice(-6)}
            </ThemedText>
            <View className="flex-row items-center mt-1">
              <View
                className="px-2 py-1 rounded-full mr-2"
                style={{
                  backgroundColor: getStatusColor(order.order_status) + "20",
                }}
              >
                <Text
                  className="text-xs font-medium"
                  style={{ color: getStatusColor(order.order_status) }}
                >
                  {getOrderStatusLabel(order.order_status).toUpperCase()}
                </Text>
              </View>
              <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(order.created_at).toLocaleString()}
              </ThemedText>
            </View>
          </View>
        </View>

        <ScrollView className="flex-1">
          {/* Customer Information */}
          <View className="p-4 border-b" style={{ borderColor: colors.border }}>
            <ThemedText className="text-lg font-semibold mb-3">
              Customer Information
            </ThemedText>
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <ThemedText className="font-medium">
                  {order.buyer?.first_name} {order.buyer?.last_name}
                </ThemedText>
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  {order.buyer?.email}
                </ThemedText>
                {order.buyer?.phone_no && (
                  <ThemedText className="text-gray-600 dark:text-gray-400">
                    {order.buyer.phone_no}
                  </ThemedText>
                )}
              </View>
              {order.buyer?.phone_no && (
                <TouchableOpacity
                  onPress={() => handleCall(order.buyer?.phone_no)}
                  className="p-3 rounded-full"
                  style={{ backgroundColor: colors.tint }}
                >
                  <Ionicons name="call" size={20} color="white" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Delivery Address */}
          {order.delivery_address && (
            <View
              className="p-4 border-b"
              style={{ borderColor: colors.border }}
            >
              <ThemedText className="text-lg font-semibold mb-3">
                Delivery Address
              </ThemedText>
              <ThemedText className="font-medium">
                {order.delivery_address.address_name}
              </ThemedText>
              <ThemedText className="text-gray-600 dark:text-gray-400">
                {order.delivery_address.full_address}
              </ThemedText>
            </View>
          )}

          {/* Order Items */}
          <View className="p-4 border-b" style={{ borderColor: colors.border }}>
            <ThemedText className="text-lg font-semibold mb-3">
              Order Items
            </ThemedText>
            {order.items?.map((item, index) => (
              <View key={item.id} className="flex-row items-center py-3">
                {item.product?.product_images?.[0] && (
                  <Image
                    source={{ uri: item.product.product_images[0] }}
                    className="w-12 h-12 rounded-lg mr-3"
                  />
                )}
                <View className="flex-1">
                  <ThemedText className="font-medium">
                    {item.product?.name}
                  </ThemedText>
                  <ThemedText className="text-gray-600 dark:text-gray-400">
                    Qty: {item.quantity} × ₹{item.unit_price.toFixed(2)}
                  </ThemedText>
                  {!!item.special_instructions && (
                    <View className="mt-1.5">
                      <ThemedText className="text-[10px] font-semibold uppercase tracking-wide opacity-60">
                        Customizations
                      </ThemedText>
                      <View className="flex-row flex-wrap gap-1 mt-1">
                        {item.special_instructions
                          .split(",")
                          .map((option) => option.trim())
                          .filter(Boolean)
                          .map((option) => (
                            <View
                              key={option}
                              className="px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: `${colors.primary}20`,
                              }}
                            >
                              <ThemedText
                                className="text-xs"
                                style={{ color: colors.primary }}
                              >
                                {option}
                              </ThemedText>
                            </View>
                          ))}
                      </View>
                    </View>
                  )}
                </View>
                <ThemedText className="font-semibold">
                  ₹{item.item_total.toFixed(2)}
                </ThemedText>
              </View>
            ))}
          </View>

          {/* Order Summary */}
          <View className="p-4 border-b" style={{ borderColor: colors.border }}>
            <ThemedText className="text-lg font-semibold mb-3">
              Order Summary
            </ThemedText>
            <View className="gap-y-2">
              <View className="flex-row justify-between">
                <ThemedText>Subtotal</ThemedText>
                <ThemedText>₹{order.subtotal.toFixed(2)}</ThemedText>
              </View>
              <View className="flex-row justify-between">
                <ThemedText>Delivery Fee</ThemedText>
                <ThemedText>₹{order.delivery_fee.toFixed(2)}</ThemedText>
              </View>
              <View className="flex-row justify-between">
                <ThemedText>Tax</ThemedText>
                <ThemedText>₹{order.tax_amount.toFixed(2)}</ThemedText>
              </View>
              <View
                className="flex-row justify-between border-t pt-2"
                style={{ borderColor: colors.border }}
              >
                <ThemedText className="font-semibold text-lg">Total</ThemedText>
                <ThemedText className="font-semibold text-lg">
                  ₹{order.total_amount.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Special Instructions */}
          {order.custom_instructions && (
            <View
              className="p-4 border-b"
              style={{ borderColor: colors.border }}
            >
              <ThemedText className="text-lg font-semibold mb-3">
                Special Instructions
              </ThemedText>
              <View
                className="p-3 rounded-lg"
                style={{ backgroundColor: colors.surface }}
              >
                <ThemedText>{order.custom_instructions}</ThemedText>
              </View>
            </View>
          )}

          {/* Order Status History */}
          {order.status_history && order.status_history.length > 0 && (
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-3">
                Status History
              </ThemedText>
              {order.status_history.map((status, index) => (
                <View key={status.id} className="flex-row items-center py-2">
                  <View
                    className="w-3 h-3 rounded-full mr-3"
                    style={{ backgroundColor: getStatusColor(status.status) }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium">
                      {getOrderStatusLabel(status.status).toUpperCase()}
                    </ThemedText>
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(status.created_at).toLocaleString()}
                    </ThemedText>
                    {status.notes && (
                      <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                        {status.notes}
                      </ThemedText>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View className="p-4 border-t" style={{ borderColor: colors.border }}>
          {/* Chat Button */}
          <TouchableOpacity
            onPress={() => router.push(`/chat/${order.id}`)}
            className="flex-row items-center justify-center py-3 px-4 rounded-lg mb-3"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Ionicons name="chatbubble-outline" size={20} color={colors.tint} />
            <Text className="ml-2 font-medium" style={{ color: colors.tint }}>
              Chat with{" "}
              {user?.user_type === UserType.STUDENT
                ? getUserTypeLabel(UserType.VENDOR)
                : "Customer"}
            </Text>
          </TouchableOpacity>

          {/* Status Action Buttons */}
          {availableActions.length > 0 && (
            <View className="flex-row gap-3">
              {availableActions.map((action) => (
                <TouchableOpacity
                  key={action.status}
                  onPress={() => handleOrderAction(action.status)}
                  disabled={updating}
                  className="flex-1 py-3 px-4 rounded-lg"
                  style={{
                    backgroundColor: updating ? colors.disabled : action.color,
                    opacity: updating ? 0.6 : 1,
                  }}
                >
                  {updating ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text className="text-white text-center font-medium">
                      {action.label}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
