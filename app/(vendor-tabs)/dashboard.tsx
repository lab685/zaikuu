import { RoleBasedNavigationTest } from "@/components/RoleBasedNavigationTest";
import { RoleSwitcherTest } from "@/components/RoleSwitcherTest";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { ScrollView } from "react-native";

export default function VendorDashboard() {
  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        <ThemedText className="text-2xl font-bold mb-6">
          Vendor Dashboard
        </ThemedText>

        {/* Role-based Navigation Test */}
        <RoleBasedNavigationTest />
        <RoleSwitcherTest />

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Today's Overview
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Real-time order management and analytics will be implemented here.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
          <ThemedText className="text-lg font-semibold mb-2">
            Recent Orders
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            Order notifications and management interface coming soon.
          </ThemedText>
        </ThemedView>

        <ThemedView className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
          <ThemedText className="text-lg font-semibold mb-2">
            Quick Actions
          </ThemedText>
          <ThemedText className="text-gray-600 dark:text-gray-400">
            One-tap order status updates and quick menu management.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
