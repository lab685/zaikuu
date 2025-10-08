import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { View } from "react-native";
import OrderIdDisplay from "./OrderIdDisplay";

interface OrderDetailsCardProps {
  orderIds: string | string[];
  orderTotal: number;
}

export default function OrderDetailsCard({
  orderIds,
  orderTotal,
}: OrderDetailsCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <ThemedView className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 mb-8">
      <ThemedText type="subtitle" className="mb-4 text-center">
        Order Details
      </ThemedText>

      <View className="gap-y-3">
        <View className="flex-row justify-between items-start">
          <ThemedText className="opacity-70">Order ID(s)</ThemedText>
          <OrderIdDisplay orderIds={orderIds} />
        </View>

        <View className="flex-row justify-between items-center">
          <ThemedText className="opacity-70">Total Amount</ThemedText>
          <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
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
  );
}
