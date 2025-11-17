import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { View } from "react-native";

interface CheckoutOrderSummaryProps {
  orderTotal: number;
}

export default function CheckoutOrderSummary({
  orderTotal,
}: CheckoutOrderSummaryProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const itemsTotal = orderTotal - 20 - orderTotal * 0.05;
  const deliveryFee = 20;
  const tax = orderTotal * 0.05;

  return (
    <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
      <ThemedText type="subtitle" className="mb-4">
        Order Summary
      </ThemedText>

      <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
        <View className="flex-row justify-between mb-2">
          <ThemedText>Items Total</ThemedText>
          <ThemedText>₹{itemsTotal.toFixed(2)}</ThemedText>
        </View>

        <View className="flex-row justify-between mb-2">
          <ThemedText>Delivery Fee</ThemedText>
          <ThemedText>₹{deliveryFee.toFixed(2)}</ThemedText>
        </View>

        <View className="flex-row justify-between mb-3">
          <ThemedText>Tax (5%)</ThemedText>
          <ThemedText>₹{tax.toFixed(2)}</ThemedText>
        </View>

        <View className="border-t border-gray-200 dark:border-gray-600 pt-3">
          <View className="flex-row justify-between">
            <ThemedText type="defaultSemiBold">Total Amount</ThemedText>
            <ThemedText
              type="defaultSemiBold"
              style={{ color: colors.primary }}
            >
              ₹{orderTotal.toFixed(2)}
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    </View>
  );
}
