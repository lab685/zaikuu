import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OrderConfirmationScreen() {
  const { orderIds, total } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const parsedOrderIds = orderIds ? JSON.parse(orderIds as string) : [];
  const orderTotal = parseFloat((total as string) || "0");

  const handleTrackOrder = () => {
    if (parsedOrderIds.length > 0) {
      router.push(`/order-tracking/${parsedOrderIds[0]}`);
    }
  };

  const handleViewOrders = () => {
    router.push("/(tabs)/orders");
  };

  const handleContinueShopping = () => {
    router.push("/(tabs)/");
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Animation Area */}
          <View className="flex-1 justify-center items-center px-6 py-12">
            {/* Success Icon */}
            <View className="bg-green-100 dark:bg-green-900/30 w-24 h-24 rounded-full items-center justify-center mb-6">
              <Ionicons name="checkmark-circle" size={48} color="#10B981" />
            </View>

            {/* Success Message */}
            <ThemedText type="title" className="text-center mb-3">
              Order Placed Successfully!
            </ThemedText>

            <ThemedText className="text-center opacity-70 mb-8 leading-6">
              Thank you for your order. We've received your order and will start
              preparing it soon. You'll receive updates on your order status.
            </ThemedText>

            {/* Order Details Card */}
            <ThemedView className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 mb-8">
              <ThemedText type="subtitle" className="mb-4 text-center">
                Order Details
              </ThemedText>

              <View className="space-y-3">
                <View className="flex-row justify-between items-center">
                  <ThemedText className="opacity-70">Order ID(s)</ThemedText>
                  <View className="items-end">
                    {parsedOrderIds.map((id: string, index: number) => (
                      <ThemedText key={id} className="font-mono text-sm">
                        #{id.toUpperCase()}
                      </ThemedText>
                    ))}
                  </View>
                </View>

                <View className="flex-row justify-between items-center">
                  <ThemedText className="opacity-70">Total Amount</ThemedText>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                  >
                    ₹{orderTotal.toFixed(2)}
                  </ThemedText>
                </View>

                <View className="flex-row justify-between items-center">
                  <ThemedText className="opacity-70">Payment Method</ThemedText>
                  <ThemedText>Cash on Delivery</ThemedText>
                </View>

                <View className="flex-row justify-between items-center">
                  <ThemedText className="opacity-70">Estimated Time</ThemedText>
                  <ThemedText>20-30 minutes</ThemedText>
                </View>
              </View>
            </ThemedView>

            {/* What's Next Section */}
            <ThemedView className="w-full bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 mb-8">
              <ThemedText type="defaultSemiBold" className="mb-3 text-center">
                What happens next?
              </ThemedText>

              <View className="space-y-3">
                <View className="flex-row items-start">
                  <View className="bg-blue-500 w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5">
                    <ThemedText className="text-white text-xs font-bold">
                      1
                    </ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Order Confirmation
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Vendor receives and confirms your order
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <View className="bg-blue-500 w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5">
                    <ThemedText className="text-white text-xs font-bold">
                      2
                    </ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Preparation
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Your order is being prepared fresh
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <View className="bg-blue-500 w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5">
                    <ThemedText className="text-white text-xs font-bold">
                      3
                    </ThemedText>
                  </View>
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Delivery
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Order is ready for pickup or delivery
                    </ThemedText>
                  </View>
                </View>
              </View>
            </ThemedView>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <View className="space-y-3">
            <TouchableOpacity
              onPress={handleTrackOrder}
              className="bg-primary-500 py-4 rounded-2xl"
            >
              <ThemedText className="text-white text-center font-semibold">
                Track Your Order
              </ThemedText>
            </TouchableOpacity>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={handleViewOrders}
                className="flex-1 border border-primary-500 py-3 rounded-2xl"
              >
                <ThemedText
                  className="text-center font-medium"
                  style={{ color: colors.primary }}
                >
                  View All Orders
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleContinueShopping}
                className="flex-1 bg-gray-200 dark:bg-gray-700 py-3 rounded-2xl"
              >
                <ThemedText className="text-center font-medium">
                  Continue Shopping
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
