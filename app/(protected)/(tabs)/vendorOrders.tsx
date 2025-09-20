import OrderVendorItem from "@/components/order/OrderVendorItem";
import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { useOrderBySellerId, useOrdersByStoreId } from "@/hooks/useOrders";
import { Order, OrderStatus } from "@/models/orders";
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
  useColorScheme,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "@/constants/Colors";
import { useStoreById, useStoreByUserId } from "@/hooks/useStrore";
import { getStoreByUserId } from "@/clients/storeClient";

type FilterTab =
  | "all"
  | "initiated"
  | "accepted"
  | "shipped"
  | "delivered"
  | "rejected";

export default function VendorOrders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: store } = useStoreByUserId();

  const { data: orders = [], isLoading: ordersLoading } = useOrdersByStoreId(
    store?.id || ""
  );
  console.log(orders, "orders");

  // Filter orders based on search and active tab
  const filteredOrders = useMemo(() => {
    let filtered = orders;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (order) =>
          order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.custom_instructions
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status tab
    if (activeTab !== "all") {
      const statusMap: Record<FilterTab, OrderStatus> = {
        initiated: OrderStatus.Innitiated,
        accepted: OrderStatus.Accepted,
        shipped: OrderStatus.Shipped,
        delivered: OrderStatus.Delivered,
        rejected: OrderStatus.Rejected,
        all: OrderStatus.Innitiated, // This won't be used due to the condition above
      };
      filtered = filtered.filter(
        (order) => order.order_status === statusMap[activeTab]
      );
    }

    return filtered;
  }, [orders, searchQuery, activeTab]);

  // Get order counts for each status
  const orderCounts = useMemo(() => {
    return {
      all: orders.length,
      initiated: orders.filter((o) => o.order_status === OrderStatus.Innitiated)
        .length,
      accepted: orders.filter((o) => o.order_status === OrderStatus.Accepted)
        .length,
      shipped: orders.filter((o) => o.order_status === OrderStatus.Shipped)
        .length,
      delivered: orders.filter((o) => o.order_status === OrderStatus.Delivered)
        .length,
      rejected: orders.filter((o) => o.order_status === OrderStatus.Rejected)
        .length,
    };
  }, [orders]);

  const getTabDisplayName = (tab: FilterTab) => {
    const names = {
      all: `All (${orderCounts.all})`,
      initiated: `Initiated (${orderCounts.initiated})`,
      accepted: `Accepted (${orderCounts.accepted})`,
      shipped: `Shipped (${orderCounts.shipped})`,
      delivered: `Delivered (${orderCounts.delivered})`,
      rejected: `Rejected (${orderCounts.rejected})`,
    };
    return names[tab];
  };

  if (ordersLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView
          className="flex-1 justify-center items-center"
          style={{ backgroundColor: colors.background }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4" style={{ color: colors.tabIconDefault }}>
            Loading orders...
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView
        className="flex-1"
        style={{ backgroundColor: colors.background }}
      >
        {/* Header */}
        <ThemedView className="py-4 px-4">
          <ThemedText
            className="text-2xl font-bold text-center mb-2"
            style={{ color: colors.text }}
          >
            Order Management
          </ThemedText>
          <ThemedText
            className="text-center mb-4"
            style={{ color: colors.tabIconDefault }}
          >
            {filteredOrders.length}{" "}
            {filteredOrders.length === 1 ? "order" : "orders"}
            {activeTab !== "all" && ` • ${activeTab} status`}
          </ThemedText>
        </ThemedView>

        {/* Search Bar */}
        <ThemedView className="px-4 mb-4">
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              padding: 16,
              backgroundColor: colors.card,
              color: colors.text,
              fontSize: 16,
            }}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search orders, customers, products..."
            placeholderTextColor={colors.tabIconDefault}
          />
        </ThemedView>

        {/* Filter Tabs */}
        <ThemedView className="px-4 mb-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            <View className="flex-row" style={{ gap: 8 }}>
              {(
                [
                  "all",
                  "initiated",
                  "accepted",
                  "shipped",
                  "delivered",
                  "rejected",
                ] as FilterTab[]
              ).map((tab) => {
                const isSelected = activeTab === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setActiveTab(tab)}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 20,
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.card,
                      borderWidth: 1,
                      borderColor: isSelected ? colors.primary : colors.border,
                      minWidth: 80,
                      alignItems: "center",
                    }}
                  >
                    <ThemedText
                      style={{
                        color: isSelected ? "#ffffff" : colors.text,
                        fontSize: 14,
                        fontWeight: isSelected ? "bold" : "normal",
                      }}
                    >
                      {getTabDisplayName(tab)}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </ThemedView>

        {/* Orders List */}
        <View className="flex-1">
          {filteredOrders.length > 0 ? (
            <FlatList
              data={filteredOrders}
              renderItem={(item) => <OrderVendorItem order={item} />}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          ) : (
            <ThemedView className="flex-1 justify-center items-center px-4">
              <View
                style={{
                  backgroundColor: colors.card,
                  padding: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Ionicons
                  name="receipt-outline"
                  size={64}
                  color={colors.tabIconDefault}
                />
                <ThemedText
                  className="text-xl font-bold mt-4 mb-2"
                  style={{ color: colors.text }}
                >
                  {searchQuery.trim() ? "No orders found" : "No orders yet"}
                </ThemedText>
                <ThemedText
                  className="text-center"
                  style={{ color: colors.tabIconDefault }}
                >
                  {searchQuery.trim()
                    ? "Try adjusting your search or filters"
                    : "Orders will appear here once customers start placing them"}
                </ThemedText>
                {searchQuery.trim() && (
                  <TouchableOpacity
                    onPress={() => setSearchQuery("")}
                    style={{
                      backgroundColor: colors.primary,
                      paddingHorizontal: 24,
                      paddingVertical: 12,
                      borderRadius: 12,
                      marginTop: 16,
                    }}
                  >
                    <ThemedText className="text-white font-semibold">
                      Clear Search
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>
            </ThemedView>
          )}
        </View>

        {/* Order Detail Modal */}
        {/* <OrderDetailModal
          visible={showOrderDetail}
          order={selectedOrder}
          onClose={() => {
            setShowOrderDetail(false);
            setSelectedOrder(null);
          }}
          isVendor={true}
        /> */}
      </ThemedView>
    </SafeAreaView>
  );
}
