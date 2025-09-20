import { Colors } from "@/constants/Colors";
import { Order, OrderStatus } from "@/models/orders";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, useColorScheme, View } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { ThemedView } from "../theme/ThemedView";
import OrderHeader from "./OrderHeader";
import OrderItem from "./OrderItem";

const OrderItemComp = ({
  order,
  activeTab,
}: {
  order: Order;
  activeTab: string;
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

    const handleTrackOrder = () => {
      router.push(`/(student)/order-tracking/${order.id}`);
    };

  return (
    <TouchableOpacity className="mb-4" activeOpacity={0.8}>
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
        <OrderHeader storeId={order.store_id} order={order} />

        <View className="mb-3">
          {order.product_ids.map((productId, index) => (
            <OrderItem key={`${order.id}-${productId}-${index}`} productId={productId} />
          ))}
        </View>

        {/* Order Footer */}
        <View className="flex-row justify-between items-center">
          <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
            ${order.total_price.toFixed(2)}
          </ThemedText>

          <View className="flex-row items-center gap-x-2">
            {order.delivery_time && activeTab === "active" && (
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
                  {new Date(order.delivery_time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </ThemedText>
              </View>
            )}

            {order.order_status === OrderStatus.Delivered && (
              <TouchableOpacity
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
            className="py-3 rounded-xl mt-3"
            onPress={handleTrackOrder}
            style={{ backgroundColor: colors.primary }}
          >
            <ThemedText className="text-white font-semibold text-center">
              Track Order
            </ThemedText>
          </TouchableOpacity>
        )}
      </ThemedView>
    </TouchableOpacity>
  );
};

export default OrderItemComp;
