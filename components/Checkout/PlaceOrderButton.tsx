import ActionButton from "@/components/Common/ActionButton";
import React from "react";
import { View } from "react-native";

interface PlaceOrderButtonProps {
  onPress: () => void;
  loading: boolean;
  orderTotal: number;
}

export default function PlaceOrderButton({
  onPress,
  loading,
  orderTotal,
}: PlaceOrderButtonProps) {
  return (
    <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
      <ActionButton
        onPress={onPress}
        title={
          loading
            ? "Placing Order..."
            : `Place Order • ₹${orderTotal.toFixed(2)}`
        }
        loading={loading}
        size="large"
        className="w-full"
      />
    </View>
  );
}
