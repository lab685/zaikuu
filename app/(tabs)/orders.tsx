import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ListSkeleton, OrderCardSkeleton, ErrorState, EmptyState } from "@/components/ui/LoadingStates";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useBuyerOrders } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { usePerformanceTracking } from "@/utils/performanceMonitor";
import { showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}

interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  status:
    | "initiated"
    | "confirmed"
    | "preparing"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  vendor: string;
  vendor_image: string;
  orderTime: string;
  estimatedTime?: string;
  delivery_address: string;
  payment_method: string;
}

const mockOrders: Order[] = [
  {
    id: "ORD123456",
    items: [
      {
        id: "1",
        name: "Fresh Samosa",
        quantity: 2,
        price: 30,
        image:
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
      },
      {
        id: "2",
        name: "Masala Chai",
        quantity: 1,
        price: 10,
        image:
          "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
      },
    ],
    total: 40,
    status: "preparing",
    vendor: "Sharma Snacks",
    vendor_image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=200&fit=crop",
    orderTime: "2:30 PM",
    estimatedTime: "15 mins",
    delivery_address: "Boys Hostel Block A, Room 204",
    payment_method: "Cash on Delivery",
  },
  {
    id: "ORD123457",
    items: [
      {
        id: "3",
        name: "Veg Thali",
        quantity: 1,
        price: 80,
        image:
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop",
      },
    ],
    total: 80,
    status: "delivered",
    vendor: "Home Kitchen",
    vendor_image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
    orderTime: "1:15 PM",
    delivery_address: "Boys Hostel Block A, Room 204",
    payment_method: "UPI Payment",
  },
  {
    id: "ORD123458",
    items: [
      {
        id: "4",
        name: "Pani Puri",
        quantity: 1,
        price: 25,
        image:
          "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=300&h=200&fit=crop",
      },
      {
        id: "5",
        name: "Fresh Juice",
        quantity: 1,
        price: 30,
        image:
          "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=300&h=200&fit=crop",
      },
    ],
    total: 55,
    status: "out_for_delivery",
    vendor: "Street Delights",
    vendor_image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=200&fit=crop",
    orderTime: "12:45 PM",
    delivery_address: "Boys Hostel Block A, Room 204",
    payment_method: "Cash on Delivery",
  },
];

function OrdersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { user } = useAuth();
  const { measureOperation } = usePerformanceTracking("OrdersScreen");

  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  // Enhanced data fetching with error handling and offline support
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useBuyerOrders(user?.id || "", undefined);

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "initiated":
        return "#6B7280";
      case "confirmed":
        return "#3B82F6";
      case "preparing":
        return "#F59E0B";
      case "out_for_delivery":
        return "#8B5CF6";
      case "delivered":
        return "#10B981";
      case "cancelled":
        return "#EF4444";
      default:
        return colors.text;
    }
  };

  const getStatusText = (status: Order["status"]) => {
    switch (status) {
      case "initiated":
        return "Order Placed";
      case "confirmed":
        return "Confirmed";
      case "preparing":
        return "Being Prepared";
      case "out_for_delivery":
        return "Out for Delivery";
      case "delivered":
        return "Delivered";
      case "cancelled":
        return "Cancelled";
      default:
    }
  };

  // Memoized filtered orders for better performance
  const { activeOrders, historyOrders } = useMemo(() => {
    return measureOperation("filterOrders", () => {
      const active = orders.filter((order) =>
        ["initiated", "confirmed", "preparing", "out_for_delivery"].includes(
          order.status
        )
      );

      const history = orders.filter((order) =>
        ["delivered", "cancelled"].includes(order.status)
      );

      return { activeOrders: active, historyOrders: history };
    });
  }, [orders, measureOperation]);

  // Optimized callbacks with useCallback
  const handleRefresh = useCallback(async () => {
    await measureOperation("refreshOrders", async () => {
      await refetch();
    });
  }, [refetch, measureOperation]);

  const handleTrackOrder = useCallback(
    (orderId: string) => {
      measureOperation("navigateToTracking", () => {
        router.push(`/order-tracking/${orderId}`);
      });
    },
    [measureOperation]
  );

  const handleReorder = useCallback(
    (order: Order) => {
      measureOperation("reorderItems", () => {
        // Add items back to cart and navigate to cart
        showSuccessToast("Success", "Items added to cart!");
        router.push("/cart");
      });
    },
    [measureOperation]
  );

  // Optimized render function with React.memo equivalent optimization
  const renderOrderItem = useCallback(
    ({ item: order }: { item: Order }) => (
      <TouchableOpacity
        onPress={() => handleTrackOrder(order.id)}
        className="mb-4"
        activeOpacity={0.8}
      >
        <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
          {/* Order Header */}
          <View className="flex-row justify-between items-start mb-3">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                Order #{order.id}
              </ThemedText>
              <View className="flex-row items-center mb-1">
                <OptimizedImage
                  source={{ uri: order.vendor_image }}
                  style={{ width: 20, height: 20 }}
                  contentFit="cover"
                  optimization={{
                    width: 40,
                    height: 40,
                    quality: 0.7,
                    format: "jpeg",
                  }}
                />
                <ThemedText className="text-sm opacity-70 ml-2">
                  {order.vendor} • {order.orderTime}
                </ThemedText>
              </View>
            </View>

            <View
              className="px-3 py-1 rounded-full"
              style={{
                backgroundColor: getStatusColor(order.status) + "20",
              }}
            >
              <ThemedText
                className="text-xs font-medium"
                style={{ color: getStatusColor(order.status) }}
              >
                {getStatusText(order.status)}
              </ThemedText>
            </View>
          </View>

          {/* Order Items */}
          <View className="mb-3">
            {order.items.slice(0, 2).map((item, idx) => (
              <View key={item.id} className="flex-row items-center mb-1">
                <OptimizedImage
                  source={{ uri: item.image }}
                  style={{ width: 30, height: 30, borderRadius: 8 }}
                  contentFit="cover"
                  optimization={{
                    width: 60,
                    height: 60,
                    quality: 0.7,
                    format: "jpeg",
                  }}
                />
                <ThemedText className="text-sm opacity-80 flex-1 ml-3">
                  {item.name} x{item.quantity}
                </ThemedText>
                <ThemedText className="text-sm opacity-70">
                  ₹{item.price}
                </ThemedText>
              </View>
            ))}
            {order.items.length > 2 && (
              <ThemedText className="text-sm opacity-60 ml-9">
                +{order.items.length - 2} more items
              </ThemedText>
            )}
          </View>

          {/* Order Footer */}
          <View className="flex-row justify-between items-center">
            <ThemedText
              type="defaultSemiBold"
              style={{ color: colors.primary }}
            >
              ₹{order.total}
            </ThemedText>

            <View className="flex-row items-center space-x-2">
              {order.estimatedTime && activeTab === "active" && (
                <View className="flex-row items-center bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-lg">
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={colors.primary}
                  />
                  <ThemedText
                    className="text-xs ml-1 font-medium"
                    style={{ color: colors.primary }}
                  >
                    {order.estimatedTime}
                  </ThemedText>
                </View>
              )}

              {order.status === "delivered" && (
                <TouchableOpacity
                  onPress={() => handleReorder(order)}
                  className="border px-3 py-1 rounded-lg"
                  style={{ borderColor: colors.primary }}
                >
                  <ThemedText
                    className="font-medium text-xs"
                    style={{ color: colors.primary }}
                  >
                    Reorder
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Track Order Button for Active Orders */}
          {activeTab === "active" && (
            <TouchableOpacity
              onPress={() => handleTrackOrder(order.id)}
              className="py-3 rounded-xl mt-3"
              style={{ backgroundColor: colors.primary }}
            >
              <ThemedText className="text-white font-semibold text-center">
                Track Order
              </ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>
      </TouchableOpacity>
    ),
    [activeTab, colors, handleTrackOrder, handleReorder]
  );

  // Loading state
  if (isLoading) {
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

          <ListSkeleton
            itemCount={5}
            renderItem={() => <OrderCardSkeleton />}
          />
        </ThemedView>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <ErrorState
            title="Failed to load orders"
            message="Please check your connection and try again"
            onRetry={handleRefresh}
          />
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center px-4">
          <Ionicons name="receipt-outline" size={64} color={colors.text} />
          <ThemedText type="title" className="mt-4 mb-2 text-center">
            Sign in to view your orders
          </ThemedText>
          <ThemedText className="text-center opacity-70 mb-6">
            Please sign in to track your orders and view order history
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.push("/auth/login")}
            className="bg-primary-500 px-8 py-3 rounded-2xl"
          >
            <ThemedText className="text-white font-semibold">
              Sign In
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="px-4 pt-6 pb-4">
          <ThemedText type="title" className="mb-2">
            Your Orders
          </ThemedText>
          <ThemedText className="opacity-70">
            Track your food orders in real-time
          </ThemedText>
        </View>

        {/* Tab Selector */}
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

        {/* Orders List */}
        <FlatList
          data={activeTab === "active" ? activeOrders : historyOrders}
          renderItem={renderOrderItem}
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
          // Performance optimizations
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={5}
          getItemLayout={(data, index) => ({
            length: 200, // Approximate item height
            offset: 200 * index,
            index,
          })}
          ListEmptyComponent={
            <EmptyState
              title={
                activeTab === "active" ? "No Active Orders" : "No Order History"
              }
              message={
                activeTab === "active"
                  ? "You don't have any active orders right now"
                  : "You haven't placed any orders yet"
              }
              icon={activeTab === "active" ? "🛒" : "📋"}
              actionText={activeTab === "active" ? "Start Shopping" : undefined}
              onAction={
                activeTab === "active"
                  ? () => router.push("/(tabs)/")
                  : undefined
              }
            />
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}

// Export the component wrapped with authentication
// export default withAuth(OrdersScreen);
export default OrdersScreen;
