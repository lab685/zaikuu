import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useVendorOrders } from "@/hooks/useOrders";
import { useStoreByUser } from "@/hooks/useStores";
import { OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CustomerStats {
  userId: string;
  name: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  lastOrderDate: string;
}

interface AddressStats {
  addressId: string;
  fullAddress: string;
  orderCount: number;
  totalRevenue: number;
}

export default function CustomerAnalytics() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );
  const { data: orders = [], isLoading: isOrdersLoading } = useVendorOrders(
    user?.user_id || ""
  );

  // Calculate customer statistics
  const customerStats = useMemo(() => {
    const customerMap = new Map<string, CustomerStats>();

    orders
      .filter((order) => order.order_status === OrderStatus.DELIVERED)
      .forEach((order) => {
        const customerId = order.buyer_id;
        if (!customerId) return;

        const existing = customerMap.get(customerId);
        if (existing) {
          existing.totalOrders += 1;
          existing.totalSpent += order.total_amount;
          existing.averageOrderValue =
            existing.totalSpent / existing.totalOrders;
          if (new Date(order.created_at) > new Date(existing.lastOrderDate)) {
            existing.lastOrderDate = order.created_at;
          }
        } else {
          customerMap.set(customerId, {
            userId: customerId,
            name:
              `${order.buyer?.first_name || ""} ${order.buyer?.last_name || ""}`.trim() ||
              "Unknown",
            email: order.buyer?.email || "",
            totalOrders: 1,
            totalSpent: order.total_amount,
            averageOrderValue: order.total_amount,
            lastOrderDate: order.created_at,
          });
        }
      });

    return Array.from(customerMap.values()).sort(
      (a, b) => b.totalSpent - a.totalSpent
    );
  }, [orders]);

  // Calculate address statistics
  const addressStats = useMemo(() => {
    const addressMap = new Map<string, AddressStats>();

    orders
      .filter((order) => order.order_status === OrderStatus.DELIVERED)
      .forEach((order) => {
        const addressId = order.delivery_address_id;
        if (!addressId) return;

        const existing = addressMap.get(addressId);
        if (existing) {
          existing.orderCount += 1;
          existing.totalRevenue += order.total_amount;
        } else {
          addressMap.set(addressId, {
            addressId,
            fullAddress:
              order.delivery_address?.full_address || "Address not available",
            orderCount: 1,
            totalRevenue: order.total_amount,
          });
        }
      });

    return Array.from(addressMap.values()).sort(
      (a, b) => b.orderCount - a.orderCount
    );
  }, [orders]);

  // Calculate customer insights
  const insights = useMemo(() => {
    const totalCustomers = customerStats.length;
    const repeatCustomers = customerStats.filter(
      (c) => c.totalOrders > 1
    ).length;
    const repeatRate =
      totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;

    const avgLifetimeValue =
      totalCustomers > 0
        ? customerStats.reduce((sum, c) => sum + c.totalSpent, 0) /
          totalCustomers
        : 0;

    const topSpender = customerStats[0] || null;

    return {
      totalCustomers,
      repeatCustomers,
      repeatRate,
      avgLifetimeValue,
      topSpender,
    };
  }, [customerStats]);

  const isLoading = isStoreLoading || isOrdersLoading;

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view customer analytics</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center p-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View className="flex-1">
            <ThemedText className="text-xl font-bold">
              Customer Analytics
            </ThemedText>
            {store && (
              <ThemedText className="text-sm opacity-70">
                {store.name}
              </ThemedText>
            )}
          </View>
        </View>

        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.tint} />
            <ThemedText className="mt-4">Loading customer data...</ThemedText>
          </View>
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* Key Insights */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Key Insights
              </ThemedText>
              <View className="gap-y-3">
                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: "#8B5CF6" + "20" }}
                      >
                        <Ionicons name="people" size={20} color="#8B5CF6" />
                      </View>
                      <View className="ml-3">
                        <ThemedText className="text-sm opacity-70">
                          Total Customers
                        </ThemedText>
                        <ThemedText className="text-2xl font-bold">
                          {insights.totalCustomers}
                        </ThemedText>
                      </View>
                    </View>
                  </View>
                </View>

                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: "#10B981" + "20" }}
                      >
                        <Ionicons name="repeat" size={20} color="#10B981" />
                      </View>
                      <View className="ml-3">
                        <ThemedText className="text-sm opacity-70">
                          Repeat Customer Rate
                        </ThemedText>
                        <ThemedText className="text-2xl font-bold">
                          {insights.repeatRate.toFixed(1)}%
                        </ThemedText>
                      </View>
                    </View>
                    <ThemedText className="text-sm opacity-70">
                      {insights.repeatCustomers} of {insights.totalCustomers}
                    </ThemedText>
                  </View>
                </View>

                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <View
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: "#F59E0B" + "20" }}
                      >
                        <Ionicons name="wallet" size={20} color="#F59E0B" />
                      </View>
                      <View className="ml-3">
                        <ThemedText className="text-sm opacity-70">
                          Avg Customer Lifetime Value
                        </ThemedText>
                        <ThemedText className="text-2xl font-bold">
                          ₹{insights.avgLifetimeValue.toFixed(2)}
                        </ThemedText>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Top Customers */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Top Customers
              </ThemedText>
              {customerStats.length > 0 ? (
                <View
                  className="rounded-xl overflow-hidden"
                  style={{ backgroundColor: colors.surface }}
                >
                  {customerStats.slice(0, 10).map((customer, index) => (
                    <View
                      key={customer.userId}
                      className="p-4 border-b"
                      style={{ borderColor: colors.border }}
                    >
                      <View className="flex-row items-center">
                        <View
                          className="w-10 h-10 rounded-full items-center justify-center mr-3"
                          style={{ backgroundColor: colors.tint + "20" }}
                        >
                          <ThemedText
                            className="font-bold"
                            style={{ color: colors.tint }}
                          >
                            #{index + 1}
                          </ThemedText>
                        </View>
                        <View className="flex-1">
                          <ThemedText className="font-semibold">
                            {customer.name}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70">
                            {customer.email}
                          </ThemedText>
                        </View>
                        <View className="items-end">
                          <ThemedText className="font-bold text-green-500">
                            ₹{customer.totalSpent.toFixed(2)}
                          </ThemedText>
                          <ThemedText className="text-xs opacity-70">
                            {customer.totalOrders} orders
                          </ThemedText>
                          <ThemedText className="text-xs opacity-70">
                            Avg: ₹{customer.averageOrderValue.toFixed(2)}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View
                  className="p-8 rounded-xl items-center"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons
                    name="people-outline"
                    size={48}
                    color={colors.textSecondary}
                  />
                  <ThemedText className="mt-3 text-center opacity-70">
                    No customer data yet
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Top Delivery Addresses */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Popular Delivery Areas
              </ThemedText>
              {addressStats.length > 0 ? (
                <View
                  className="rounded-xl overflow-hidden"
                  style={{ backgroundColor: colors.surface }}
                >
                  {addressStats.slice(0, 10).map((address, index) => (
                    <View
                      key={address.addressId}
                      className="p-4 border-b"
                      style={{ borderColor: colors.border }}
                    >
                      <View className="flex-row items-start">
                        <View
                          className="w-10 h-10 rounded-full items-center justify-center mr-3"
                          style={{ backgroundColor: "#3B82F6" + "20" }}
                        >
                          <Ionicons name="location" size={20} color="#3B82F6" />
                        </View>
                        <View className="flex-1">
                          <ThemedText className="font-medium">
                            {address.fullAddress}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70 mt-1">
                            {address.orderCount} orders • ₹
                            {address.totalRevenue.toFixed(2)} revenue
                          </ThemedText>
                        </View>
                        <View
                          className="px-3 py-1 rounded-full"
                          style={{ backgroundColor: colors.tint + "20" }}
                        >
                          <ThemedText
                            className="text-xs font-medium"
                            style={{ color: colors.tint }}
                          >
                            #{index + 1}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View
                  className="p-8 rounded-xl items-center"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons
                    name="location-outline"
                    size={48}
                    color={colors.textSecondary}
                  />
                  <ThemedText className="mt-3 text-center opacity-70">
                    No delivery address data yet
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Customer Segmentation */}
            <View className="p-4 pb-8">
              <ThemedText className="text-lg font-semibold mb-4">
                Customer Segmentation
              </ThemedText>
              <View className="gap-y-3">
                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <ThemedText className="font-medium">
                      New Customers (1 order)
                    </ThemedText>
                    <ThemedText className="font-bold">
                      {customerStats.filter((c) => c.totalOrders === 1).length}
                    </ThemedText>
                  </View>
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: "#EF4444",
                        width:
                          `${((customerStats.filter((c) => c.totalOrders === 1).length / Math.max(customerStats.length, 1)) * 100).toFixed(0)}%` as any,
                      }}
                    />
                  </View>
                </View>

                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <ThemedText className="font-medium">
                      Regular Customers (2-5 orders)
                    </ThemedText>
                    <ThemedText className="font-bold">
                      {
                        customerStats.filter(
                          (c) => c.totalOrders >= 2 && c.totalOrders <= 5
                        ).length
                      }
                    </ThemedText>
                  </View>
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: "#F59E0B",
                        width:
                          `${((customerStats.filter((c) => c.totalOrders >= 2 && c.totalOrders <= 5).length / Math.max(customerStats.length, 1)) * 100).toFixed(0)}%` as any,
                      }}
                    />
                  </View>
                </View>

                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <ThemedText className="font-medium">
                      Loyal Customers (6+ orders)
                    </ThemedText>
                    <ThemedText className="font-bold">
                      {customerStats.filter((c) => c.totalOrders >= 6).length}
                    </ThemedText>
                  </View>
                  <View className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <View
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: "#10B981",
                        width:
                          `${((customerStats.filter((c) => c.totalOrders > 5).length / Math.max(customerStats.length, 1)) * 100).toFixed(0)}%` as any,
                      }}
                    />
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
