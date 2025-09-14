import { withAuth } from "@/components/hoc/withAuth";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { AnimatedIcons } from "@/components/ui/AnimatedIcon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import { SafeAreaView } from "react-native-safe-area-context";

interface Order {
  id: string;
  items: string[];
  total: number;
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled";
  vendor: string;
  orderTime: string;
  estimatedTime?: string;
}

const mockOrders: Order[] = [
  {
    id: "1",
    items: ["Samosa x2", "Masala Chai x1"],
    total: 40,
    status: "preparing",
    vendor: "Sharma Snacks",
    orderTime: "2:30 PM",
    estimatedTime: "15 mins",
  },
  {
    id: "2",
    items: ["Veg Thali x1"],
    total: 80,
    status: "delivered",
    vendor: "Home Kitchen",
    orderTime: "1:15 PM",
  },
  {
    id: "3",
    items: ["Pani Puri x1", "Fresh Juice x1"],
    total: 55,
    status: "ready",
    vendor: "Street Delights",
    orderTime: "12:45 PM",
  },
];

function OrdersScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "#FFC107";
      case "preparing":
        return "#FF6B35";
      case "ready":
        return "#4CAF50";
      case "delivered":
        return "#2196F3";
      case "cancelled":
        return "#F44336";
      default:
        return colors.icon;
    }
  };

  const getStatusText = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "Order Placed";
      case "preparing":
        return "Being Prepared";
      case "ready":
        return "Ready for Pickup";
      case "delivered":
        return "Delivered";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animatable.View animation="fadeInDown" className="px-4 pt-6 pb-4">
            <ThemedText type="title" className="mb-2">
              Your Orders
            </ThemedText>
            <ThemedText className="opacity-70">
              Track your food orders in real-time
            </ThemedText>
          </Animatable.View>

          {/* Active Orders */}
          <View className="px-4 mb-6">
            <ThemedText type="subtitle" className="mb-4">
              Active Orders
            </ThemedText>

            {mockOrders
              .filter((order) =>
                ["pending", "preparing", "ready"].includes(order.status)
              )
              .map((order, index) => (
                <Animatable.View
                  key={order.id}
                  animation="slideInUp"
                  delay={index * 100}
                  className="mb-4"
                >
                  <TouchableOpacity activeOpacity={0.8}>
                    <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                      <View className="flex-row justify-between items-start mb-3">
                        <View className="flex-1">
                          <ThemedText type="defaultSemiBold" className="mb-1">
                            Order #{order.id}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70">
                            {order.vendor} • {order.orderTime}
                          </ThemedText>
                        </View>

                        <View
                          className="px-3 py-1 rounded-full"
                          style={{
                            backgroundColor:
                              getStatusColor(order.status) + "20",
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

                      <View className="mb-3">
                        {order.items.map((item, idx) => (
                          <ThemedText key={idx} className="text-sm opacity-80">
                            • {item}
                          </ThemedText>
                        ))}
                      </View>

                      <View className="flex-row justify-between items-center">
                        <ThemedText
                          type="defaultSemiBold"
                          style={{ color: colors.primary }}
                        >
                          ₹{order.total}
                        </ThemedText>

                        {order.estimatedTime && (
                          <View className="flex-row items-center">
                            <AnimatedIcons.Pulse
                              name="house.fill"
                              size={16}
                              color={colors.primary}
                            />
                            <ThemedText
                              className="text-sm ml-1"
                              style={{ color: colors.primary }}
                            >
                              {order.estimatedTime}
                            </ThemedText>
                          </View>
                        )}
                      </View>

                      {order.status === "ready" && (
                        <TouchableOpacity
                          className="bg-primary-500 py-3 rounded-xl mt-3"
                          activeOpacity={0.8}
                        >
                          <ThemedText className="text-white font-semibold text-center">
                            Mark as Collected
                          </ThemedText>
                        </TouchableOpacity>
                      )}
                    </ThemedView>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
          </View>

          {/* Order History */}
          <View className="px-4">
            <ThemedText type="subtitle" className="mb-4">
              Order History
            </ThemedText>

            {mockOrders
              .filter((order) =>
                ["delivered", "cancelled"].includes(order.status)
              )
              .map((order, index) => (
                <Animatable.View
                  key={order.id}
                  animation="fadeInUp"
                  delay={index * 100 + 300}
                  className="mb-4"
                >
                  <TouchableOpacity activeOpacity={0.8}>
                    <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 opacity-80">
                      <View className="flex-row justify-between items-start mb-3">
                        <View className="flex-1">
                          <ThemedText type="defaultSemiBold" className="mb-1">
                            Order #{order.id}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70">
                            {order.vendor} • {order.orderTime}
                          </ThemedText>
                        </View>

                        <View
                          className="px-3 py-1 rounded-full"
                          style={{
                            backgroundColor:
                              getStatusColor(order.status) + "20",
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

                      <View className="mb-3">
                        {order.items.map((item, idx) => (
                          <ThemedText key={idx} className="text-sm opacity-60">
                            • {item}
                          </ThemedText>
                        ))}
                      </View>

                      <View className="flex-row justify-between items-center">
                        <ThemedText type="defaultSemiBold">
                          ₹{order.total}
                        </ThemedText>

                        {order.status === "delivered" && (
                          <TouchableOpacity
                            className="border border-primary-500 px-4 py-2 rounded-lg"
                            activeOpacity={0.8}
                          >
                            <ThemedText
                              className="font-medium text-sm"
                              style={{ color: colors.primary }}
                            >
                              Reorder
                            </ThemedText>
                          </TouchableOpacity>
                        )}
                      </View>
                    </ThemedView>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
          </View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

// Export the component wrapped with authentication
// export default withAuth(OrdersScreen);
export default OrdersScreen;
