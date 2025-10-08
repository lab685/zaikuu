import ActionButton from "@/components/Common/ActionButton";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

interface OrderConfirmationActionsProps {
  orderIds: string | string[];
}

export default function OrderConfirmationActions({
  orderIds,
}: OrderConfirmationActionsProps) {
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
        <ActionButton
          onPress={handleTrackOrder}
          title="Track Your Order"
          size="large"
          className="w-full"
        />

        <View className="flex-row gap-x-3">
          <ActionButton
            onPress={handleViewOrders}
            title="View All Orders"
            variant="outline"
            className="flex-1"
          />

          <ActionButton
            onPress={handleContinueShopping}
            title="Continue Shopping"
            variant="secondary"
            className="flex-1"
          />
        </View>
      </View>
    </View>
  );
}
