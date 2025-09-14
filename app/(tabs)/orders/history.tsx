import EmptyOrders from "@/components/orderDetails/EmptyOrders";
import OrdersSummary from "@/components/orderDetails/OrdersSummary";
import ActiveFilters from "@/components/OrderHistory/ActiveFilters";
import FilterModal from "@/components/OrderHistory/FilterModal";
import Header from "@/components/OrderHistory/Header";
import OrderCard from "@/components/OrderHistory/OrderCard";
// import OrderDetailModal from "@/components/OrderHistory/OrderDetailModal";
import SearchBar from "@/components/OrderHistory/SearchBar";
import { ThemedView } from "@/components/ThemedView";
import { DateFilter } from "@/Helpers/mapping";
import {
  getStatusOptions,
  useThemeColors,
} from "@/Helpers/orderHistoryHelpers";
import { OrderStatus } from "@/models";
import { Order } from "@/models/order";
import mockOrders from "@/utils/dummyOrder";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import { FlatList, RefreshControl, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OrderHistoryScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [dateFilter, setDateFilter] = useState<"all" | DateFilter>("all");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { primary, accent } = useThemeColors();

  const statusOptions = getStatusOptions();
  const filteredOrders = useMemo(() => {
    return mockOrders.filter((order) => {
      const matchesSearch =
        order.store?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || order.order_status === statusFilter;

      let matchesDate = true;
      if (dateFilter !== "all") {
        const orderDate = new Date(order.created_at);
        const now = new Date();

        switch (dateFilter) {
          case DateFilter.Today:
            matchesDate =
              orderDate.getDate() === now.getDate() &&
              orderDate.getMonth() === now.getMonth() &&
              orderDate.getFullYear() === now.getFullYear();
            break;

          case DateFilter.Week: {
            // Get the start of the current week (Sunday)
            const startOfWeek = new Date(now);
            startOfWeek.setDate(now.getDate() - now.getDay());
            startOfWeek.setHours(0, 0, 0, 0);

            // End of week (Saturday)
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);

            matchesDate = orderDate >= startOfWeek && orderDate <= endOfWeek;
            break;
          }

          case DateFilter.Month:
            matchesDate =
              orderDate.getMonth() === now.getMonth() &&
              orderDate.getFullYear() === now.getFullYear();
            break;
        }
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [searchQuery, statusFilter, dateFilter]);
  console.log("filtered order-->", filteredOrders);
  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView style={{ flex: 1 }}>
        <Header filteredOrders={filteredOrders} />
        <ThemedView
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 16,
            marginTop: 12,
          }}
        >
          {/* Search Bar takes flex 1 */}
          <SearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            style={{ flex: 1, marginRight: 8 }}
          />

          {/* Filters Button */}
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            activeOpacity={0.85}
            className="flex-row items-center justify-center rounded-2xl px-4 py-3"
            style={{
              backgroundColor: primary,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}
          >
            <Ionicons name="options-outline" size={20} color="#fff" />
            <Text className="ml-2 font-semibold text-base text-white">
              Filters
            </Text>

            {(statusFilter !== "all" || dateFilter !== "all") && (
              <ThemedView
                className="w-2 h-2 rounded-full ml-2"
                style={{ backgroundColor: accent }}
              />
            )}
          </TouchableOpacity>
        </ThemedView>

        <ActiveFilters
          statusFilter={statusFilter}
          dateFilter={dateFilter}
          setStatusFilter={setStatusFilter}
          setDateFilter={setDateFilter}
        />

        {/* Orders List */}
        <FlatList
          data={filteredOrders}
          renderItem={({ item, index }) => (
            <OrderCard
              order={item}
              index={index}
              setSelectedOrder={setSelectedOrder}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={() => (
            <EmptyOrders
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              dateFilter={dateFilter}
              onStartShopping={() => console.log("Navigate to browse stores")}
            />
          )}
          ListHeaderComponent={() =>
            filteredOrders.length === 0 ? null : (
              <OrdersSummary
                filteredCount={filteredOrders.length}
                totalCount={mockOrders.length}
              />
            )
          }
        />

        <FilterModal
          visible={showFilters}
          onClose={() => setShowFilters(false)}
          statusOptions={statusOptions}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
        />
        {/* <FloatingActionButton /> */}
      </ThemedView>
    </SafeAreaView>
  );
};

export default OrderHistoryScreen;
