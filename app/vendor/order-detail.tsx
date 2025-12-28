import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useOrderById, useUpdateOrderStatus } from "@/hooks/useOrders";
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderItemWithProduct, OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams();

  const tintColor = useThemeColor({}, "tint");

  const { data: order, isLoading, refetch } = useOrderById(orderId as string);
  const updateOrderStatus = useUpdateOrderStatus();

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED:
        return "#10B981";
      case OrderStatus.CANCELLED:
      case OrderStatus.REJECTED:
        return "#EF4444";
      case OrderStatus.PREPARING:
      case OrderStatus.OUT_FOR_DELIVERY:
        return "#F59E0B";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.INITIATED:
        return "New Order";
      case OrderStatus.CONFIRMED:
        return "Confirmed";
      case OrderStatus.PREPARING:
        return "Preparing";
      case OrderStatus.OUT_FOR_DELIVERY:
        return "Out for Delivery";
      case OrderStatus.DELIVERED:
        return "Delivered";
      case OrderStatus.CANCELLED:
        return "Cancelled";
      case OrderStatus.REJECTED:
        return "Rejected";
      default:
        return String(status);
    }
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order) return;

    try {
      await updateOrderStatus.mutateAsync({
        orderId: order.id,
        data: { status: newStatus },
      });

      Toast.show({
        type: "success",
        text1: "Success",
        text2: `Order status updated to ${getStatusText(newStatus)}`,
      });

      // Refetch to get updated data
      refetch();
    } catch {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update order status",
      });
    }
  };

  const getAvailableActions = () => {
    if (!order) return [];

    const actions: { status: OrderStatus; label: string; color: string }[] = [];

    switch (order.order_status) {
      case OrderStatus.INITIATED:
        actions.push(
          {
            status: OrderStatus.CONFIRMED,
            label: "Accept Order",
            color: "#10B981",
          },
          {
            status: OrderStatus.REJECTED,
            label: "Reject Order",
            color: "#EF4444",
          }
        );
        break;
      case OrderStatus.CONFIRMED:
        actions.push({
          status: OrderStatus.PREPARING,
          label: "Start Preparing",
          color: "#F59E0B",
        });
        break;
      case OrderStatus.PREPARING:
        actions.push({
          status: OrderStatus.OUT_FOR_DELIVERY,
          label: "Out for Delivery",
          color: "#3B82F6",
        });
        break;
      case OrderStatus.OUT_FOR_DELIVERY:
        actions.push({
          status: OrderStatus.DELIVERED,
          label: "Mark Delivered",
          color: "#10B981",
        });
        break;
    }

    return actions;
  };

  if (isLoading || !order) {
    return (
      <ThemedView className="flex-1">
        <Stack.Screen
          options={{
            title: "Order Details",
            headerShown: true,
          }}
        />
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={tintColor} />
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <Stack.Screen
        options={{
          title: "Order Details",
          headerShown: true,
        }}
      />

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        {/* Order Header */}
        <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
          <View className="flex-row justify-between items-start mb-3">
            <View className="flex-1">
              <ThemedText className="text-lg font-bold">
                Order #{order.id.slice(-8).toUpperCase()}
              </ThemedText>
              <ThemedText className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {new Date(order.created_at).toLocaleDateString()} at{" "}
                {new Date(order.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </ThemedText>
            </View>
            <View
              className="px-3 py-1 rounded-full"
              style={{
                backgroundColor: getStatusColor(order.order_status) + "20",
              }}
            >
              <ThemedText
                className="text-sm font-medium"
                style={{
                  color: getStatusColor(order.order_status),
                }}
              >
                {getStatusText(order.order_status)}
              </ThemedText>
            </View>
          </View>

          <View className="pt-3 mt-3 border-t border-gray-200 dark:border-gray-700">
            <ThemedText className="text-2xl font-bold text-orange-500">
              ₹{order.total_amount.toFixed(2)}
            </ThemedText>
          </View>
        </ThemedView>

        {/* Customer Information */}
        <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <Ionicons name="person" size={20} color={tintColor} />
              <ThemedText className="text-lg font-semibold ml-2">
                Customer Information
              </ThemedText>
            </View>
            {order.buyer?.phone_no && (
              <TouchableOpacity
                className="bg-green-500 px-3 py-2 rounded-lg flex-row items-center"
                onPress={() => Linking.openURL(`tel:${order.buyer?.phone_no}`)}
              >
                <Ionicons name="call" size={16} color="white" />
                <ThemedText className="text-white font-medium text-sm ml-1">
                  Call
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
          <View>
            <View className="flex-row justify-between items-center py-2">
              <ThemedText className="text-gray-500 dark:text-gray-400">
                Name
              </ThemedText>
              <ThemedText className="font-medium">
                {order.buyer?.first_name} {order.buyer?.last_name}
              </ThemedText>
            </View>
            <View className="flex-row justify-between items-center py-2">
              <ThemedText className="text-gray-500 dark:text-gray-400">
                Email
              </ThemedText>
              <ThemedText className="font-medium">
                {order.buyer?.email}
              </ThemedText>
            </View>
            {order.buyer?.phone_no && (
              <View className="flex-row justify-between items-center py-2">
                <ThemedText className="text-gray-500 dark:text-gray-400">
                  Phone
                </ThemedText>
                <ThemedText className="font-medium">
                  {order.buyer.phone_no}
                </ThemedText>
              </View>
            )}
          </View>
        </ThemedView>

        {/* Delivery Address */}
        {order.delivery_address && (
          <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center mb-3">
              <Ionicons name="location" size={20} color={tintColor} />
              <ThemedText className="text-lg font-semibold ml-2">
                Delivery Address
              </ThemedText>
            </View>
            <ThemedText className="font-medium mb-1">
              {order.delivery_address.address_name}
            </ThemedText>
            <ThemedText className="text-gray-500 dark:text-gray-400">
              {order.delivery_address.full_address}
            </ThemedText>
          </ThemedView>
        )}

        {/* Order Items */}
        <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center mb-3">
            <Ionicons name="cart" size={20} color={tintColor} />
            <ThemedText className="text-lg font-semibold ml-2">
              Order Items
            </ThemedText>
          </View>
          {order.items?.map((item: OrderItemWithProduct, index: number) => (
            <View
              key={item.id}
              className={`flex-row justify-between items-start py-3 ${
                index < (order.items?.length || 0) - 1
                  ? "border-b border-gray-200 dark:border-gray-700"
                  : ""
              }`}
            >
              <View className="flex-1 pr-2">
                <ThemedText className="font-medium mb-1">
                  {item.product?.name}
                </ThemedText>
                <ThemedText className="text-sm text-gray-500 dark:text-gray-400">
                  ₹{item.unit_price.toFixed(2)} each
                </ThemedText>
              </View>
              <View className="items-end">
                <ThemedText className="font-semibold">
                  {item.quantity}x
                </ThemedText>
                <ThemedText className="font-bold text-orange-500">
                  ₹{item.item_total.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          ))}
        </ThemedView>

        {/* Order Summary */}
        <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center mb-3">
            <Ionicons name="receipt" size={20} color={tintColor} />
            <ThemedText className="text-lg font-semibold ml-2">
              Order Summary
            </ThemedText>
          </View>
          <View>
            <View className="flex-row justify-between items-center py-2">
              <ThemedText className="text-gray-500 dark:text-gray-400">
                Subtotal
              </ThemedText>
              <ThemedText className="font-medium">
                ₹{order.subtotal.toFixed(2)}
              </ThemedText>
            </View>
            <View className="flex-row justify-between items-center py-2">
              <ThemedText className="text-gray-500 dark:text-gray-400">
                Delivery Fee
              </ThemedText>
              <ThemedText className="font-medium">
                ₹{order.delivery_fee.toFixed(2)}
              </ThemedText>
            </View>
            <View className="flex-row justify-between items-center py-2">
              <ThemedText className="text-gray-500 dark:text-gray-400">
                Tax
              </ThemedText>
              <ThemedText className="font-medium">
                ₹{order.tax_amount.toFixed(2)}
              </ThemedText>
            </View>
            <View className="flex-row justify-between items-center pt-3 mt-2 border-t border-gray-200 dark:border-gray-700">
              <ThemedText className="text-lg font-bold">Total</ThemedText>
              <ThemedText className="text-xl font-bold text-orange-500">
                ₹{order.total_amount.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </ThemedView>

        {/* Special Instructions */}
        {order.custom_instructions && (
          <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-4 border border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center mb-3">
              <Ionicons name="document-text" size={20} color={tintColor} />
              <ThemedText className="text-lg font-semibold ml-2">
                Special Instructions
              </ThemedText>
            </View>
            <ThemedText className="text-gray-600 dark:text-gray-300 leading-5">
              {order.custom_instructions}
            </ThemedText>
          </ThemedView>
        )}

        {/* Vendor Actions */}
        {getAvailableActions().length > 0 && (
          <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-xl mb-6 border border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center mb-3">
              <Ionicons name="options" size={20} color={tintColor} />
              <ThemedText className="text-lg font-semibold ml-2">
                Actions
              </ThemedText>
            </View>
            <View className="space-y-2">
              {getAvailableActions().map((action) => (
                <TouchableOpacity
                  key={String(action.status)}
                  className="flex-row justify-center items-center py-3 px-4 rounded-xl mb-2"
                  style={{ backgroundColor: action.color }}
                  onPress={() => handleStatusUpdate(action.status)}
                  disabled={updateOrderStatus.isPending}
                >
                  {updateOrderStatus.isPending ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <ThemedText className="text-white font-semibold text-base">
                      {action.label}
                    </ThemedText>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}
