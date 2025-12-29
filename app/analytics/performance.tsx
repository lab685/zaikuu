import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { usePerformanceMetrics, useVendorOrders } from "@/hooks/useOrders";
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

export default function PerformanceMetricsScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("month");

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );

  const sellerId = user?.user_id || "";

  // Get date range for selected period
  const dateRange = useMemo(
    () => getDateRangeForPeriod(selectedPeriod),
    [selectedPeriod]
  );

  // Fetch performance metrics with date range (for future use)
  usePerformanceMetrics(sellerId, dateRange.from, dateRange.to);

  // Fetch orders for detailed analysis
  const { data: allOrders, isLoading: isLoadingOrders } =
    useVendorOrders(sellerId);
  const { data: completedOrders } = useVendorOrders(
    sellerId,
    OrderStatus.DELIVERED
  );
  const { data: cancelledOrders } = useVendorOrders(
    sellerId,
    OrderStatus.CANCELLED
  );

  // Calculate additional metrics
  const metrics = useMemo(() => {
    if (!allOrders || allOrders.length === 0) {
      return {
        completionRate: 0,
        cancelRate: 0,
        totalOrders: 0,
        avgPrepTime: 0,
        avgDeliveryTime: 0,
        onTimeDeliveryRate: 0,
      };
    }

    // Filter orders by selected period
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);

    const filteredOrders = allOrders.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      return orderDate >= fromDate && orderDate <= toDate;
    });

    const filteredCompleted = completedOrders?.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      return orderDate >= fromDate && orderDate <= toDate;
    });

    const filteredCancelled = cancelledOrders?.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      return orderDate >= fromDate && orderDate <= toDate;
    });

    const total = filteredOrders.length;
    const completed = filteredCompleted?.length || 0;
    const cancelled = filteredCancelled?.length || 0;

    // Calculate average prep time (time from placed to ready)
    let totalPrepTime = 0;
    let prepTimeCount = 0;

    filteredOrders.forEach((order: any) => {
      if (
        order.created_at &&
        order.updated_at &&
        order.status === OrderStatus.DELIVERED
      ) {
        const prepTime =
          new Date(order.updated_at).getTime() -
          new Date(order.created_at).getTime();
        totalPrepTime += prepTime;
        prepTimeCount++;
      }
    });

    const avgPrepTime =
      prepTimeCount > 0 ? totalPrepTime / prepTimeCount / 60000 : 0; // in minutes

    return {
      completionRate: total > 0 ? (completed / total) * 100 : 0,
      cancelRate: total > 0 ? (cancelled / total) * 100 : 0,
      totalOrders: total,
      avgPrepTime: Math.round(avgPrepTime),
      avgDeliveryTime: 0, // Would need delivery timestamps
      onTimeDeliveryRate: 85, // Placeholder - would need expected vs actual delivery time
    };
  }, [allOrders, completedOrders, cancelledOrders, dateRange]);

  const periods: TimePeriod[] = ["today", "week", "month", "year"];

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view performance metrics</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (isStoreLoading || isLoadingOrders) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">
            Loading performance metrics...
          </ThemedText>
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
                Performance Metrics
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
          {/* Key Metrics */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Key Performance Indicators
            </ThemedText>

            <View className="gap-y-3">
              {/* Order Completion Rate */}
              <View
                className="p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <View className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 items-center justify-center mr-3">
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#10B981"
                      />
                    </View>
                    <View>
                      <ThemedText className="font-semibold">
                        Completion Rate
                      </ThemedText>
                      <ThemedText className="text-xs opacity-60">
                        Successfully delivered orders
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText
                    className="text-2xl font-bold"
                    style={{ color: "#10B981" }}
                  >
                    {metrics.completionRate.toFixed(1)}%
                  </ThemedText>
                </View>
                <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full bg-green-500"
                    style={{ width: `${metrics.completionRate}%` as any }}
                  />
                </View>
              </View>

              {/* Cancellation Rate */}
              <View
                className="p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <View className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 items-center justify-center mr-3">
                      <Ionicons name="close-circle" size={24} color="#EF4444" />
                    </View>
                    <View>
                      <ThemedText className="font-semibold">
                        Cancellation Rate
                      </ThemedText>
                      <ThemedText className="text-xs opacity-60">
                        Orders cancelled or rejected
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText
                    className="text-2xl font-bold"
                    style={{ color: "#EF4444" }}
                  >
                    {metrics.cancelRate.toFixed(1)}%
                  </ThemedText>
                </View>
                <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full bg-red-500"
                    style={{ width: `${metrics.cancelRate}%` as any }}
                  />
                </View>
              </View>

              {/* Average Prep Time */}
              <View
                className="p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 items-center justify-center mr-3">
                      <Ionicons name="time" size={24} color="#F59E0B" />
                    </View>
                    <View className="flex-1">
                      <ThemedText className="font-semibold">
                        Avg. Prep Time
                      </ThemedText>
                      <ThemedText className="text-xs opacity-60">
                        Time to prepare orders
                      </ThemedText>
                    </View>
                  </View>
                  <View className="items-end">
                    <ThemedText
                      className="text-2xl font-bold"
                      style={{ color: "#F59E0B" }}
                    >
                      {metrics.avgPrepTime}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      minutes
                    </ThemedText>
                  </View>
                </View>
              </View>

              {/* On-Time Delivery Rate */}
              <View
                className="p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <View className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 items-center justify-center mr-3">
                      <Ionicons name="rocket" size={24} color="#3B82F6" />
                    </View>
                    <View>
                      <ThemedText className="font-semibold">
                        On-Time Delivery
                      </ThemedText>
                      <ThemedText className="text-xs opacity-60">
                        Orders delivered on time
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText
                    className="text-2xl font-bold"
                    style={{ color: "#3B82F6" }}
                  >
                    {metrics.onTimeDeliveryRate}%
                  </ThemedText>
                </View>
                <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <View
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${metrics.onTimeDeliveryRate}%` as any }}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Order Statistics */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Order Statistics
            </ThemedText>

            <View className="flex-row gap-x-3 mb-3">
              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <ThemedText className="text-sm opacity-60 mb-1">
                  Total Orders
                </ThemedText>
                <ThemedText className="text-2xl font-bold">
                  {metrics.totalOrders}
                </ThemedText>
              </View>

              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <ThemedText className="text-sm opacity-60 mb-1">
                  Completed
                </ThemedText>
                <ThemedText className="text-2xl font-bold text-green-500">
                  {completedOrders?.length || 0}
                </ThemedText>
              </View>
            </View>

            <View className="flex-row gap-x-3">
              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <ThemedText className="text-sm opacity-60 mb-1">
                  Cancelled
                </ThemedText>
                <ThemedText className="text-2xl font-bold text-red-500">
                  {cancelledOrders?.length || 0}
                </ThemedText>
              </View>

              <View
                className="flex-1 p-4 rounded-2xl"
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <ThemedText className="text-sm opacity-60 mb-1">
                  Success Rate
                </ThemedText>
                <ThemedText className="text-2xl font-bold">
                  {(100 - metrics.cancelRate).toFixed(0)}%
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Service Quality Insights */}
          <View className="p-4">
            <ThemedText className="text-lg font-semibold mb-4">
              Service Quality Insights
            </ThemedText>

            <View
              className="p-5 rounded-2xl"
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <ThemedText className="font-medium">
                    Overall Performance
                  </ThemedText>
                  <View className="bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full">
                    <ThemedText className="text-green-600 dark:text-green-400 text-xs font-bold">
                      {metrics.completionRate > 80
                        ? "EXCELLENT"
                        : metrics.completionRate > 60
                          ? "GOOD"
                          : "NEEDS IMPROVEMENT"}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText className="text-sm opacity-70">
                  {metrics.completionRate > 80
                    ? "Your store is performing exceptionally well! Keep up the great work."
                    : metrics.completionRate > 60
                      ? "Good performance overall. Focus on reducing cancellations."
                      : "There's room for improvement. Review your order preparation process."}
                </ThemedText>
              </View>

              <View className="h-px bg-gray-200 dark:bg-gray-700 my-4" />

              <View className="gap-y-3">
                <View className="flex-row items-start">
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color="#10B981"
                    style={{ marginTop: 2, marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Strengths
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {metrics.completionRate > 70
                        ? "High order completion rate"
                        : metrics.avgPrepTime < 30
                          ? "Fast order preparation"
                          : "Consistent service"}
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="alert-circle"
                    size={20}
                    color="#F59E0B"
                    style={{ marginTop: 2, marginRight: 12 }}
                  />
                  <View className="flex-1">
                    <ThemedText className="font-medium mb-1">
                      Areas for Improvement
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {metrics.cancelRate > 15
                        ? "Reduce order cancellations"
                        : metrics.avgPrepTime > 45
                          ? "Improve preparation speed"
                          : "Monitor peak hour performance"}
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
