import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface CartOrderSummaryProps {
  availableItemsCount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  isLoading: boolean;
  onCheckout: () => void;
}

export default function CartOrderSummary({
  availableItemsCount,
  subtotal,
  deliveryFee,
  tax,
  total,
  isLoading,
  onCheckout,
}: CartOrderSummaryProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
      <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-4">
        <ThemedText type="subtitle" className="mb-3">
          Order Summary
        </ThemedText>

        <View className="gap-y-2">
          <View className="flex-row justify-between">
            <ThemedText>Subtotal ({availableItemsCount} items)</ThemedText>
            <ThemedText>₹{subtotal.toFixed(2)}</ThemedText>
          </View>

          <View className="flex-row justify-between">
            <ThemedText>Delivery Fee</ThemedText>
            <ThemedText>₹{deliveryFee.toFixed(2)}</ThemedText>
          </View>

          <View className="flex-row justify-between">
            <ThemedText>Tax (5%)</ThemedText>
            <ThemedText>₹{tax.toFixed(2)}</ThemedText>
          </View>

          <View className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
            <View className="flex-row justify-between">
              <ThemedText type="defaultSemiBold">Total</ThemedText>
              <ThemedText
                type="defaultSemiBold"
                style={{ color: colors.primary }}
              >
                ₹{total.toFixed(2)}
              </ThemedText>
            </View>
          </View>
        </View>
      </ThemedView>

      {/* Checkout Button */}
      <TouchableOpacity
        onPress={onCheckout}
        disabled={availableItemsCount === 0 || isLoading}
        className={`py-4 rounded-2xl ${
          availableItemsCount === 0
            ? "bg-gray-300 dark:bg-gray-600"
            : "bg-primary-500"
        }`}
      >
        <ThemedText
          className={`text-center font-semibold ${
            availableItemsCount === 0 ? "text-gray-500" : "text-white"
          }`}
        >
          {isLoading
            ? "Processing..."
            : `Proceed to Checkout • ₹${total.toFixed(2)}`}
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}
