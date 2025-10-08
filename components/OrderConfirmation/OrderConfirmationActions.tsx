import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface OrderConfirmationActionsProps {
  orderIds: string | string[];
}

export default function OrderConfirmationActions({
  orderIds,
}: OrderConfirmationActionsProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleTrackOrder = () => {
    const firstOrderId = Array.isArray(orderIds) ? orderIds[0] : orderIds;
    if (firstOrderId) {
      router.push(`/order-tracking/${firstOrderId}`);
    }
  };

  const handleViewOrders = () => {
    router.push("/(tabs)/orders");
  };

  const handleContinueShopping = () => {
    router.push("/(tabs)");
  };

  return (
    <View className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
      <View className="gap-y-3">
        <TouchableOpacity
          onPress={handleTrackOrder}
          className="bg-primary-500 py-4 rounded-2xl"
        >
          <ThemedText className="text-white text-center font-semibold">
            Track Your Order
          </ThemedText>
        </TouchableOpacity>

        <View className="flex-row gap-x-3">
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
  );
}
