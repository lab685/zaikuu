import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useVendorOrders } from "@/hooks/useOrders";
import { useProductsByStore } from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { OrderStatus, ProductCategoryLabels, type Product } from "@/models";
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

interface ProductPerformance extends Product {
  totalSold: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  lastOrderDate?: string;
  conversionRate: number;
}

type ViewMode =
  | "all"
  | "active"
  | "inactive"
  | "best-sellers"
  | "low-performers";

export default function ProductAnalytics() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [viewMode, setViewMode] = useState<ViewMode>("all");

  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );
  const { data: products = [], isLoading: isProductsLoading } =
    useProductsByStore(store?.id || "");
  const { data: orders = [], isLoading: isOrdersLoading } = useVendorOrders(
    user?.user_id || ""
  );
  // const { data: analytics, isLoading: isAnalyticsLoading } =
  //   useProductAnalytics(user?.user_id || "");

  // Calculate detailed product performance
  const productPerformance = useMemo(() => {
    const performanceMap = new Map<string, ProductPerformance>();

    // Initialize all products
    products.forEach((product) => {
      performanceMap.set(product.id, {
        ...product,
        totalSold: 0,
        totalRevenue: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        conversionRate: 0,
      });
    });

    // Calculate stats from orders
    orders
      .filter((order) => order.order_status === OrderStatus.DELIVERED)
      .forEach((order) => {
        order.items?.forEach((item) => {
          const existing = performanceMap.get(item.product_id);
          if (existing) {
            const itemRevenue = item.unit_price * item.quantity;
            existing.totalSold += item.quantity;
            existing.totalRevenue += itemRevenue;
            existing.totalOrders += 1;
            existing.averageOrderValue =
              existing.totalRevenue / existing.totalOrders;
            if (
              !existing.lastOrderDate ||
              new Date(order.created_at) > new Date(existing.lastOrderDate)
            ) {
              existing.lastOrderDate = order.created_at;
            }
          }
        });
      });

    return Array.from(performanceMap.values());
  }, [products, orders]);

  // Filter products based on view mode
  const filteredProducts = useMemo(() => {
    let filtered = productPerformance;

    switch (viewMode) {
      case "active":
        filtered = filtered.filter((p) => p.is_available);
        break;
      case "inactive":
        filtered = filtered.filter((p) => !p.is_available);
        break;
      case "best-sellers":
        filtered = filtered
          .filter((p) => p.totalSold > 0)
          .sort((a, b) => b.totalRevenue - a.totalRevenue)
          .slice(0, 20);
        break;
      case "low-performers":
        filtered = filtered.filter(
          (p) =>
            p.totalSold === 0 ||
            !p.lastOrderDate ||
            new Date().getTime() - new Date(p.lastOrderDate).getTime() >
              7 * 24 * 60 * 60 * 1000 // 7 days
        );
        break;
    }

    return filtered;
  }, [productPerformance, viewMode]);

  // Calculate summary stats
  const summary = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.is_available).length;
    const inactiveProducts = products.filter((p) => !p.is_available).length;
    const productsWithSales = productPerformance.filter(
      (p) => p.totalSold > 0
    ).length;
    const totalRevenue = productPerformance.reduce(
      (sum, p) => sum + p.totalRevenue,
      0
    );
    const topProduct = productPerformance.sort(
      (a, b) => b.totalRevenue - a.totalRevenue
    )[0];

    return {
      totalProducts,
      activeProducts,
      inactiveProducts,
      productsWithSales,
      totalRevenue,
      topProduct,
    };
  }, [products, productPerformance]);

  const isLoading = isStoreLoading || isProductsLoading || isOrdersLoading;

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view product analytics</ThemedText>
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
              Product Analytics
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
            <ThemedText className="mt-4">Loading product data...</ThemedText>
          </View>
        ) : (
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* Summary Cards */}
            <View className="p-4">
              <ThemedText className="text-lg font-semibold mb-4">
                Overview
              </ThemedText>
              <View className="gap-y-3">
                <View className="flex-row gap-x-3">
                  <View
                    className="flex-1 p-4 rounded-xl"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Ionicons name="cube" size={24} color="#3B82F6" />
                    <ThemedText className="text-2xl font-bold mt-2">
                      {summary.totalProducts}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Total Products
                    </ThemedText>
                  </View>
                  <View
                    className="flex-1 p-4 rounded-xl"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#10B981"
                    />
                    <ThemedText className="text-2xl font-bold mt-2">
                      {summary.activeProducts}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Active
                    </ThemedText>
                  </View>
                </View>

                <View className="flex-row gap-x-3">
                  <View
                    className="flex-1 p-4 rounded-xl"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Ionicons name="close-circle" size={24} color="#EF4444" />
                    <ThemedText className="text-2xl font-bold mt-2">
                      {summary.inactiveProducts}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Inactive
                    </ThemedText>
                  </View>
                  <View
                    className="flex-1 p-4 rounded-xl"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Ionicons name="trending-up" size={24} color="#F59E0B" />
                    <ThemedText className="text-2xl font-bold mt-2">
                      {summary.productsWithSales}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      With Sales
                    </ThemedText>
                  </View>
                </View>

                {summary.topProduct && (
                  <View
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: colors.tint + "15" }}
                  >
                    <View className="flex-row items-center mb-2">
                      <Ionicons name="trophy" size={20} color={colors.tint} />
                      <ThemedText
                        className="ml-2 font-semibold"
                        style={{ color: colors.tint }}
                      >
                        Top Performer
                      </ThemedText>
                    </View>
                    <ThemedText className="text-lg font-bold">
                      {summary.topProduct.name}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      ₹{summary.topProduct.totalRevenue.toFixed(2)} revenue •{" "}
                      {summary.topProduct.totalSold} sold
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>

            {/* Filter Tabs */}
            <View className="px-4 mb-4">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-x-2">
                  {(
                    [
                      "all",
                      "active",
                      "inactive",
                      "best-sellers",
                      "low-performers",
                    ] as ViewMode[]
                  ).map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      onPress={() => setViewMode(mode)}
                      className={`px-4 py-2 rounded-full ${
                        viewMode === mode
                          ? "bg-orange-500"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      <ThemedText
                        className={`capitalize text-sm ${
                          viewMode === mode
                            ? "text-white font-medium"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {mode.replace("-", " ")}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Products List */}
            <View className="px-4 pb-6">
              <View className="flex-row items-center justify-between mb-4">
                <ThemedText className="text-lg font-semibold">
                  Products ({filteredProducts.length})
                </ThemedText>
              </View>

              {filteredProducts.length > 0 ? (
                <View className="gap-y-3">
                  {filteredProducts.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      className="rounded-xl overflow-hidden"
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: product.is_available
                          ? colors.border
                          : "#EF4444" + "40",
                      }}
                      onPress={() =>
                        router.push({
                          pathname: "/vendor/add-product",
                          params: { productData: JSON.stringify(product) },
                        })
                      }
                    >
                      <View className="p-4">
                        <View className="flex-row items-start mb-3">
                          <View className="flex-1">
                            <View className="flex-row items-center mb-1">
                              <ThemedText className="text-base font-semibold flex-1">
                                {product.name}
                              </ThemedText>
                              <View
                                className="px-2 py-1 rounded-full"
                                style={{
                                  backgroundColor: product.is_available
                                    ? "#10B981" + "20"
                                    : "#EF4444" + "20",
                                }}
                              >
                                <ThemedText
                                  className="text-xs font-medium"
                                  style={{
                                    color: product.is_available
                                      ? "#10B981"
                                      : "#EF4444",
                                  }}
                                >
                                  {product.is_available ? "Active" : "Inactive"}
                                </ThemedText>
                              </View>
                            </View>
                            <ThemedText className="text-sm opacity-70">
                              {ProductCategoryLabels[product.category]}
                            </ThemedText>
                            <ThemedText className="text-sm font-medium mt-1">
                              ₹{product.discounted_price || product.price}
                              {product.discounted_price && (
                                <ThemedText className="text-xs opacity-50 line-through ml-2">
                                  ₹{product.price}
                                </ThemedText>
                              )}
                            </ThemedText>
                          </View>
                        </View>

                        {/* Performance Stats */}
                        {product.totalSold > 0 ? (
                          <View className="flex-row flex-wrap gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <View className="flex-row items-center">
                              <Ionicons
                                name="cart"
                                size={14}
                                color={colors.textSecondary}
                              />
                              <ThemedText className="text-xs ml-1 opacity-70">
                                {product.totalSold} sold
                              </ThemedText>
                            </View>
                            <View className="flex-row items-center">
                              <Ionicons
                                name="cash"
                                size={14}
                                color={colors.textSecondary}
                              />
                              <ThemedText className="text-xs ml-1 opacity-70">
                                ₹{product.totalRevenue.toFixed(2)} revenue
                              </ThemedText>
                            </View>
                            <View className="flex-row items-center">
                              <Ionicons
                                name="receipt"
                                size={14}
                                color={colors.textSecondary}
                              />
                              <ThemedText className="text-xs ml-1 opacity-70">
                                {product.totalOrders} orders
                              </ThemedText>
                            </View>
                            {product.lastOrderDate && (
                              <View className="flex-row items-center">
                                <Ionicons
                                  name="time"
                                  size={14}
                                  color={colors.textSecondary}
                                />
                                <ThemedText className="text-xs ml-1 opacity-70">
                                  Last:{" "}
                                  {new Date(
                                    product.lastOrderDate
                                  ).toLocaleDateString()}
                                </ThemedText>
                              </View>
                            )}
                          </View>
                        ) : (
                          <View className="pt-3 border-t border-gray-200 dark:border-gray-700">
                            <View className="flex-row items-center">
                              <Ionicons
                                name="warning"
                                size={14}
                                color="#F59E0B"
                              />
                              <ThemedText className="text-xs ml-1 opacity-70">
                                No sales yet
                              </ThemedText>
                            </View>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View
                  className="p-8 rounded-xl items-center"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Ionicons
                    name="cube-outline"
                    size={48}
                    color={colors.textSecondary}
                  />
                  <ThemedText className="mt-3 text-center font-semibold">
                    No products found
                  </ThemedText>
                  <ThemedText className="mt-1 text-center opacity-70 text-sm">
                    {viewMode === "all"
                      ? "Add products to your store to start tracking"
                      : `No ${viewMode.replace("-", " ")} products`}
                  </ThemedText>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}
