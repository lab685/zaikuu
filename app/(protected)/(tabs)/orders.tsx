import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { useOrderByBuyerId } from "@/hooks/useOrders";
import { Order, OrderStatus } from "@/models/orders";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  TouchableOpacity,
  useColorScheme,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export const getStatusColor = useCallback((status: OrderStatus) => {
  switch (status) {
    case OrderStatus.Innitiated:
      return "#6B7280";
    case OrderStatus.Accepted:
      return "#3B82F6";
    case OrderStatus.Shipped:
      return "#F59E0B";
    case OrderStatus.Delivered:
      return "#8B5CF6";
    case OrderStatus.Rejected:
      return "#EF4444";
    default:
      return "#EF4444";
  }
}, []);

export const getStatusText = useCallback((status: OrderStatus) => {
  switch (status) {
    case OrderStatus.Innitiated:
      return "Order Placed";
    case OrderStatus.Accepted:
      return "Confirmed";
    case OrderStatus.Shipped:
      return "Shipped";
    case OrderStatus.Delivered:
      return "Delivered";
    case OrderStatus.Rejected:
      return "Cancelled";
    default:
      return status;
  }
}, []);

function OrdersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  const {
    data: orders = [],
    isLoading,
    refetch,
    isRefetching,
  } = useOrderByBuyerId();

  const { activeOrders, historyOrders } = useMemo(() => {
    const active = orders.filter((order: Order) =>
      [
        OrderStatus.Innitiated,
        OrderStatus.Accepted,
        OrderStatus.Shipped,
      ].includes(order.order_status)
    );

    const history = orders.filter((order: Order) =>
      [OrderStatus.Delivered, OrderStatus.Rejected].includes(order.order_status)
    );

    return { activeOrders: active, historyOrders: history };
  }, [orders]);

  const handleRefresh = async () => {
    await refetch();
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4">Loading orders...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <View className="px-4 pt-6 pb-4">
          <ThemedText type="title" className="mb-2">
            Your Orders
          </ThemedText>
          <ThemedText className="opacity-70">
            Track your food orders in real-time
          </ThemedText>
        </View>

        <View className="px-4 mb-4">
          <View className="flex-row bg-gray-100 dark:bg-gray-800 rounded-2xl p-1">
            <TouchableOpacity
              onPress={() => setActiveTab("active")}
              className={`flex-1 py-3 rounded-xl ${
                activeTab === "active" ? "bg-primary-500" : "bg-transparent"
              }`}
            >
              <ThemedText
                className={`text-center font-medium ${
                  activeTab === "active" ? "text-white" : "opacity-70"
                }`}
              >
                Active Orders ({activeOrders.length})
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveTab("history")}
              className={`flex-1 py-3 rounded-xl ${
                activeTab === "history" ? "bg-primary-500" : "bg-transparent"
              }`}
            >
              <ThemedText
                className={`text-center font-medium ${
                  activeTab === "history" ? "text-white" : "opacity-70"
                }`}
              >
                History ({historyOrders.length})
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* <FlatList
          data={activeTab === "active" ? activeOrders : historyOrders}
          renderItem={({ item }) => (
            <OrderItemComp order={item} activeTab={activeTab} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={5}
        /> */}
      </ThemedView>
    </SafeAreaView>
  );
}

export default OrdersScreen;
