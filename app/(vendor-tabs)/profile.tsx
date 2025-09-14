import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { useStoreByUser } from "@/hooks/useStores";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, Pressable, ScrollView } from "react-native";

export default function VendorProfile() {
  const { user } = useAuth();
  const { data: store, isLoading } = useStoreByUser(user?.id || "");

  const menuItems = [
    {
      title: "Store Information",
      description: "Manage store details, images, and contact information",
      icon: "storefront-outline" as const,
      route: "/vendor/store-info",
    },
    {
      title: "Operating Hours",
      description:
        "Set and update daily operating hours for accurate availability",
      icon: "time-outline" as const,
      route: "/vendor/operating-hours",
    },
    {
      title: "Promotions & Deals",
      description: "Create student-only specials and promotional offers",
      icon: "pricetag-outline" as const,
      route: "/vendor/promotions",
    },
    {
      title: "Messages",
      description: "Chat with customers and support team",
      icon: "chatbubbles-outline" as const,
      route: "/chat",
    },
    {
      title: "Analytics & Earnings",
      description: "View transparent earnings breakdown and sales analytics",
      icon: "analytics-outline" as const,
      route: "/analytics/earnings",
    },
  ];

  if (isLoading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
        <ThemedText className="mt-4">Loading store information...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        <ThemedText className="text-2xl font-bold mb-2">
          Store Management
        </ThemedText>

        {store && (
          <ThemedView className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6 border border-blue-200 dark:border-blue-800">
            <ThemedText className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-1">
              {store.name}
            </ThemedText>
            <ThemedText className="text-blue-600 dark:text-blue-300 text-sm">
              {store.is_active ? "Store Active" : "Store Inactive"} •{" "}
              {store.category}
            </ThemedText>
          </ThemedView>
        )}

        {!store && (
          <ThemedView className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg mb-6 border border-yellow-200 dark:border-yellow-800">
            <ThemedText className="text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
              Store Setup Required
            </ThemedText>
            <ThemedText className="text-yellow-600 dark:text-yellow-300 text-sm mb-3">
              Complete your store setup to start receiving orders from students.
            </ThemedText>
            <Pressable
              onPress={() => router.push("/vendor/store-info")}
              className="bg-yellow-600 dark:bg-yellow-500 px-4 py-2 rounded-lg"
            >
              <ThemedText className="text-white font-semibold text-center">
                Setup Store Now
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}

        {menuItems.map((item, index) => (
          <Pressable
            key={index}
            onPress={() => router.push(item.route as any)}
            className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4 border border-gray-200 dark:border-gray-700 active:bg-gray-50 dark:active:bg-gray-700"
          >
            <ThemedView className="flex-row items-center">
              <ThemedView className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full mr-4">
                <Ionicons
                  name={item.icon}
                  size={24}
                  className="text-blue-600 dark:text-blue-400"
                />
              </ThemedView>
              <ThemedView className="flex-1">
                <ThemedText className="text-lg font-semibold mb-1">
                  {item.title}
                </ThemedText>
                <ThemedText className="text-gray-600 dark:text-gray-400 text-sm">
                  {item.description}
                </ThemedText>
              </ThemedView>
              <Ionicons
                name="chevron-forward"
                size={20}
                className="text-gray-400 dark:text-gray-500"
              />
            </ThemedView>
          </Pressable>
        ))}
      </ScrollView>
    </ThemedView>
  );
}
