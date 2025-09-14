import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useOrderStats } from "@/hooks/useOrders";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type TimePeriod = "today" | "week" | "month";

export default function EarningsScreen() {
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("today");

  // Calculate date ranges
  const getDateRange = (period: TimePeriod) => {
    const now = new Date();
    switch (period) {
      case "today":
        return { from: now.toISOString().split("T")[0] };
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return { from: weekAgo.toISOString() };
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return { from: monthAgo.toISOString() };
    }
  };

  const dateRange = getDateRange(selectedPeriod);
  const { data: stats, isLoading } = useOrderStats(
    user?.id || "",
    "seller",
    dateRange.from
  );

  // Calculate commission (assuming 10% platform fee)
  const platformFee = stats ? stats.total_revenue * 0.1 : 0;
  const netEarnings = stats ? stats.total_revenue - platformFee : 0;

  return (
    <ThemedView className="flex-1">
      {/* Header */}
      <View
        className="flex-row items-center p-4 border-b"
        style={{ borderColor: colors.border }}
      >
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText className="text-xl font-bold">
          Earnings & Analytics
        </ThemedText>
      </View>

      <ScrollView className="flex-1">
        {/* Time Period Selector */}
        <View className="p-4">
          <ThemedText className="text-lg font-semibold mb-3">
            Time Period
          </ThemedText>
          <View className="flex-row gap-2">
            {(["today", "week", "month"] as TimePeriod[]).map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                className="flex-1 py-3 px-4 rounded-lg"
                style={{
                  backgroundColor:
                    selectedPeriod === period ? colors.tint : colors.surface,
                }}
              >
                <Text
                  className="text-center font-medium"
                  style={{
                    color: selectedPeriod === period ? "white" : colors.text,
                  }}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {isLoading ? (
          <View className="flex-row justify-center py-8">
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        ) : (
          <>
            {/* Earnings Overview */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Earnings Breakdown
              </ThemedText>

              <View className="space-y-4">
                {/* Gross Revenue */}
                <View
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <Ionicons name="cash" size={24} color="#10B981" />
                      <ThemedText className="ml-2 font-medium">
                        Gross Revenue
                      </ThemedText>
                    </View>
                    <ThemedText className="text-xl font-bold">
                      ${(stats?.total_revenue || 0).toFixed(2)}
                    </ThemedText>
                  </View>
                  <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                    Total sales before fees
                  </ThemedText>
                </View>

                {/* Platform Fee */}
                <View
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="remove-circle"
                        size={24}
                        color="#EF4444"
                      />
                      <ThemedText className="ml-2 font-medium">
                        Platform Fee (10%)
                      </ThemedText>
                    </View>
                    <ThemedText className="text-xl font-bold text-red-600">
                      -${platformFee.toFixed(2)}
                    </ThemedText>
                  </View>
                  <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                    ZaiKuu service fee
                  </ThemedText>
                </View>

                {/* Net Earnings */}
                <View
                  className="p-4 rounded-lg border-2"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.tint,
                  }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                      <Ionicons name="wallet" size={24} color={colors.tint} />
                      <ThemedText className="ml-2 font-medium">
                        Net Earnings
                      </ThemedText>
                    </View>
                    <ThemedText
                      className="text-2xl font-bold"
                      style={{ color: colors.tint }}
                    >
                      ${netEarnings.toFixed(2)}
                    </ThemedText>
                  </View>
                  <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                    Your take-home amount
                  </ThemedText>
                </View>
              </View>
            </View>

            {/* Order Statistics */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Order Statistics
              </ThemedText>

              <View className="flex-row flex-wrap gap-3">
                <StatsCard
                  title="Total Orders"
                  value={stats?.total_orders || 0}
                  icon="receipt"
                  color={colors.tint}
                />
                <StatsCard
                  title="Completed"
                  value={stats?.completed_orders || 0}
                  icon="checkmark-circle"
                  color="#10B981"
                />
                <StatsCard
                  title="Pending"
                  value={stats?.pending_orders || 0}
                  icon="time"
                  color="#F59E0B"
                />
                <StatsCard
                  title="Cancelled"
                  value={stats?.cancelled_orders || 0}
                  icon="close-circle"
                  color="#EF4444"
                />
              </View>
            </View>

            {/* Performance Metrics */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Performance Metrics
              </ThemedText>

              <View className="space-y-3">
                <View
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <ThemedText className="font-medium">
                      Average Order Value
                    </ThemedText>
                    <ThemedText className="text-lg font-bold">
                      ${(stats?.average_order_value || 0).toFixed(2)}
                    </ThemedText>
                  </View>
                </View>

                <View
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <ThemedText className="font-medium">
                      Completion Rate
                    </ThemedText>
                    <ThemedText className="text-lg font-bold">
                      {stats?.total_orders
                        ? (
                            (stats.completed_orders / stats.total_orders) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </ThemedText>
                  </View>
                </View>

                <View
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <ThemedText className="font-medium">
                      Revenue per Order
                    </ThemedText>
                    <ThemedText className="text-lg font-bold">
                      $
                      {stats?.total_orders
                        ? (stats.total_revenue / stats.total_orders).toFixed(2)
                        : "0.00"}
                    </ThemedText>
                  </View>
                </View>
              </View>
            </View>

            {/* Export Options */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Export Reports
              </ThemedText>

              <TouchableOpacity
                className="p-4 rounded-lg border"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons name="download" size={24} color={colors.tint} />
                    <View className="ml-3">
                      <ThemedText className="font-medium">
                        Download Report
                      </ThemedText>
                      <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                        Export detailed earnings report
                      </ThemedText>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textSecondary}
                  />
                </View>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

// Stats Card Component
function StatsCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View
      className="flex-1 min-w-[140px] p-4 rounded-lg"
      style={{ backgroundColor: colors.surface }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text className="text-2xl font-bold" style={{ color: colors.text }}>
        {value}
      </Text>
      <Text className="text-sm" style={{ color: colors.textSecondary }}>
        {title}
      </Text>
    </View>
  );
}
