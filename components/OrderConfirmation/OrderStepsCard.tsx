import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { View } from "react-native";

const orderSteps = [
  {
    number: 1,
    title: "Order Confirmation",
    description: "Vendor receives and confirms your order",
  },
  {
    number: 2,
    title: "Preparation",
    description: "Your order is being prepared fresh",
  },
  {
    number: 3,
    title: "Delivery",
    description: "Order is ready for pickup or delivery",
  },
];

export default function OrderStepsCard() {
  return (
    <ThemedView className="w-full bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 mb-8">
      <ThemedText type="defaultSemiBold" className="mb-3 text-center">
        What happens next?
      </ThemedText>

      <View className="gap-y-3">
        {orderSteps.map((step) => (
          <View key={step.number} className="flex-row items-start">
            <View className="bg-blue-500 w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5">
              <ThemedText className="text-white text-xs font-bold">
                {step.number}
              </ThemedText>
            </View>
            <View className="flex-1">
              <ThemedText className="font-medium mb-1">{step.title}</ThemedText>
              <ThemedText className="text-sm opacity-70">
                {step.description}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>
    </ThemedView>
  );
}
