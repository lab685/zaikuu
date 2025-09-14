import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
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

interface OrderStatus {
  id: string;
  status:
    | "initiated"
    | "confirmed"
    | "preparing"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  timestamp: string;
  message?: string;
}

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

interface OrderDetails {
  id: string;
  store_name: string;
  store_phone: string;
  total_amount: number;
  estimated_delivery_time: string;
  delivery_address: string;
  payment_method: string;
  items: OrderItem[];
  status_history: OrderStatus[];
  current_status: OrderStatus["status"];
}

// Mock order data
const mockOrderDetails: OrderDetails = {
  id: "ORD123456",
  store_name: "Sharma Snacks",
  store_phone: "+91 9876543210",
  total_amount: 120,
  estimated_delivery_time: "20-30 minutes",
  delivery_address: "Boys Hostel Block A, Room 204, University Campus",
  payment_method: "Cash on Delivery",
  current_status: "preparing",
  items: [
    {
      id: "1",
      name: "Fresh Samosa",
      quantity: 2,
      price: 30,
      image:
        "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
    },
    {
      id: "2",
      name: "Masala Chai",
      quantity: 2,
      price: 20,
      image:
        "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
    },
  ],
  status_history: [
    {
      id: "1",
      status: "initiated",
      timestamp: "2024-01-15T10:00:00Z",
      message: "Order placed successfully",
    },
    {
      id: "2",
      status: "confirmed",
      timestamp: "2024-01-15T10:02:00Z",
      message: "Order confirmed by vendor",
    },
    {
      id: "3",
      status: "preparing",
      timestamp: "2024-01-15T10:05:00Z",
      message: "Your order is being prepared",
    },
  ],
};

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
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [orderDetails, setOrderDetails] =
    useState<OrderDetails>(mockOrderDetails);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call to refresh order status
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleCallVendor = () => {
    Alert.alert(
      "Call Vendor",
      `Do you want to call ${orderDetails.store_name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Call",
          onPress: () => {
            Linking.openURL(`tel:${orderDetails.store_phone}`);
          },
        },
      ]
    );
  };

  const handleCancelOrder = () => {
    if (
      orderDetails.current_status === "delivered" ||
      orderDetails.current_status === "cancelled"
    ) {
      showErrorToast("Error", "Cannot cancel this order");
      return;
    }

    Alert.alert("Cancel Order", "Are you sure you want to cancel this order?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: () => {
          setOrderDetails((prev) => ({
            ...prev,
            current_status: "cancelled",
            status_history: [
              ...prev.status_history,
              {
                id: Date.now().toString(),
                status: "cancelled",
                timestamp: new Date().toISOString(),
                message: "Order cancelled by customer",
              },
            ],
          }));
          showSuccessToast("Success", "Order cancelled successfully");
        },
      },
    ]);
  };

  const getStatusIndex = (status: OrderStatus["status"]) => {
    const statusOrder = [
      "initiated",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
    ];
    return statusOrder.indexOf(status);
  };

  const currentStatusIndex = getStatusIndex(orderDetails.current_status);

  const renderStatusStep = (
    status: keyof typeof statusConfig,
    index: number
  ) => {
    const config = statusConfig[status];
    const isCompleted = index <= currentStatusIndex;
    const isCurrent = index === currentStatusIndex;
    const isCancelled = orderDetails.current_status === "cancelled";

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

          {orderDetails.status_history.find((s) => s.status === status) && (
            <ThemedText
              className={`text-sm opacity-70 ${
                isCancelled && status !== "cancelled" ? "opacity-30" : ""
              }`}
            >
              {new Date(
                orderDetails.status_history.find(
                  (s) => s.status === status
                )!.timestamp
              ).toLocaleTimeString()}
            </ThemedText>
          )}

          {isCurrent && !isCancelled && (
            <ThemedText
              className="text-sm mt-1"
              style={{ color: colors.primary }}
            >
              Current Status
            </ThemedText>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View>
              <ThemedText type="title">Track Order</ThemedText>
              <ThemedText className="text-sm opacity-70">
                #{orderDetails.id}
              </ThemedText>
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
                    orderDetails.current_status === "delivered"
                      ? "bg-green-100 dark:bg-green-900/30"
                      : orderDetails.current_status === "cancelled"
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-blue-100 dark:bg-blue-900/30"
                  }`}
                >
                  <ThemedText
                    className={`text-sm font-medium ${
                      orderDetails.current_status === "delivered"
                        ? "text-green-600 dark:text-green-400"
                        : orderDetails.current_status === "cancelled"
                          ? "text-red-600 dark:text-red-400"
                          : "text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {statusConfig[orderDetails.current_status].label}
                  </ThemedText>
                </View>
              </View>

              <ThemedText className="opacity-70 mb-4">
                Estimated delivery: {orderDetails.estimated_delivery_time}
              </ThemedText>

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

                {orderDetails.current_status === "cancelled" &&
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
                  {orderDetails.store_name}
                </ThemedText>
                <TouchableOpacity onPress={handleCallVendor}>
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              {orderDetails.items.map((item, index) => (
                <View
                  key={item.id}
                  className={`flex-row items-center py-3 ${
                    index < orderDetails.items.length - 1
                      ? "border-b border-gray-200 dark:border-gray-700"
                      : ""
                  }`}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: 50, height: 50 }}
                    className="rounded-lg mr-3"
                    contentFit="cover"
                  />

                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold" className="mb-1">
                      {item.name}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Qty: {item.quantity}
                    </ThemedText>
                  </View>

                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{item.price}
                  </ThemedText>
                </View>
              ))}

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

          {/* Delivery Details */}
          <View className="px-4 pb-6">
            <ThemedText type="subtitle" className="mb-4">
              Delivery Details
            </ThemedText>

            <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4">
              <View className="flex-row items-start mb-4">
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginTop: 2, marginRight: 12 }}
                />
                <View className="flex-1">
                  <ThemedText type="defaultSemiBold" className="mb-1">
                    Delivery Address
                  </ThemedText>
                  <ThemedText className="opacity-70">
                    {orderDetails.delivery_address}
                  </ThemedText>
                </View>
              </View>

              <View className="flex-row items-center">
                <Ionicons
                  name="card-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 12 }}
                />
                <View className="flex-1">
                  <ThemedText type="defaultSemiBold" className="mb-1">
                    Payment Method
                  </ThemedText>
                  <ThemedText className="opacity-70">
                    {orderDetails.payment_method}
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        {orderDetails.current_status !== "delivered" &&
          orderDetails.current_status !== "cancelled" && (
            <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <View className="flex-row space-x-3">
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
                  className="flex-1 bg-red-500 py-3 rounded-2xl"
                >
                  <ThemedText className="text-white text-center font-medium">
                    Cancel Order
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}
      </ThemedView>
    </SafeAreaView>
  );
}
