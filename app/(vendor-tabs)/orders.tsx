import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  ListSkeleton,
  VendorOrderCardSkeleton,
} from "@/components/ui/Skeleton/ListSkeletons";
import { Colors } from "@/constants/Colors";
import { getOrderStatusLabel } from "@/helpers/orderHelpers";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useUpdateOrderStatus, useVendorOrders } from "@/hooks/useOrders";
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderStatus, UserType } from "@/models/enums";
import { OrderWithDetails, OrderSearchFilters } from "@/models/ordersModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";
import { OrderCard } from "./dashboard";

type FilterTab = "all" | "pending" | "completed" | "cancelled";
type SortOption = "date" | "amount" | "status";

export default function VendorOrders() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date");
  const [showFilters, setShowFilters] = useState(false);

  const tintColor = useThemeColor({}, "tint");
  const textColor = useThemeColor({}, "text");

  // Always call hooks first, before any conditional returns
  const {
    data: orders = [],
    isLoading: ordersLoading,
    error: ordersError,
  } = useVendorOrders(user?.user_id || "");

  const updateOrderStatus = useUpdateOrderStatus();

  // Build search filters
  const searchFilters = useMemo((): OrderSearchFilters => {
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
          return getOrderStatusLabel(a.order_status).localeCompare(
            getOrderStatusLabel(b.order_status)
          );
        default:
          return 0;
      }
    });

    return filtered;
  }, [orders, searchQuery, activeTab, sortBy]);

  const handleOrderAction = (order: OrderWithDetails, action: OrderStatus) => {
    Alert.alert(
      `${getOrderStatusLabel(action)} Order`,
      `Are you sure you want to ${getOrderStatusLabel(action)} this order?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            updateOrderStatus
              .mutateAsync({
                orderId: order.id,
                data: { status: action },
              })
              .then(() => {
                Toast.show({
                  type: "success",
                  text1: "Order Updated",
                  text2: `Order status changed to ${getOrderStatusLabel(
                    action
                  )}`,
                });
              })
              .catch(() => {
                Toast.show({
                  type: "error",
                  text1: "Update Failed",
                  text2: "Failed to update order status",
                });
              });
          },
        },
      ]
    );
  };

  const navigateToOrderDetails = (orderId: string) => {
    router.push(`/order/${orderId}`);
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

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          {/* Header */}
          <View className="p-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row justify-between items-center mb-4">
              <ThemedText className="text-2xl font-bold">
                Order Management
              </ThemedText>
              <View className="flex-row gap-x-2">
                <TouchableOpacity
                  className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
                  onPress={() => router.push("/analytics/earnings")}
                >
                  <Ionicons
                    name="analytics-outline"
                    size={20}
                    color={tintColor}
                  />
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
              <View className="flex-1 p-4">
                <ListSkeleton
                  itemCount={5}
                  renderItem={() => <VendorOrderCardSkeleton />}
                />
              </View>
            ) : filteredOrders.length > 0 ? (
              <FlatList
                data={filteredOrders}
                renderItem={({ item }) => (
                  <OrderCard
                    order={item}
                    onStatusUpdate={handleOrderAction}
                    onViewDetails={navigateToOrderDetails}
                    colors={colors}
                  />
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, gap: 12 }}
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
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
