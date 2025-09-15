import type {
  OrderSearchFilters,
  OrderStatus,
  OrderWithDetails,
  TimePeriod,
} from "@/api/orders/interfaces";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGenerateReport,
  useOrderExport,
  useVendorAnalytics,
  useVendorOrders,
} from "@/hooks/useOrders";
import { useThemeColor } from "@/hooks/useThemeColor";
import { UserType } from "@/models/common";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  Share,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FilterTab = "all" | "pending" | "completed" | "cancelled";
type SortOption = "date" | "amount" | "status";
type ViewMode = "list" | "analytics";

export default function VendorOrders() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("month");
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState<{
    from?: string;
    to?: string;
  }>({});
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(
    null
  );
  const [showOrderDetail, setShowOrderDetail] = useState(false);

  const tintColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");

  // Always call hooks first, before any conditional returns
  const {
    data: orders = [],
    isLoading: ordersLoading,
    error: ordersError,
  } = useVendorOrders(user?.id || "");

  const { data: analytics, isLoading: analyticsLoading } = useVendorAnalytics(
    user?.id || "",
    selectedPeriod,
    dateRange.from,
    dateRange.to
  );

  const generateReport = useGenerateReport();
  const exportOrders = useOrderExport();

  // Build search filters
  const searchFilters = useMemo((): OrderSearchFilters => {
    if (!user?.id) return {};

    const filters: OrderSearchFilters = {
      seller_id: user.id,
      sort_by:
        sortBy === "date"
          ? "created_at"
          : sortBy === "amount"
            ? "total_amount"
            : "status",
      sort_order: "desc",
    };

    // Apply status filter
    if (activeTab !== "all") {
      switch (activeTab) {
        case "pending":
          filters.status = "initiated";
          break;
        case "completed":
          filters.status = "delivered";
          break;
        case "cancelled":
          filters.status = "cancelled";
          break;
      }
    }

    // Apply date range
    if (dateRange.from) filters.date_from = dateRange.from;
    if (dateRange.to) filters.date_to = dateRange.to;

    return filters;
  }, [user?.id, activeTab, sortBy, dateRange]);

  // Redirect if not vendor - after hooks
  if (user?.user_type !== UserType.VENDOR) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <ThemedText className="text-lg text-center">
          Access denied. This section is for vendors only.
        </ThemedText>
      </ThemedView>
    );
  }

  // Filter orders based on search and filters
  const filteredOrders = useMemo(() => {
    let filtered = orders;

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.id.toLowerCase().includes(query) ||
          order.buyer?.first_name?.toLowerCase().includes(query) ||
          order.buyer?.last_name?.toLowerCase().includes(query) ||
          order.buyer?.email?.toLowerCase().includes(query) ||
          order.items?.some((item) =>
            item.product?.name?.toLowerCase().includes(query)
          )
      );
    }

    // Apply tab filter
    if (activeTab !== "all") {
      switch (activeTab) {
        case "pending":
          filtered = filtered.filter((order) =>
            [
              "initiated",
              "confirmed",
              "preparing",
              "out_for_delivery",
            ].includes(order.order_status)
          );
          break;
        case "completed":
          filtered = filtered.filter(
            (order) => order.order_status === "delivered"
          );
          break;
        case "cancelled":
          filtered = filtered.filter((order) =>
            ["cancelled", "rejected"].includes(order.order_status)
          );
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        case "amount":
          return b.total_amount - a.total_amount;
        case "status":
          return a.order_status.localeCompare(b.order_status);
        default:
          return 0;
      }
    });

    return filtered;
  }, [orders, searchQuery, activeTab, sortBy]);

  const handleExportReport = async (
    reportType: "earnings" | "sales" | "products" | "performance"
  ) => {
    try {
      const report = await generateReport.mutateAsync({
        sellerId: user.id,
        reportType,
        period: selectedPeriod,
        customDateFrom: dateRange.from,
        customDateTo: dateRange.to,
      });

      // Create shareable content
      const reportContent = `
ZaiKuu ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report
Period: ${selectedPeriod}
Generated: ${new Date(report.generated_at).toLocaleDateString()}

Summary:
- Total Revenue: $${report.summary.total_revenue.toFixed(2)}
- Total Orders: ${report.summary.total_orders}
- Average Order Value: $${report.summary.average_order_value.toFixed(2)}
- Top Product: ${report.summary.top_product}
- Best Day: ${report.summary.best_day}

Full report data available in app.
      `.trim();

      await Share.share({
        message: reportContent,
        title: `ZaiKuu ${reportType} Report`,
      });
    } catch (err) {
      Alert.alert(
        "Export Error",
        "Failed to generate report. Please try again."
      );
    }
  };

  const handleExportOrders = async (format: "csv" | "json" = "csv") => {
    try {
      const exportData = await exportOrders.mutateAsync({
        orders: filteredOrders,
        format,
      });

      await Share.share({
        message: exportData.content,
        title: `Order Export - ${exportData.filename}`,
      });
    } catch (err) {
      Alert.alert("Export Error", "Failed to export orders. Please try again.");
    }
  };

  const handleOrderPress = (order: OrderWithDetails) => {
    setSelectedOrder(order);
    setShowOrderDetail(true);
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "delivered":
        return "#10B981"; // green
      case "cancelled":
      case "rejected":
        return "#EF4444"; // red
      case "preparing":
      case "out_for_delivery":
        return "#F59E0B"; // amber
      default:
        return "#6B7280"; // gray
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case "initiated":
        return "New Order";
      case "confirmed":
        return "Confirmed";
      case "preparing":
        return "Preparing";
      case "out_for_delivery":
        return "Out for Delivery";
      case "delivered":
        return "Delivered";
      case "cancelled":
        return "Cancelled";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  const renderOrderItem = ({ item: order }: { item: OrderWithDetails }) => (
    <TouchableOpacity
      className="bg-white dark:bg-gray-800 p-4 mb-3 rounded-lg border border-gray-200 dark:border-gray-700"
      onPress={() => handleOrderPress(order)}
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <ThemedText className="font-semibold text-base">
            Order #{order.id.slice(-8)}
          </ThemedText>
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
            {order.buyer?.first_name} {order.buyer?.last_name}
          </ThemedText>
        </View>
        <View className="items-end">
          <ThemedText className="font-bold text-lg">
            ${order.total_amount.toFixed(2)}
          </ThemedText>
          <View
            className="px-2 py-1 rounded-full"
            style={{
              backgroundColor: getStatusColor(order.order_status) + "20",
            }}
          >
            <ThemedText
              className="text-xs font-medium"
              style={{ color: getStatusColor(order.order_status) }}
            >
              {getStatusText(order.order_status)}
            </ThemedText>
          </View>
        </View>
      </View>

      <View className="flex-row justify-between items-center">
        <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
          {new Date(order.created_at).toLocaleDateString()} at{" "}
          {new Date(order.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </ThemedText>
        <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
          {order.items?.length || 0} items
        </ThemedText>
      </View>

      {order.items && order.items.length > 0 && (
        <View className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
          <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
            {order.items
              .slice(0, 2)
              .map((item) => `${item.quantity}x ${item.product?.name}`)
              .join(", ")}
            {order.items.length > 2 && ` +${order.items.length - 2} more`}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderAnalyticsView = () => (
    <ScrollView className="flex-1">
      {/* Period Selector */}
      <View className="mb-6">
        <ThemedText className="text-lg font-semibold mb-3">
          Analytics Period
        </ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row space-x-2">
            {(
              ["today", "week", "month", "quarter", "year"] as TimePeriod[]
            ).map((period) => (
              <TouchableOpacity
                key={period}
                className={`px-4 py-2 rounded-full ${
                  selectedPeriod === period
                    ? "bg-blue-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
                onPress={() => setSelectedPeriod(period)}
              >
                <ThemedText
                  className={`capitalize ${
                    selectedPeriod === period
                      ? "text-white font-medium"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {period}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {analyticsLoading ? (
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Loading analytics...</ThemedText>
        </ThemedView>
      ) : analytics ? (
        <>
          {/* Earnings Overview */}
          <View className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4">
            <ThemedText className="text-lg font-semibold mb-3">
              Earnings Overview
            </ThemedText>
            <View className="space-y-2">
              <View className="flex-row justify-between">
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Gross Revenue
                </ThemedText>
                <ThemedText className="font-semibold">
                  ${analytics.earnings.gross_revenue.toFixed(2)}
                </ThemedText>
              </View>
              <View className="flex-row justify-between">
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Platform Fee
                </ThemedText>
                <ThemedText className="text-red-500">
                  -${analytics.earnings.platform_fee.toFixed(2)}
                </ThemedText>
              </View>
              <View className="flex-row justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
                <ThemedText className="font-semibold">Net Earnings</ThemedText>
                <ThemedText className="font-bold text-green-500">
                  ${analytics.earnings.net_earnings.toFixed(2)}
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Order Statistics */}
          <View className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4">
            <ThemedText className="text-lg font-semibold mb-3">
              Order Statistics
            </ThemedText>
            <View className="flex-row justify-between mb-2">
              <ThemedText className="text-gray-600 dark:text-gray-400">
                Total Orders
              </ThemedText>
              <ThemedText className="font-semibold">
                {analytics.earnings.total_orders}
              </ThemedText>
            </View>
            <View className="flex-row justify-between">
              <ThemedText className="text-gray-600 dark:text-gray-400">
                Average Order Value
              </ThemedText>
              <ThemedText className="font-semibold">
                ${analytics.earnings.average_order_value.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          {/* Best Selling Products */}
          {analytics.products.best_selling.length > 0 && (
            <View className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4">
              <ThemedText className="text-lg font-semibold mb-3">
                Best Selling Products
              </ThemedText>
              {analytics.products.best_selling
                .slice(0, 5)
                .map((product, index) => (
                  <View
                    key={product.product_id}
                    className="flex-row justify-between items-center py-2"
                  >
                    <View className="flex-1">
                      <ThemedText className="font-medium">
                        {product.product_name}
                      </ThemedText>
                      <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                        {product.units_sold} units sold
                      </ThemedText>
                    </View>
                    <ThemedText className="font-semibold">
                      ${product.total_revenue.toFixed(2)}
                    </ThemedText>
                  </View>
                ))}
            </View>
          )}

          {/* Performance Metrics */}
          <View className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4">
            <ThemedText className="text-lg font-semibold mb-3">
              Performance Metrics
            </ThemedText>
            <View className="space-y-2">
              <View className="flex-row justify-between">
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Completion Rate
                </ThemedText>
                <ThemedText className="font-semibold">
                  {analytics.performance.completion_rate.toFixed(1)}%
                </ThemedText>
              </View>
              <View className="flex-row justify-between">
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Avg Prep Time
                </ThemedText>
                <ThemedText className="font-semibold">
                  {analytics.performance.average_preparation_time} min
                </ThemedText>
              </View>
              <View className="flex-row justify-between">
                <ThemedText className="text-gray-600 dark:text-gray-400">
                  Customer Satisfaction
                </ThemedText>
                <ThemedText className="font-semibold">
                  {analytics.performance.customer_satisfaction.toFixed(1)}/5.0
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Export Reports */}
          <View className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-4">
            <ThemedText className="text-lg font-semibold mb-3">
              Export Reports
            </ThemedText>
            <View className="space-y-2">
              {(["earnings", "sales", "products", "performance"] as const).map(
                (reportType) => (
                  <TouchableOpacity
                    key={reportType}
                    className="flex-row justify-between items-center py-3 px-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                    onPress={() => handleExportReport(reportType)}
                    disabled={generateReport.isPending}
                  >
                    <ThemedText className="font-medium capitalize">
                      {reportType} Report
                    </ThemedText>
                    <Ionicons
                      name="download-outline"
                      size={20}
                      color={tintColor}
                    />
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>
        </>
      ) : (
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>No analytics data available</ThemedText>
        </ThemedView>
      )}
    </ScrollView>
  );

  if (ordersError) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <ThemedText className="text-lg text-center text-red-500">
          Error loading orders. Please try again.
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row justify-between items-center mb-4">
            <ThemedText className="text-2xl font-bold">
              Order Management
            </ThemedText>
            <View className="flex-row space-x-2">
              {viewMode === "list" && filteredOrders.length > 0 && (
                <TouchableOpacity
                  className="p-2 bg-green-500 rounded-lg"
                  onPress={() => handleExportOrders("csv")}
                  disabled={exportOrders.isPending}
                >
                  <Ionicons name="download-outline" size={20} color="white" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                className={`p-2 rounded-lg ${
                  viewMode === "list"
                    ? "bg-blue-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
                onPress={() => setViewMode("list")}
              >
                <Ionicons
                  name="list-outline"
                  size={20}
                  color={viewMode === "list" ? "white" : tintColor}
                />
              </TouchableOpacity>
              <TouchableOpacity
                className={`p-2 rounded-lg ${
                  viewMode === "analytics"
                    ? "bg-blue-500"
                    : "bg-gray-200 dark:bg-gray-700"
                }`}
                onPress={() => setViewMode("analytics")}
              >
                <Ionicons
                  name="analytics-outline"
                  size={20}
                  color={viewMode === "analytics" ? "white" : tintColor}
                />
              </TouchableOpacity>
            </View>
          </View>

          {viewMode === "list" && (
            <>
              {/* Search Bar */}
              <View className="flex-row items-center mb-4">
                <View className="flex-1 flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2">
                  <Ionicons name="search-outline" size={20} color={textColor} />
                  <TextInput
                    className="flex-1 ml-2 text-base"
                    style={{ color: textColor }}
                    placeholder="Search orders, customers, products..."
                    placeholderTextColor={textColor + "80"}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                </View>
                <TouchableOpacity
                  className="ml-2 p-2 bg-gray-200 dark:bg-gray-700 rounded-lg"
                  onPress={() => setShowFilters(!showFilters)}
                >
                  <Ionicons name="filter-outline" size={20} color={tintColor} />
                </TouchableOpacity>
              </View>

              {/* Filter Tabs */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row space-x-2">
                  {(
                    ["all", "pending", "completed", "cancelled"] as FilterTab[]
                  ).map((tab) => (
                    <TouchableOpacity
                      key={tab}
                      className={`px-4 py-2 rounded-full ${
                        activeTab === tab
                          ? "bg-blue-500"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                      onPress={() => setActiveTab(tab)}
                    >
                      <ThemedText
                        className={`capitalize ${
                          activeTab === tab
                            ? "text-white font-medium"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {tab}
                      </ThemedText>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              {/* Sort Options */}
              {showFilters && (
                <View className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <ThemedText className="font-medium mb-2">Sort by:</ThemedText>
                  <View className="flex-row space-x-2">
                    {(["date", "amount", "status"] as SortOption[]).map(
                      (option) => (
                        <TouchableOpacity
                          key={option}
                          className={`px-3 py-1 rounded-full ${
                            sortBy === option
                              ? "bg-blue-500"
                              : "bg-gray-200 dark:bg-gray-700"
                          }`}
                          onPress={() => setSortBy(option)}
                        >
                          <ThemedText
                            className={`capitalize text-sm ${
                              sortBy === option
                                ? "text-white"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {option}
                          </ThemedText>
                        </TouchableOpacity>
                      )
                    )}
                  </View>
                </View>
              )}
            </>
          )}
        </View>

        {/* Content */}
        {viewMode === "analytics" ? (
          <View className="flex-1 p-4">{renderAnalyticsView()}</View>
        ) : (
          <View className="flex-1">
            {ordersLoading ? (
              <ThemedView className="flex-1 justify-center items-center">
                <ThemedText>Loading orders...</ThemedText>
              </ThemedView>
            ) : filteredOrders.length > 0 ? (
              <FlatList
                data={filteredOrders}
                renderItem={renderOrderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16 }}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <ThemedView className="flex-1 justify-center items-center p-4">
                <Ionicons
                  name="receipt-outline"
                  size={64}
                  color={textColor + "40"}
                />
                <ThemedText className="text-lg font-medium mt-4 mb-2">
                  No orders found
                </ThemedText>
                <ThemedText className="text-center text-gray-600 dark:text-gray-400">
                  {searchQuery.trim()
                    ? "Try adjusting your search or filters"
                    : "Orders will appear here once customers start placing them"}
                </ThemedText>
              </ThemedView>
            )}
          </View>
        )}

        {/* Order Detail Modal */}
        <OrderDetailModal
          visible={showOrderDetail}
          order={selectedOrder}
          onClose={() => {
            setShowOrderDetail(false);
            setSelectedOrder(null);
          }}
          isVendor={true}
        />
      </ThemedView>
    </SafeAreaView>
  );
}
