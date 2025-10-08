import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { TouchableOpacity, View } from "react-native";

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
      <TouchableOpacity
        onPress={onPress}
        disabled={loading}
        className={`py-4 rounded-2xl ${
          loading ? "bg-gray-300 dark:bg-gray-600" : "bg-primary-500"
        }`}
      >
        <ThemedText
          className={`text-center font-semibold ${
            loading ? "text-gray-500" : "text-white"
          }`}
        >
          {loading
            ? "Placing Order..."
            : `Place Order • ₹${orderTotal.toFixed(2)}`}
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}
