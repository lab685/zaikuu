import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { ScrollView } from "react-native";

export default function VendorProfile() {
  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        <ThemedText className="text-2xl font-bold mb-6">
          Store Management
        </ThemedText>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Store Information
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Manage store details, images, and contact information.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Operating Hours
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Set and update daily operating hours for accurate availability.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Promotions & Deals
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Create student-only specials and promotional offers.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
          <ThemedText className="text-lg font-semibold mb-2">
            Analytics & Earnings
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            View transparent earnings breakdown and sales analytics.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
