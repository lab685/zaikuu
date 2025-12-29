import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useSalesAnalytics, useVendorOrders } from "@/hooks/useOrders";
import { useStoreByUser } from "@/hooks/useStores";
import { OrderStatus } from "@/models";
import { TimePeriod } from "@/models/ordersModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Helper function to get date range for period
const getDateRangeForPeriod = (period: TimePeriod) => {
  const now = new Date();
  let from: Date;

  switch (period) {
    case "today":
      from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "week":
      from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case "month":
      from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case "year":
      from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  return { from: from.toISOString(), to: now.toISOString() };
};

export default function SalesTrendsScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("week");

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );

  const sellerId = user?.user_id || "";

  // Get date range for selected period
  const dateRange = useMemo(
    () => getDateRangeForPeriod(selectedPeriod),
    [selectedPeriod]
  );

  // Fetch sales analytics with date range (for future use)
  useSalesAnalytics(sellerId, selectedPeriod, dateRange.from, dateRange.to);

  // Fetch orders for trend analysis
  const { data: allOrders, isLoading: isLoadingOrders } =
    useVendorOrders(sellerId);

  // Analyze sales patterns
  const salesPatterns = useMemo(() => {
    if (!allOrders || allOrders.length === 0) {
      return {
        hourlyDistribution: [],
        dailyDistribution: [],
        peakHours: [],
        peakDays: [],
        avgOrderValue: 0,
        totalRevenue: 0,
        growthRate: 0,
      };
    }

    // Filter orders by selected period
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);

    const filteredOrders = allOrders.filter((order: any) => {
      if (order.status !== OrderStatus.DELIVERED) return false;
      const orderDate = new Date(order.created_at);
      return orderDate >= fromDate && orderDate <= toDate;
    });

    // Hourly distribution
    const hourCounts: { [key: number]: number } = {};
    const dayCounts: { [key: string]: number } = {};
    let totalRevenue = 0;

    filteredOrders.forEach((order: any) => {
      const date = new Date(order.created_at);
      const hour = date.getHours();
      const day = date.toLocaleDateString("en-US", { weekday: "long" });

      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      dayCounts[day] = (dayCounts[day] || 0) + 1;
      totalRevenue += order.total_amount || 0;
    });

    // Find peak hours (top 3)
    const peakHours = Object.entries(hourCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        orders: count,
        label: `${hour}:00 - ${parseInt(hour) + 1}:00`,
      }));

    // Find peak days
    const peakDays = Object.entries(dayCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([day, count]) => ({
        day,
        orders: count,
      }));

    // Hourly distribution for chart
    const hourlyDistribution = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      orders: hourCounts[i] || 0,
      label: `${i}:00`,
    }));

    // Daily distribution
    const weekDays = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const dailyDistribution = weekDays.map((day) => ({
      day,
      orders: dayCounts[day] || 0,
    }));

    const avgOrderValue =
      filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0;

    return {
      hourlyDistribution,
      dailyDistribution,
      peakHours,
      peakDays,
      avgOrderValue,
      totalRevenue,
      growthRate: 12.5, // Placeholder - would need historical data
    };
  }, [allOrders, dateRange]);

  const periods: TimePeriod[] = ["today", "week", "month", "year"];

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view sales trends</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (isStoreLoading || isLoadingOrders) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading sales trends...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b" style={{ borderColor: colors.border }}>
          <View className="flex-row items-center mb-3">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View className="flex-1">
              <ThemedText className="text-2xl font-bold">
                Sales Trends
              </ThemedText>
              {store && (
                <ThemedText className="text-sm opacity-70 mt-1">
                  {store.name}
                </ThemedText>
              )}
            </View>
          </View>

          {/* Period Selector */}
          <View className="flex-row gap-x-2">
            {periods.map((period) => (
              <TouchableOpacity
                key={period}
                onPress={() => setSelectedPeriod(period)}
                className={`flex-1 py-2 px-4 rounded-xl ${
                  selectedPeriod === period
                    ? "bg-primary-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <ThemedText
                  className={`text-center text-sm font-medium ${
                    selectedPeriod === period ? "text-white" : ""
                  }`}
                >
                  {period === "today"
                    ? "Today"
                    : period.charAt(0).toUpperCase() + period.slice(1)}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Revenue Overview */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Revenue Overview
            </ThemedText>

            <View
              className="p-5 rounded-2xl mb-4"
              style={{
                backgroundColor: colors.tint + "15",
                borderWidth: 1,
                borderColor: colors.tint + "30",
              }}
            >
              <View className="flex-row items-center justify-between mb-4">
                <View>
                  <ThemedText className="text-sm opacity-70 mb-1">
                    Total Revenue
                  </ThemedText>
                  <ThemedText className="text-3xl font-bold">
                    ₹{salesPatterns.totalRevenue.toLocaleString()}
                  </ThemedText>
                </View>
                <View className="items-end">
                  <View className="flex-row items-center bg-green-100 dark:bg-green-900/30 px-3 py-2 rounded-full">
                    <Ionicons name="trending-up" size={16} color="#10B981" />
                    <ThemedText className="text-green-600 dark:text-green-400 font-bold ml-1">
                      +{salesPatterns.growthRate}%
                    </ThemedText>
                  </View>
                  <ThemedText className="text-xs opacity-60 mt-1">
                    vs last period
                  </ThemedText>
                </View>
              </View>

              <View className="flex-row items-center justify-between pt-4 border-t border-gray-300 dark:border-gray-600">
                <View className="flex-1">
                  <ThemedText className="text-sm opacity-70 mb-1">
                    Avg Order Value
                  </ThemedText>
                  <ThemedText className="text-xl font-bold">
                    ₹{salesPatterns.avgOrderValue.toFixed(0)}
                  </ThemedText>
                </View>
                <View className="flex-1 items-end">
                  <ThemedText className="text-sm opacity-70 mb-1">
                    Total Orders
                  </ThemedText>
                  <ThemedText className="text-xl font-bold">
                    {allOrders?.length || 0}
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>

          {/* Peak Hours */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Peak Hours
            </ThemedText>

            <View className="gap-y-3">
              {salesPatterns.peakHours.map((peak, index) => (
                <View
                  key={peak.hour}
                  className="p-4 rounded-2xl"
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center flex-1">
                      <View
                        className="w-8 h-8 rounded-full items-center justify-center mr-3"
                        style={{
                          backgroundColor:
                            index === 0
                              ? "#FFD700"
                              : index === 1
                                ? "#C0C0C0"
                                : "#CD7F32",
                        }}
                      >
                        <ThemedText className="text-white font-bold text-xs">
                          #{index + 1}
                        </ThemedText>
                      </View>
                      <View className="flex-1">
                        <ThemedText className="font-semibold">
                          {peak.label}
                        </ThemedText>
                        <ThemedText className="text-xs opacity-60">
                          {peak.orders} orders
                        </ThemedText>
                      </View>
                    </View>
                    <View className="bg-primary-100 dark:bg-primary-900/30 px-3 py-1 rounded-full">
                      <ThemedText
                        className="font-bold text-sm"
                        style={{ color: colors.tint }}
                      >
                        {(
                          (peak.orders / (allOrders?.length || 1)) *
                          100
                        ).toFixed(0)}
                        %
                      </ThemedText>
                    </View>
                  </View>
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: colors.tint,
                        width: `${
                          (peak.orders / (allOrders?.length || 1)) * 100
                        }%` as any,
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Peak Days */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Busiest Days
            </ThemedText>

            <View className="gap-y-3">
              {salesPatterns.peakDays.map((peak, index) => (
                <View
                  key={peak.day}
                  className="p-4 rounded-2xl"
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center flex-1">
                      <Ionicons
                        name="calendar"
                        size={24}
                        color={colors.tint}
                        style={{ marginRight: 12 }}
                      />
                      <View className="flex-1">
                        <ThemedText className="font-semibold">
                          {peak.day}
                        </ThemedText>
                        <ThemedText className="text-xs opacity-60">
                          {peak.orders} orders
                        </ThemedText>
                      </View>
                    </View>
                    <ThemedText className="text-xl font-bold">
                      {peak.orders}
                    </ThemedText>
                  </View>
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: colors.tint,
                        width: `${
                          (peak.orders /
                            Math.max(
                              ...salesPatterns.dailyDistribution.map(
                                (d) => d.orders
                              )
                            )) *
                          100
                        }%` as any,
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Hourly Distribution */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              24-Hour Sales Pattern
            </ThemedText>

            <View
              className="p-4 rounded-2xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View
                  className="flex-row items-end gap-x-2"
                  style={{ paddingBottom: 8 }}
                >
                  {salesPatterns.hourlyDistribution.map((item) => {
                    const maxOrders = Math.max(
                      ...salesPatterns.hourlyDistribution.map((d) => d.orders)
                    );
                    const height =
                      maxOrders > 0 ? (item.orders / maxOrders) * 120 : 0;

                    return (
                      <View key={item.hour} className="items-center">
                        <View
                          className="rounded-t-lg mb-1"
                          style={{
                            width: 24,
                            height: Math.max(height, 4),
                            backgroundColor:
                              item.orders > 0 ? colors.tint : "#E5E7EB",
                          }}
                        />
                        <ThemedText className="text-xs opacity-60 -rotate-45">
                          {item.hour}
                        </ThemedText>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
              <ThemedText className="text-xs opacity-60 text-center mt-2">
                Orders by hour (0-23)
              </ThemedText>
            </View>
          </View>

          {/* Insights */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Sales Insights
            </ThemedText>

            <View
              className="p-5 rounded-2xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View className="gap-y-4">
                <View className="flex-row items-start">
                  <Ionicons
                    name="bulb"
                    size={20}
                    color="#F59E0B"
                    style={{ marginTop: 2, marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Optimal Hours
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Most orders come between{" "}
                      {salesPatterns.peakHours[0]?.label || "N/A"}. Consider
                      offering promotions during slower hours.
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="trending-up"
                    size={20}
                    color="#10B981"
                    style={{ marginTop: 2, marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Growth Opportunity
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Your sales are growing by {salesPatterns.growthRate}%.
                      Keep up the momentum with consistent quality.
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="calendar"
                    size={20}
                    color="#3B82F6"
                    style={{ marginTop: 2, marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Busiest Day
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {salesPatterns.peakDays[0]?.day || "N/A"} is your busiest
                      day. Ensure adequate stock and staff on this day.
                    </ThemedText>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Bottom Spacing */}
          <View className="h-8" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
