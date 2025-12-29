import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useCurrentUser } from "@/hooks";
import { useOrderExport, useVendorOrders } from "@/hooks/useOrders";
import { useThemeColor } from "@/hooks/useThemeColor";
import type {
  OrderItemWithProduct,
  OrderSearchFilters,
  OrderWithDetails,
} from "@/models";
import { OrderStatus, UserType } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FilterTab = "all" | "pending" | "completed" | "cancelled";
type SortOption = "date" | "amount" | "status";

export default function VendorOrders() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [showFilters, setShowFilters] = useState(false);

  const tintColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");
  const router = useRouter();

  // Always call hooks first, before any conditional returns
  const { data: orders = [], isLoading: ordersLoading } = useVendorOrders(
    user?.user_id || ""
  );

  const exportOrders = useOrderExport();

  // Build search filters (for reference, not currently used)
  useMemo((): OrderSearchFilters => {
    if (!user?.user_id) return {};

    const filters: OrderSearchFilters = {
      seller_id: user.user_id,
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
          filters.status = OrderStatus.INITIATED;
          break;
        case "completed":
          filters.status = OrderStatus.DELIVERED;
          break;
        case "cancelled":
          filters.status = OrderStatus.CANCELLED;
          break;
      }
    }

    return filters;
  }, [user?.user_id, activeTab, sortBy]);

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
              OrderStatus.INITIATED,
              OrderStatus.CONFIRMED,
              OrderStatus.PREPARING,
              OrderStatus.OUT_FOR_DELIVERY,
            ].includes(order.order_status)
          );
          break;
        case "completed":
          filtered = filtered.filter(
            (order) => order.order_status === OrderStatus.DELIVERED
          );
          break;
        case "cancelled":
          filtered = filtered.filter((order) =>
            [OrderStatus.CANCELLED, OrderStatus.REJECTED].includes(
              order.order_status
            )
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
          return String(a.order_status).localeCompare(String(b.order_status));
        default:
          return 0;
      }
    });

    return filtered;
  }, [orders, searchQuery, activeTab, sortBy]);

  const handleExportOrders = async () => {
    try {
      const exportData = await exportOrders.mutateAsync({
        orders: filteredOrders,
        format: "csv",
      });

      // Simple download/share logic - implementation depends on platform
      console.log("Export data:", exportData);
    } catch (error) {
      console.error("Export error:", error);
    }
  };

  const handleOrderPress = (order: OrderWithDetails) => {
    router.push(`/vendor/order-detail?orderId=${order.id}`);
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED:
        return "#10B981"; // green
      case OrderStatus.CANCELLED:
      case OrderStatus.REJECTED:
        return "#EF4444"; // red
      case OrderStatus.PREPARING:
      case OrderStatus.OUT_FOR_DELIVERY:
        return "#F59E0B"; // amber
      default:
        return "#6B7280"; // gray
    }
  };

  const getStatusText = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.INITIATED:
        return "New Order";
      case OrderStatus.CONFIRMED:
        return "Confirmed";
      case OrderStatus.PREPARING:
        return "Preparing";
      case OrderStatus.OUT_FOR_DELIVERY:
        return "Out for Delivery";
      case OrderStatus.DELIVERED:
        return "Delivered";
      case OrderStatus.CANCELLED:
        return "Cancelled";
      case OrderStatus.REJECTED:
        return "Rejected";
      default:
        return String(status);
    }
  };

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
            ₹{order.total_amount.toFixed(2)}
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
              .map(
                (item: OrderItemWithProduct) =>
                  `${item.quantity}x ${item.product?.name}`
              )
              .join(", ")}
            {order.items.length > 2 && ` +${order.items.length - 2} more`}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row justify-between items-center mb-4">
            <ThemedText className="text-2xl font-bold">
              Order Management
            </ThemedText>
            <View className="flex-row gap-x-2">
              {filteredOrders.length > 0 && (
                <TouchableOpacity
                  className="p-2 bg-green-500 rounded-lg"
                  onPress={handleExportOrders}
                  disabled={exportOrders.isPending}
                >
                  <Ionicons name="download-outline" size={20} color="white" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                className="p-2 bg-orange-500 rounded-lg"
                onPress={() => router.push("/analytics/earnings")}
              >
                <Ionicons name="analytics-outline" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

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
            <View className="flex-row gap-x-2">
              {(
                ["all", "pending", "completed", "cancelled"] as FilterTab[]
              ).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  className={`px-4 py-2 rounded-full ${
                    activeTab === tab
                      ? "bg-orange-500"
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
              <View className="flex-row gap-x-2">
                {(["date", "amount", "status"] as SortOption[]).map(
                  (option) => (
                    <TouchableOpacity
                      key={option}
                      className={`px-3 py-1 rounded-full ${
                        sortBy === option
                          ? "bg-orange-500"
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
        </View>

        {/* Content */}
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
      </ThemedView>
    </SafeAreaView>
  );
}
