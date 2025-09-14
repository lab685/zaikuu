import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { ScrollView } from "react-native";

export default function VendorMenu() {
  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        <ThemedText className="text-2xl font-bold mb-6">
          Menu Management
        </ThemedText>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Product Management
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Add, edit, and delete menu items with category organization.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Availability Control
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Toggle availability for individual items and categories.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
          <ThemedText className="text-lg font-semibold mb-2">
            Bulk Operations
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Manage multiple products efficiently with bulk operations.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
