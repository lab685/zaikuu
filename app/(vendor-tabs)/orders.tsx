import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { ScrollView } from "react-native";

export default function VendorOrders() {
  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        <ThemedText className="text-2xl font-bold mb-6">
          Order Management
        </ThemedText>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Active Orders
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            View and manage current orders with real-time updates.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Order History
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Comprehensive order history with search and filtering.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
          <ThemedText className="text-lg font-semibold mb-2">
            Order Analytics
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Pattern recognition and business insights from order data.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
