import { OrderStatusSteps } from "@/components/order/OrderStatus";
import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { useAddressById } from "@/hooks/useAddress";
import { useOrderById } from "@/hooks/useOrders";
import { showErrorToast, showSuccessToast } from "@/lib/toastUtils";
import { OrderStatus } from "@/models/orders";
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
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [refreshing, setRefreshing] = useState(false);
  const { data: order } = useOrderById(id as string);
  const { data: address } = useAddressById(order?.address_id || "");

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call to refresh order status
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  if (!order) {
    return null;
  }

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
                #{order.id}
              </ThemedText>
            </View>
          </View>

          <TouchableOpacity >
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
                    order.order_status === OrderStatus.Delivered
                      ? "bg-green-100 dark:bg-green-900/30"
                      : order.order_status === OrderStatus.Rejected
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-blue-100 dark:bg-blue-900/30"
                  }`}
                >
                  <ThemedText
                    className={`text-sm font-medium ${
                      order.order_status === OrderStatus.Delivered
                        ? "text-green-600 dark:text-green-400"
                        : order.order_status === OrderStatus.Rejected
                          ? "text-red-600 dark:text-red-400"
                          : "text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {order?.order_status}
                  </ThemedText>
                </View>
              </View>

              <ThemedText className="opacity-70 mb-4">
                Estimated delivery: {order?.delivery_time}
              </ThemedText>
 
              <View className="mt-4">
                <OrderStatusSteps currentStatus={order?.order_status} />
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
                  {/* {orderDetails.store_name} */} Test
                </ThemedText>
                <TouchableOpacity >
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              {/* {orderDetails.items.map((item, index) => (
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
              ))} */}

              <View className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <View className="flex-row justify-between">
                  <ThemedText type="defaultSemiBold">Total Amount</ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{order?.total_price}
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
                    {address?.address.street}, {address?.address.city},{" "}
                    {address?.address.state}, {address?.address.pincode}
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
                    Cash on Delivery
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        {order?.order_status !== OrderStatus.Delivered &&
          order?.order_status !== OrderStatus.Rejected && (
            <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
              <View className="flex-row gap-x-3">
                <TouchableOpacity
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
