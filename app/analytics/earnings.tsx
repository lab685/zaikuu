import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useEarningsBreakdown,
  useGenerateReport,
  usePerformanceMetrics,
  useProductAnalytics,
  useSalesAnalytics,
  useVendorOrders,
} from "@/hooks/useOrders";
import { useProductsByStore } from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { OrderStatus, type Product } from "@/models";
import { TimePeriod } from "@/models/ordersModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EarningsScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("month");
  const [activeTab, setActiveTab] = useState<
    "earnings" | "sales" | "products" | "performance"
  >("earnings");

  // Get the vendor's store first
  const { data: store, isLoading: isStoreLoading } = useStoreByUser(
    user?.user_id
  );

  // Use user_id as seller_id for analytics
  const sellerId = user?.user_id || "";

  // Fetch comprehensive analytics data
  // const { data: analytics, isLoading: isAnalyticsLoading } = useVendorAnalytics(
  //   sellerId,
  //   selectedPeriod
  // );
  const { data: earnings, isLoading: isEarningsLoading } = useEarningsBreakdown(
    sellerId,
    selectedPeriod
  );
  const { data: sales, isLoading: isSalesLoading } = useSalesAnalytics(
    sellerId,
    selectedPeriod
  );
  const { data: products, isLoading: isProductsLoading } =
    useProductAnalytics(sellerId);
  const { data: performance, isLoading: isPerformanceLoading } =
    usePerformanceMetrics(sellerId);

  // Get ALL products from store
  const { data: allProducts = [], isLoading: isAllProductsLoading } =
    useProductsByStore(store?.id || "");

  // Get orders to calculate product performance
  const { data: orders = [], isLoading: isOrdersLoading } = useVendorOrders(
    user?.user_id || ""
  );

  const generateReport = useGenerateReport();

  const isLoading =
    isStoreLoading ||
    isEarningsLoading ||
    isSalesLoading ||
    isProductsLoading ||
    isPerformanceLoading ||
    isAllProductsLoading ||
    isOrdersLoading;

  const handleExportReport = async () => {
    if (!sellerId) return;

    try {
      const report = await generateReport.mutateAsync({
        sellerId: sellerId,
        reportType: activeTab,
        period: selectedPeriod,
      });

      Alert.alert(
        "Report Generated",
        `Your ${activeTab} report has been generated successfully. Report ID: ${report.generated_at}`,
        [{ text: "OK" }]
      );
    } catch {
      Alert.alert("Error", "Failed to generate report. Please try again.");
    }
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to view earnings</ThemedText>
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
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {(
                  ["today", "week", "month", "quarter", "year"] as TimePeriod[]
                ).map((period) => (
                  <TouchableOpacity
                    key={period}
                    onPress={() => setSelectedPeriod(period)}
                    className="py-3 px-4 rounded-lg min-w-[80px]"
                    style={{
                      backgroundColor:
                        selectedPeriod === period
                          ? colors.tint
                          : colors.surface,
                    }}
                  >
                    <Text
                      className="text-center font-medium"
                      style={{
                        color:
                          selectedPeriod === period ? "white" : colors.text,
                      }}
                    >
                      {period.charAt(0).toUpperCase() + period.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Tab Selector */}
          <View className="px-4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2 mb-4">
                {(
                  ["earnings", "sales", "products", "performance"] as const
                ).map((tab) => (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setActiveTab(tab)}
                    className="py-2 px-4 rounded-full border"
                    style={{
                      backgroundColor:
                        activeTab === tab ? colors.tint : "transparent",
                      borderColor: colors.tint,
                    }}
                  >
                    <Text
                      className="font-medium capitalize"
                      style={{
                        color: activeTab === tab ? "white" : colors.tint,
                      }}
                    >
                      {tab}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {isLoading ? (
            <View className="flex-row justify-center py-8">
              <ActivityIndicator size="large" color={colors.tint} />
              <ThemedText className="ml-3">
                Loading analytics data...
              </ThemedText>
            </View>
          ) : (
            <>
              {/* Store Info Banner */}
              {store && (
                <View className="px-4 pb-4">
                  <View
                    className="p-4 rounded-lg"
                    style={{ backgroundColor: colors.tint + "10" }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="storefront"
                        size={24}
                        color={colors.tint}
                      />
                      <View className="ml-3 flex-1">
                        <ThemedText className="font-semibold">
                          {store.name}
                        </ThemedText>
                        <ThemedText className="text-sm opacity-70">
                          Analytics for {selectedPeriod}
                        </ThemedText>
                      </View>
                    </View>
                  </View>
                </View>
              )}

              {/* Earnings Tab */}
              {activeTab === "earnings" &&
                (earnings ? (
                  <EarningsTab earnings={earnings} colors={colors} />
                ) : (
                  <View className="p-4">
                    <ThemedText className="text-center opacity-70">
                      No earnings data available for this period
                    </ThemedText>
                  </View>
                ))}

              {/* Sales Tab */}
              {activeTab === "sales" &&
                (sales ? (
                  <SalesTab sales={sales} colors={colors} />
                ) : (
                  <View className="p-4">
                    <ThemedText className="text-center opacity-70">
                      No sales data available for this period
                    </ThemedText>
                  </View>
                ))}

              {/* Products Tab */}
              {activeTab === "products" && (
                <ProductsTab
                  products={products}
                  allProducts={allProducts}
                  orders={orders}
                  colors={colors}
                />
              )}

              {/* Performance Tab */}
              {activeTab === "performance" &&
                (performance ? (
                  <PerformanceTab performance={performance} colors={colors} />
                ) : (
                  <View className="p-4">
                    <ThemedText className="text-center opacity-70">
                      No performance metrics available
                    </ThemedText>
                  </View>
                ))}

              {/* Export Options */}
              <View className="p-4">
                <ThemedText className="text-lg font-semibold mb-4">
                  Export Reports
                </ThemedText>

                <TouchableOpacity
                  onPress={handleExportReport}
                  disabled={generateReport.isPending}
                  className="p-4 rounded-lg border"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: generateReport.isPending ? 0.6 : 1,
                  }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      {generateReport.isPending ? (
                        <ActivityIndicator size={24} color={colors.tint} />
                      ) : (
                        <Ionicons
                          name="download"
                          size={24}
                          color={colors.tint}
                        />
                      )}
                      <View className="ml-3">
                        <ThemedText className="font-medium">
                          Download{" "}
                          {activeTab.charAt(0).toUpperCase() +
                            activeTab.slice(1)}{" "}
                          Report
                        </ThemedText>
                        <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                          Export detailed {activeTab} report for{" "}
                          {selectedPeriod}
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
    </SafeAreaView>
  );
}

// Earnings Tab Component
function EarningsTab({ earnings, colors }: { earnings: any; colors: any }) {
  const hasData = earnings && earnings.total_orders > 0;

  if (!hasData) {
    return (
      <View className="p-4">
        <View
          className="p-8 rounded-lg items-center"
          style={{ backgroundColor: colors.surface }}
        >
          <Ionicons
            name="analytics-outline"
            size={64}
            color={colors.textSecondary}
          />
          <ThemedText className="mt-4 text-lg font-semibold text-center">
            No Earnings Data Yet
          </ThemedText>
          <ThemedText className="mt-2 text-center opacity-70">
            Start receiving orders to see your earnings breakdown
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Earnings Breakdown
      </ThemedText>

      <View className="gap-y-4">
        {/* Revenue Distribution with Visual Bars */}
        {(earnings.gross_revenue || 0) > 0 && (
          <View
            className="p-4 rounded-lg"
            style={{ backgroundColor: colors.surface }}
          >
            <ThemedText className="font-semibold mb-4 text-center">
              Revenue Distribution
            </ThemedText>

            {/* Net Earnings Bar */}
            <View className="mb-4">
              <View className="flex-row justify-between items-center mb-2">
                <View className="flex-row items-center">
                  <View
                    className="w-4 h-4 rounded-full mr-2"
                    style={{ backgroundColor: colors.tint || "#FF6B35" }}
                  />
                  <ThemedText className="text-sm font-medium">
                    Net Earnings
                  </ThemedText>
                </View>
                <ThemedText className="text-sm font-bold">
                  ₹{(earnings.net_earnings || 0).toFixed(2)} (
                  {(
                    ((earnings.net_earnings || 0) /
                      Math.max(earnings.gross_revenue || 1, 1)) *
                    100
                  ).toFixed(0)}
                  %)
                </ThemedText>
              </View>
              <View className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: colors.tint || "#FF6B35",
                    width: `${(
                      ((earnings.net_earnings || 0) /
                        Math.max(earnings.gross_revenue || 1, 1)) *
                      100
                    ).toFixed(0)}%` as any,
                  }}
                />
              </View>
            </View>

            {/* Platform Fee Bar */}
            <View>
              <View className="flex-row justify-between items-center mb-2">
                <View className="flex-row items-center">
                  <View className="w-4 h-4 rounded-full mr-2 bg-red-500" />
                  <ThemedText className="text-sm font-medium">
                    Platform Fee
                  </ThemedText>
                </View>
                <ThemedText className="text-sm font-bold">
                  ₹{(earnings.platform_fee || 0).toFixed(2)} (
                  {(
                    ((earnings.platform_fee || 0) /
                      Math.max(earnings.gross_revenue || 1, 1)) *
                    100
                  ).toFixed(0)}
                  %)
                </ThemedText>
              </View>
              <View className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <View
                  className="h-full rounded-full bg-red-500"
                  style={{
                    width: `${(
                      ((earnings.platform_fee || 0) /
                        Math.max(earnings.gross_revenue || 1, 1)) *
                      100
                    ).toFixed(0)}%` as any,
                  }}
                />
              </View>
            </View>
          </View>
        )}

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
              ₹{earnings.gross_revenue?.toFixed(2) || "0.00"}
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
              <Ionicons name="remove-circle" size={24} color="#EF4444" />
              <ThemedText className="ml-2 font-medium">
                Platform Fee (
                {((earnings.commission_rate || 0) * 100).toFixed(0)}%)
              </ThemedText>
            </View>
            <ThemedText className="text-xl font-bold text-red-600">
              -₹{earnings.platform_fee?.toFixed(2) || "0.00"}
            </ThemedText>
          </View>
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
            Zaikuu service fee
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
              <ThemedText className="ml-2 font-medium">Net Earnings</ThemedText>
            </View>
            <ThemedText
              className="text-2xl font-bold"
              style={{ color: colors.tint }}
            >
              ₹{earnings.net_earnings?.toFixed(2) || "0.00"}
            </ThemedText>
          </View>
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
            Your take-home amount
          </ThemedText>
        </View>

        {/* Order Statistics */}
        <View className="flex-row flex-wrap gap-3 mt-6">
          <StatsCard
            title="Total Orders"
            value={earnings.total_orders || 0}
            icon="receipt"
            color={colors.tint}
          />
          <StatsCard
            title="Avg Order Value"
            value={`₹${earnings.average_order_value?.toFixed(2) || "0.00"}`}
            icon="trending-up"
            color="#10B981"
          />
        </View>
      </View>
    </View>
  );
}

// Sales Tab Component
function SalesTab({ sales, colors }: { sales: any; colors: any }) {
  const hasData =
    sales && (sales.daily_sales?.length > 0 || sales.peak_hours?.length > 0);

  if (!hasData) {
    return (
      <View className="p-4">
        <View
          className="p-8 rounded-lg items-center"
          style={{ backgroundColor: colors.surface }}
        >
          <Ionicons
            name="bar-chart-outline"
            size={64}
            color={colors.textSecondary}
          />
          <ThemedText className="mt-4 text-lg font-semibold text-center">
            No Sales Data Yet
          </ThemedText>
          <ThemedText className="mt-2 text-center opacity-70">
            Complete some orders to see sales analytics
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Sales Analytics
      </ThemedText>

      {/* Daily Sales Chart */}
      {sales.daily_sales && sales.daily_sales.length > 0 && (
        <View
          className="p-4 rounded-lg mb-4"
          style={{ backgroundColor: colors.surface }}
        >
          <ThemedText className="font-semibold mb-3">
            Daily Sales Trend
          </ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row items-end gap-2 h-32">
              {sales.daily_sales.slice(-7).map((day: any, index: number) => {
                const maxRevenue = Math.max(
                  ...sales.daily_sales.map((d: any) => d.revenue || 0),
                  1
                );
                const height = Math.max((day.revenue / maxRevenue) * 100, 5);
                return (
                  <View key={day.date} className="items-center">
                    <View
                      className="bg-blue-500 rounded-t"
                      style={{
                        height: height,
                        width: 30,
                      }}
                    />
                    <Text
                      className="text-xs mt-1"
                      style={{ color: colors.textSecondary }}
                    >
                      {new Date(day.date).getDate()}
                    </Text>
                    <Text
                      className="text-xs font-bold"
                      style={{ color: colors.text }}
                    >
                      ₹{(day.revenue || 0).toFixed(0)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Peak Hours */}
      {sales.peak_hours && sales.peak_hours.length > 0 && (
        <View
          className="p-4 rounded-lg mb-4"
          style={{ backgroundColor: colors.surface }}
        >
          <ThemedText className="font-semibold mb-3">Peak Hours</ThemedText>
          <View className="gap-y-2">
            {sales.peak_hours
              .sort((a: any, b: any) => (b.orders || 0) - (a.orders || 0))
              .slice(0, 5)
              .map((hour: any) => (
                <View
                  key={hour.hour}
                  className="flex-row justify-between items-center"
                >
                  <ThemedText>
                    {hour.hour}:00 - {hour.hour + 1}:00
                  </ThemedText>
                  <View className="flex-row items-center">
                    <ThemedText className="mr-2">
                      {hour.orders || 0} orders
                    </ThemedText>
                    <ThemedText className="font-bold">
                      ₹{(hour.revenue || 0).toFixed(2)}
                    </ThemedText>
                  </View>
                </View>
              ))}
          </View>
        </View>
      )}

      {/* Peak Days */}
      {sales.peak_days && sales.peak_days.length > 0 && (
        <View
          className="p-4 rounded-lg"
          style={{ backgroundColor: colors.surface }}
        >
          <ThemedText className="font-semibold mb-3">
            Best Days of Week
          </ThemedText>
          <View className="gap-y-2">
            {sales.peak_days
              .sort((a: any, b: any) => (b.revenue || 0) - (a.revenue || 0))
              .slice(0, 3)
              .map((day: any) => (
                <View
                  key={day.day_of_week}
                  className="flex-row justify-between items-center"
                >
                  <ThemedText>{day.day_name}</ThemedText>
                  <View className="flex-row items-center">
                    <ThemedText className="mr-2">
                      {day.orders || 0} orders
                    </ThemedText>
                    <ThemedText className="font-bold">
                      ₹{(day.revenue || 0).toFixed(2)}
                    </ThemedText>
                  </View>
                </View>
              ))}
          </View>
        </View>
      )}
    </View>
  );
}

// Products Tab Component
function ProductsTab({
  products,
  allProducts,
  orders,
  colors,
}: {
  products: any;
  allProducts: Product[];
  orders: any[];
  colors: any;
}) {
  // Calculate product performance from orders
  const productPerformance = useMemo(() => {
    if (!allProducts || !orders) {
      return [];
    }

    const perfMap = new Map<
      string,
      {
        product: Product;
        totalSold: number;
        totalRevenue: number;
        totalOrders: number;
      }
    >();

    // Initialize all products
    allProducts.forEach((product) => {
      perfMap.set(product.id, {
        product,
        totalSold: 0,
        totalRevenue: 0,
        totalOrders: 0,
      });
    });

    // Calculate stats from delivered orders
    orders
      .filter((order) => order.order_status === OrderStatus.DELIVERED)
      .forEach((order) => {
        if (order.items && Array.isArray(order.items)) {
          order.items.forEach((item: any) => {
            const existing = perfMap.get(item.product_id);
            if (existing) {
              existing.totalSold += item.quantity || 0;
              existing.totalRevenue +=
                (item.unit_price || 0) * (item.quantity || 0);
              existing.totalOrders += 1;
            }
          });
        }
      });

    return Array.from(perfMap.values());
  }, [allProducts, orders]);

  const hasData = allProducts.length > 0;

  if (!hasData) {
    return (
      <View className="p-4">
        <View
          className="p-8 rounded-lg items-center"
          style={{ backgroundColor: colors.surface }}
        >
          <Ionicons
            name="cube-outline"
            size={64}
            color={colors.textSecondary}
          />
          <ThemedText className="mt-4 text-lg font-semibold text-center">
            No Products Yet
          </ThemedText>
          <ThemedText className="mt-2 text-center opacity-70">
            Add products to your store to see analytics
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        All Products ({allProducts.length})
      </ThemedText>

      {/* Best Selling Products */}
      {products?.best_selling && products.best_selling.length > 0 && (
        <View
          className="p-4 rounded-lg mb-4"
          style={{ backgroundColor: colors.surface }}
        >
          <ThemedText className="font-semibold mb-3">
            Top 5 Best Sellers
          </ThemedText>
          <View className="gap-y-3">
            {products.best_selling
              .slice(0, 5)
              .map((product: any, index: number) => (
                <View
                  key={product.product_id}
                  className="flex-row items-center justify-between"
                >
                  <View className="flex-1">
                    <View className="flex-row items-center">
                      <View
                        className="w-6 h-6 rounded-full items-center justify-center mr-3"
                        style={{ backgroundColor: colors.tint }}
                      >
                        <Text className="text-white text-xs font-bold">
                          {index + 1}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <ThemedText className="font-medium">
                          {product.product_name}
                        </ThemedText>
                        <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                          {product.category}
                        </ThemedText>
                      </View>
                    </View>
                  </View>
                  <View className="items-end">
                    <ThemedText className="font-bold">
                      ₹{(product.total_revenue || 0).toFixed(2)}
                    </ThemedText>
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      {product.units_sold || 0} sold
                    </ThemedText>
                  </View>
                </View>
              ))}
          </View>
        </View>
      )}

      {/* All Products List */}
      <View
        className="p-4 rounded-lg"
        style={{ backgroundColor: colors.surface }}
      >
        <ThemedText className="font-semibold mb-3">
          Complete Product Inventory
        </ThemedText>
        <View className="gap-y-3">
          {productPerformance
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .map((perf) => (
              <View
                key={perf.product.id}
                className="p-3 rounded-lg border"
                style={{
                  borderColor: perf.product.is_available
                    ? colors.border
                    : "#EF4444" + "40",
                  backgroundColor: perf.product.is_available
                    ? "transparent"
                    : "#EF4444" + "10",
                }}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1">
                    <ThemedText className="font-medium">
                      {perf.product.name}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {perf.product.category || "Uncategorized"} • ₹
                      {perf.product.discounted_price || perf.product.price}
                    </ThemedText>
                  </View>
                  <View
                    className="px-2 py-1 rounded"
                    style={{
                      backgroundColor: perf.product.is_available
                        ? "#10B981" + "20"
                        : "#EF4444" + "20",
                    }}
                  >
                    <ThemedText
                      className="text-xs font-medium"
                      style={{
                        color: perf.product.is_available
                          ? "#10B981"
                          : "#EF4444",
                      }}
                    >
                      {perf.product.is_available ? "Active" : "Inactive"}
                    </ThemedText>
                  </View>
                </View>

                {perf.totalSold > 0 ? (
                  <View className="flex-row flex-wrap gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="cart"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <ThemedText className="text-xs ml-1 opacity-70">
                        {perf.totalSold} sold
                      </ThemedText>
                    </View>
                    <View className="flex-row items-center">
                      <Ionicons
                        name="cash"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <ThemedText className="text-xs ml-1 opacity-70">
                        ₹{perf.totalRevenue.toFixed(2)}
                      </ThemedText>
                    </View>
                    <View className="flex-row items-center">
                      <Ionicons
                        name="receipt"
                        size={12}
                        color={colors.textSecondary}
                      />
                      <ThemedText className="text-xs ml-1 opacity-70">
                        {perf.totalOrders} orders
                      </ThemedText>
                    </View>
                  </View>
                ) : (
                  <View className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center">
                      <Ionicons name="warning" size={12} color="#F59E0B" />
                      <ThemedText className="text-xs ml-1 opacity-70">
                        No sales yet
                      </ThemedText>
                    </View>
                  </View>
                )}
              </View>
            ))}
        </View>
      </View>

      {/* Category Performance */}
      {products?.category_performance &&
        products.category_performance.length > 0 && (
          <View
            className="p-4 rounded-lg mt-4"
            style={{ backgroundColor: colors.surface }}
          >
            <ThemedText className="font-semibold mb-3">
              Category Performance
            </ThemedText>
            <View className="gap-y-3">
              {products.category_performance.map((category: any) => (
                <View
                  key={category.category}
                  className="flex-row justify-between items-center"
                >
                  <ThemedText className="flex-1">
                    {category.category}
                  </ThemedText>
                  <View className="items-end">
                    <ThemedText className="font-bold">
                      ₹{(category.total_revenue || 0).toFixed(2)}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {category.units_sold || 0} sold
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
    </View>
  );
}

// Performance Tab Component
function PerformanceTab({
  performance,
  colors,
}: {
  performance: any;
  colors: any;
}) {
  const hasData = performance && Object.keys(performance).length > 0;

  if (!hasData) {
    return (
      <View className="p-4">
        <View
          className="p-8 rounded-lg items-center"
          style={{ backgroundColor: colors.surface }}
        >
          <Ionicons
            name="speedometer-outline"
            size={64}
            color={colors.textSecondary}
          />
          <ThemedText className="mt-4 text-lg font-semibold text-center">
            No Performance Data Yet
          </ThemedText>
          <ThemedText className="mt-2 text-center opacity-70">
            Complete orders to track performance metrics
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Performance Metrics
      </ThemedText>

      <View className="gap-y-4">
        <MetricCard
          title="Order Completion Rate"
          value={`${(performance.completion_rate || 0).toFixed(1)}%`}
          icon="checkmark-circle"
          color="#10B981"
          colors={colors}
        />

        <MetricCard
          title="Average Preparation Time"
          value={`${performance.average_preparation_time || 0} min`}
          icon="time"
          color="#F59E0B"
          colors={colors}
        />

        <MetricCard
          title="Customer Satisfaction"
          value={`${(performance.customer_satisfaction || 0).toFixed(1)}/5.0`}
          icon="star"
          color="#EAB308"
          colors={colors}
        />

        <MetricCard
          title="Repeat Customer Rate"
          value={`${(performance.repeat_customer_rate || 0).toFixed(1)}%`}
          icon="people"
          color="#8B5CF6"
          colors={colors}
        />

        <MetricCard
          title="Order Accuracy"
          value={`${(performance.order_accuracy || 0).toFixed(1)}%`}
          icon="shield-checkmark"
          color="#06B6D4"
          colors={colors}
        />
      </View>
    </View>
  );
}

// Metric Card Component
function MetricCard({
  title,
  value,
  icon,
  color,
  colors,
}: {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  colors: any;
}) {
  return (
    <View
      className="p-4 rounded-lg"
      style={{ backgroundColor: colors.surface }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <Ionicons name={icon} size={24} color={color} />
          <ThemedText className="ml-3 font-medium flex-1">{title}</ThemedText>
        </View>
        <ThemedText className="text-xl font-bold" style={{ color }}>
          {value}
        </ThemedText>
      </View>
    </View>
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
