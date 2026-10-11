import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  formatTime,
  getOrderStatusLabel,
  getShortOrderId,
  getStatusColor,
} from "@/helpers/orderHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OrderStatus } from "@/models/enums";
import { OrderWithDetails } from "@/models/ordersModels";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface OrderCardProps {
  order: OrderWithDetails;
  activeTab: "active" | "history";
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: OrderWithDetails) => void;
}

export function OrderCard({
  order,
  activeTab,
  onTrackOrder,
  onReorder,
}: OrderCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      onPress={() => onTrackOrder(order.id)}
      className="mb-4"
      activeOpacity={0.8}
    >
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
        {/* Order Header */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <ThemedText type="defaultSemiBold" className="mb-1">
              Order #{getShortOrderId(order.id)}
            </ThemedText>
            <View className="flex-row items-center mb-1">
              {order.store?.store_image && (
                <OptimizedImage
                  source={{ uri: order.store.store_image }}
                  style={{ width: 20, height: 20, borderRadius: 4 }}
                  contentFit="cover"
                  optimization={{
                    width: 40,
                    height: 40,
                    quality: 0.7,
                    format: "jpeg",
                  }}
                />
              )}
              <ThemedText className="text-sm opacity-70 ml-2">
                {order.store?.name || "Store"} • {formatTime(order.created_at)}
              </ThemedText>
            </View>
          </View>

          <View
            className="px-3 py-1 rounded-full"
            style={{
              backgroundColor: getStatusColor(order.order_status) + "20",
            }}
          >
            <ThemedText
              className="text-xs font-medium"
              style={{ color: getStatusColor(order.order_status) }}
            >
              {getOrderStatusLabel(order.order_status)}
            </ThemedText>
          </View>
        </View>

        {/* Order Items */}
        <View className="mb-3">
          {order.items?.slice(0, 2).map((item) => (
            <View key={item.id} className="flex-row items-center mb-1">
              {item.product?.product_images?.[0] ? (
                <OptimizedImage
                  source={{ uri: item.product.product_images[0] }}
                  style={{ width: 30, height: 30, borderRadius: 8 }}
                  contentFit="cover"
                  optimization={{
                    width: 60,
                    height: 60,
                    quality: 0.7,
                    format: "jpeg",
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    backgroundColor: colors.border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="image-outline" size={14} color={colors.textSecondary} />
                </View>
              )}
              <ThemedText className="text-sm opacity-80 flex-1 ml-3">
                {item.product?.name || "Product"} x{item.quantity}
              </ThemedText>
              <ThemedText className="text-sm opacity-70">
                ₹{item.unit_price.toFixed(2)}
              </ThemedText>
            </View>
          ))}
          {(order.items?.length || 0) > 2 && (
            <ThemedText className="text-sm opacity-60 ml-9">
              +{(order.items?.length || 0) - 2} more items
            </ThemedText>
          )}
        </View>

        {/* Order Footer */}
        <View className="flex-row justify-between items-center">
          <ThemedText type="defaultSemiBold" style={{ color: colors.primary }}>
            ₹{order.total_amount.toFixed(2)}
          </ThemedText>

          <View className="flex-row items-center gap-x-2">
            {order.estimated_delivery_time && activeTab === "active" && (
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
                  {formatTime(order.estimated_delivery_time)}
                </ThemedText>
              </View>
            )}

            {order.order_status === OrderStatus.DELIVERED && (
              <TouchableOpacity
                onPress={() => onReorder(order)}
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
            onPress={() => onTrackOrder(order.id)}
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
  );
}
