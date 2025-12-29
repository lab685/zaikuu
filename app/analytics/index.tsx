import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useStoreByUser } from "@/hooks/useStores";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface AnalyticsCard {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: string;
  gradient?: string[];
}

export default function AnalyticsHub() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );

  const analyticsCards: AnalyticsCard[] = [
    {
      id: "earnings",
      title: "Earnings & Revenue",
      subtitle:
        "Track your income, fees, and net earnings with detailed breakdowns",
      icon: "cash",
      color: "#10B981",
      route: "/analytics/earnings",
    },
    {
      id: "products",
      title: "Product Analytics",
      subtitle: "Best sellers, category performance, and product insights",
      icon: "cube",
      color: "#3B82F6",
      route: "/analytics/products",
    },
    {
      id: "customers",
      title: "Customer Insights",
      subtitle: "Top customers, popular addresses, and buying patterns",
      icon: "people",
      color: "#8B5CF6",
      route: "/analytics/customers",
    },
    {
      id: "performance",
      title: "Performance Metrics",
      subtitle: "Order completion rates, prep times, and service quality",
      icon: "speedometer",
      color: "#F59E0B",
      route: "/analytics/performance",
    },
    {
      id: "sales",
      title: "Sales Trends",
      subtitle: "Daily, weekly sales patterns, peak hours, and forecasts",
      icon: "trending-up",
      color: "#EF4444",
      route: "/analytics/sales",
    },
    {
      id: "inventory",
      title: "Inventory Status",
      subtitle: "Stock levels, low-performing items, and recommendations",
      icon: "clipboard",
      color: "#06B6D4",
      route: "/analytics/inventory",
    },
  ];

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view analytics</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (isStoreLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading analytics...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b" style={{ borderColor: colors.border }}>
          <View className="flex-row items-center mb-2">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View className="flex-1">
              <ThemedText className="text-2xl font-bold">
                Analytics Hub
              </ThemedText>
              {store && (
                <ThemedText className="text-sm opacity-70 mt-1">
                  {store.name}
                </ThemedText>
              )}
            </View>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Welcome Banner */}
          <View className="p-4">
            <View
              className="p-6 rounded-2xl"
              style={{ backgroundColor: colors.tint + "15" }}
            >
              <View className="flex-row items-center mb-3">
                <Ionicons name="analytics" size={32} color={colors.tint} />
                <View className="ml-3 flex-1">
                  <ThemedText className="text-xl font-bold">
                    Welcome back, {user.first_name}!
                  </ThemedText>
                  <ThemedText className="opacity-70 mt-1">
                    Explore your business insights and make data-driven
                    decisions
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>

          {/* Analytics Cards Grid */}
          <View className="px-4 pb-6">
            <ThemedText className="text-lg font-semibold mb-4">
              Choose Analytics Type
            </ThemedText>
            <View className="gap-y-4">
              {analyticsCards.map((card) => (
                <TouchableOpacity
                  key={card.id}
                  onPress={() => router.push(card.route as any)}
                  activeOpacity={0.7}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <View className="p-5">
                    <View className="flex-row items-center justify-between mb-3">
                      <View
                        className="w-12 h-12 rounded-xl items-center justify-center"
                        style={{ backgroundColor: card.color + "20" }}
                      >
                        <Ionicons
                          name={card.icon}
                          size={24}
                          color={card.color}
                        />
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={24}
                        color={colors.textSecondary}
                      />
                    </View>
                    <ThemedText className="text-lg font-bold mb-1">
                      {card.title}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {card.subtitle}
                    </ThemedText>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quick Stats Preview */}
          <View className="px-4 pb-6">
            <ThemedText className="text-lg font-semibold mb-4">
              Quick Insights
            </ThemedText>
            <View
              className="p-5 rounded-2xl"
              style={{ backgroundColor: colors.surface }}
            >
              <View className="flex-row items-center mb-3">
                <Ionicons
                  name="information-circle"
                  size={20}
                  color={colors.tint}
                />
                <ThemedText className="ml-2 font-medium">Pro Tip</ThemedText>
              </View>
              <ThemedText className="opacity-70 leading-6">
                Review your analytics regularly to identify trends, optimize
                your menu, and improve customer satisfaction. Focus on your
                top-performing products and peak hours to maximize revenue.
              </ThemedText>
            </View>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
