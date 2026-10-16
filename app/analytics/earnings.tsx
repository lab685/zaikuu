import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ChartSkeleton, StatCardsSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useEarningsBreakdown,
  useGenerateReport,
  usePerformanceMetrics,
  useProductAnalytics,
  useSalesAnalytics,
} from "@/hooks/useOrders";
import { TimePeriod } from "@/models/ordersModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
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

  // Fetch analytics per tab. Each hook resolves its own period-scoped date
  // range so the selected period drives all four consistently.
  const { data: earnings, isLoading: earningsLoading } = useEarningsBreakdown(
    user?.user_id || "",
    selectedPeriod
  );
  const { data: sales, isLoading: salesLoading } = useSalesAnalytics(
    user?.user_id || "",
    selectedPeriod
  );
  const { data: products, isLoading: productsLoading } = useProductAnalytics(
    user?.user_id || "",
    selectedPeriod
  );
  const { data: performance, isLoading: performanceLoading } =
    usePerformanceMetrics(user?.user_id || "", selectedPeriod);

  const isLoading =
    earningsLoading || salesLoading || productsLoading || performanceLoading;

  const generateReport = useGenerateReport();

  const handleExportReport = async () => {
    if (!user?.user_id) return;

    try {
      const report = await generateReport.mutateAsync({
        sellerId: user.user_id,
        reportType: activeTab,
        period: selectedPeriod,
      });

      Alert.alert(
        "Report Generated",
        `Your ${activeTab} report has been generated successfully. Report ID: ${report.generated_at}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to generate report. Please try again.");
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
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
            <View className="px-4 py-4">
              {activeTab === "earnings" ? (
                /* Mirrors EarningsTab: heading, three surface cards, stats row. */
                <View>
                  <Shimmer
                    width="50%"
                    height={20}
                    style={{ marginBottom: 16 }}
                  />
                  <View className="gap-y-4">
                    {[0, 1, 2].map((index) => (
                      <View
                        key={index}
                        className={`p-4 rounded-lg ${
                          index === 2 ? "border-2" : ""
                        }`}
                        style={{
                          backgroundColor: colors.surface,
                          borderColor: colors.tint,
                        }}
                      >
                        <View className="flex-row items-center justify-between mb-2">
                          <View className="flex-row items-center gap-2">
                            <Shimmer width={24} height={24} circle />
                            <Shimmer width={120} height={16} />
                          </View>
                          <Shimmer width={80} height={20} />
                        </View>
                        <Shimmer width="45%" height={12} />
                      </View>
                    ))}
                  </View>
                  <View className="mt-6">
                    <StatCardsSkeleton count={2} />
                  </View>
                </View>
              ) : (
                <ChartSkeleton />
              )}

              {/* Export Reports card — static UI that sits below every tab. */}
              <View className="mt-6">
                <Shimmer width="40%" height={20} style={{ marginBottom: 16 }} />
                <View
                  className="p-4 rounded-lg border"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3">
                      <Shimmer width={24} height={24} borderRadius={8} />
                      <View className="gap-1">
                        <Shimmer width="45%" height={16} />
                        <Shimmer width="70%" height={12} />
                      </View>
                    </View>
                    <Shimmer width={20} height={20} circle />
                  </View>
                </View>
              </View>
            </View>
          ) : (
            <>
              {/* Earnings Tab */}
              {activeTab === "earnings" && earnings && (
                <EarningsTab earnings={earnings} colors={colors} />
              )}

              {/* Sales Tab */}
              {activeTab === "sales" && sales && (
                <SalesTab sales={sales} colors={colors} />
              )}

              {/* Products Tab */}
              {activeTab === "products" && products && (
                <ProductsTab products={products} colors={colors} />
              )}

              {/* Performance Tab */}
              {activeTab === "performance" && performance && (
                <PerformanceTab performance={performance} colors={colors} />
              )}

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
  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Earnings Breakdown
      </ThemedText>

      <View className="gap-y-4">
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
              ₹{earnings.gross_revenue.toFixed(2)}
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
                Platform Fee ({(earnings.commission_rate * 100).toFixed(0)}%)
              </ThemedText>
            </View>
            <ThemedText className="text-xl font-bold text-red-600">
              -₹{earnings.platform_fee.toFixed(2)}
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
              <ThemedText className="ml-2 font-medium">Net Earnings</ThemedText>
            </View>
            <ThemedText
              className="text-2xl font-bold"
              style={{ color: colors.tint }}
            >
              ₹{earnings.net_earnings.toFixed(2)}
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
            value={earnings.total_orders}
            icon="receipt"
            color={colors.tint}
          />
          <StatsCard
            title="Avg Order Value"
            value={`₹${earnings.average_order_value.toFixed(2)}`}
            icon="trending-up"
            color="#10B981"
          />
        </View>
      </View>
    </View>
  );
}

// Static abbreviations rather than toLocaleDateString: Hermes on Android
// resolves date formatting inconsistently, and this app only needs English.
const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Renders a chart bar label as day-of-month, adding the month once the
// range is long enough that bare day numbers would repeat and confuse.
function formatChartDay(date: string, showMonth: boolean): string {
  const d = new Date(date);
  return showMonth
    ? `${d.getDate()} ${MONTH_ABBR[d.getMonth()]}`
    : String(d.getDate());
}

// Sales Tab Component
function SalesTab({ sales, colors }: { sales: any; colors: any }) {
  // Bare day numbers stop being unique once the window runs past a week, so
  // month/quarter/year labels need the month. Keyed off the period, NOT
  // daily_sales.length: that array only holds days that actually had orders
  // (groupSalesByDay never backfills), so a sparse quarter still has <= 7 bars
  // and would never show the month.
  // shortcut: if a "custom" range picker is ever offered on this screen,
  // derive this from the first/last bar dates instead of the period string.
  const showMonth = sales.period !== "today" && sales.period !== "week";
  // Guard against a zero/empty max so bar heights never become NaN.
  const maxRevenue = Math.max(
    ...sales.daily_sales.map((d: any) => d.revenue),
    1
  );

  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Sales Analytics
      </ThemedText>

      {/* Daily Sales Chart */}
      <View
        className="p-4 rounded-lg mb-4"
        style={{ backgroundColor: colors.surface }}
      >
        <ThemedText className="font-semibold mb-1">
          Daily Sales Trend
        </ThemedText>
        <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-3">
          Bar height = daily revenue · label below = date
        </ThemedText>
        {sales.daily_sales.length === 0 ? (
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
            No sales in this period
          </ThemedText>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row items-end gap-2 h-32">
              {sales.daily_sales.map((day: any) => (
                <View key={day.date} className="items-center">
                  <View
                    className="bg-blue-500 rounded-t"
                    style={{
                      height: Math.max((day.revenue / maxRevenue) * 100, 5),
                      width: 30,
                    }}
                  />
                  <Text
                    className="text-xs mt-1"
                    style={{ color: colors.textSecondary }}
                  >
                    {formatChartDay(day.date, showMonth)}
                  </Text>
                  <Text
                    className="text-xs font-bold"
                    style={{ color: colors.text }}
                  >
                    ₹{day.revenue.toFixed(0)}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {/* Peak Hours */}
      <View
        className="p-4 rounded-lg mb-4"
        style={{ backgroundColor: colors.surface }}
      >
        <ThemedText className="font-semibold mb-3">Peak Hours</ThemedText>
        <View className="gap-y-2">
          {sales.peak_hours
            .slice()
            .sort((a: any, b: any) => b.orders - a.orders)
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
                  <ThemedText className="mr-2">{hour.orders} orders</ThemedText>
                  <ThemedText className="font-bold">
                    ₹{hour.revenue.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            ))}
        </View>
      </View>

      {/* Peak Days */}
      <View
        className="p-4 rounded-lg"
        style={{ backgroundColor: colors.surface }}
      >
        <ThemedText className="font-semibold mb-3">
          Best Days of Week
        </ThemedText>
        <View className="gap-y-2">
          {sales.peak_days
            .slice()
            .sort((a: any, b: any) => b.revenue - a.revenue)
            .slice(0, 3)
            .map((day: any) => (
              <View
                key={day.day_of_week}
                className="flex-row justify-between items-center"
              >
                <ThemedText>{day.day_name}</ThemedText>
                <View className="flex-row items-center">
                  <ThemedText className="mr-2">{day.orders} orders</ThemedText>
                  <ThemedText className="font-bold">
                    ₹{day.revenue.toFixed(2)}
                  </ThemedText>
                </View>
              </View>
            ))}
        </View>
      </View>
    </View>
  );
}

// Products Tab Component
function ProductsTab({ products, colors }: { products: any; colors: any }) {
  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Product Analytics
      </ThemedText>

      {/* Best Selling Products */}
      <View
        className="p-4 rounded-lg mb-4"
        style={{ backgroundColor: colors.surface }}
      >
        <ThemedText className="font-semibold mb-3">
          Best Selling Products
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
                    ₹{product.total_revenue.toFixed(2)}
                  </ThemedText>
                  <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                    {product.units_sold} sold
                  </ThemedText>
                </View>
              </View>
            ))}
        </View>
      </View>

      {/* Category Performance */}
      <View
        className="p-4 rounded-lg mb-4"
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
              <View>
                <ThemedText className="font-medium">
                  {category.category}
                </ThemedText>
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                  {category.total_orders} orders
                </ThemedText>
              </View>
              <View className="items-end">
                <ThemedText className="font-bold">
                  ₹{category.total_revenue.toFixed(2)}
                </ThemedText>
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                  Avg: ₹{category.average_order_value.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Low Performing Products */}
      {products.low_performing.length > 0 && (
        <View
          className="p-4 rounded-lg"
          style={{ backgroundColor: colors.surface }}
        >
          <ThemedText className="font-semibold mb-3">
            Needs Attention
          </ThemedText>
          <View className="gap-y-2">
            {products.low_performing.slice(0, 3).map((product: any) => (
              <View
                key={product.product_id}
                className="flex-row justify-between items-center"
              >
                <View>
                  <ThemedText className="font-medium">
                    {product.product_name}
                  </ThemedText>
                  <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                    {product.category}
                  </ThemedText>
                </View>
                <ThemedText className="text-sm text-orange-600">
                  {product.days_since_last_order} days since last order
                </ThemedText>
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
  return (
    <View className="p-4">
      <ThemedText className="text-lg font-semibold mb-4">
        Performance Metrics
      </ThemedText>

      <View className="gap-y-4">
        <MetricCard
          title="Order Completion Rate"
          value={`${performance.completion_rate.toFixed(1)}%`}
          icon="checkmark-circle"
          color="#10B981"
          colors={colors}
        />

        <MetricCard
          title="Average Preparation Time"
          value={
            performance.average_preparation_time == null
              ? "—"
              : `${performance.average_preparation_time} min`
          }
          icon="time"
          color="#F59E0B"
          colors={colors}
        />

        <MetricCard
          title="Customer Satisfaction"
          value={
            performance.customer_satisfaction == null
              ? "—"
              : `${performance.customer_satisfaction.toFixed(1)}/5.0`
          }
          icon="star"
          color="#EAB308"
          colors={colors}
        />

        <MetricCard
          title="Repeat Customer Rate"
          value={`${performance.repeat_customer_rate.toFixed(1)}%`}
          icon="people"
          color="#8B5CF6"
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
