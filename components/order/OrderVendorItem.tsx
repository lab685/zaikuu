import { Order, OrderStatus } from "@/models/orders";
import React from "react";
import { TouchableOpacity, View, useColorScheme } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { ThemedView } from "../theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useGetUserByUserId } from "@/hooks/useUser";
import ProductItem from "./ProductItem";

// Status color and text utilities
const getStatusColor = (status: OrderStatus) => {
  const statusColors = {
    [OrderStatus.Innitiated]: "#f59e0b", // amber
    [OrderStatus.Accepted]: "#3b82f6", // blue
    [OrderStatus.Shipped]: "#8b5cf6", // purple
    [OrderStatus.Delivered]: "#10b981", // green
    [OrderStatus.Rejected]: "#ef4444", // red
  };
  return statusColors[status] || "#6b7280";
};

const getStatusText = (status: OrderStatus) => {
  const statusTexts = {
    [OrderStatus.Innitiated]: "Initiated",
    [OrderStatus.Accepted]: "Accepted",
    [OrderStatus.Shipped]: "Shipped",
    [OrderStatus.Delivered]: "Delivered",
    [OrderStatus.Rejected]: "Rejected",
  };
  return statusTexts[status] || "Unknown";
};

const getStatusIcon = (status: OrderStatus) => {
  const statusIcons = {
    [OrderStatus.Innitiated]: "time-outline",
    [OrderStatus.Accepted]: "checkmark-circle-outline",
    [OrderStatus.Shipped]: "car-outline",
    [OrderStatus.Delivered]: "checkmark-done-outline",
    [OrderStatus.Rejected]: "close-circle-outline",
  };
  return statusIcons[status] || "help-outline";
};

const OrderVendorItem = ({ order }: { order: Order }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: buyer } = useGetUserByUserId(order.buyer_id);

  return (
    <TouchableOpacity
      style={{
        backgroundColor: colors.card,
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
      }}
      //   onPress={() => handleOrderPress(order)}
    >
      {/* Header Row */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center mb-1">
            <ThemedText
              className="font-bold text-lg"
              style={{ color: colors.text }}
            >
              Order #{order.id ? order.id.slice(-8) : "Unknown"}
            </ThemedText>
          </View>
          <ThemedText
            className="text-sm"
            style={{ color: colors.tabIconDefault }}
          >
            Customer: {buyer?.name || "Loading..."}
          </ThemedText>
        </View>

        <View className="items-end">
          <ThemedText
            className="font-bold text-lg mb-1"
            style={{ color: "#22c55e" }}
          >
            ₹{order.total_price ? order.total_price.toFixed(2) : "0.00"}
          </ThemedText>
          <View
            style={{
              backgroundColor: getStatusColor(order.order_status) + "20",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Ionicons
              name={getStatusIcon(order.order_status)}
              size={12}
              color={getStatusColor(order.order_status)}
              style={{ marginRight: 4 }}
            />
            <ThemedText
              className="text-xs font-semibold"
              style={{ color: getStatusColor(order.order_status) }}
            >
              {getStatusText(order.order_status)}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Order Details */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          <Ionicons
            name="calendar-outline"
            size={14}
            color={colors.tabIconDefault}
            style={{ marginRight: 4 }}
          />
          <ThemedText
            className="text-sm"
            style={{ color: colors.tabIconDefault }}
          >
            {new Date(order.created_at).toLocaleDateString()} at{" "}
            {new Date(order.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </ThemedText>
        </View>

        <View className="flex-row items-center">
          <Ionicons
            name="bag-outline"
            size={14}
            color={colors.tabIconDefault}
            style={{ marginRight: 4 }}
          />
          <ThemedText
            className="text-sm"
            style={{ color: colors.tabIconDefault }}
          >
            {order.product_ids?.length || 0} items
          </ThemedText>
        </View>
      </View>

      {/* Delivery Fee */}
      {order.delivery_fee && order.delivery_fee > 0 && (
        <View className="flex-row items-center mb-3">
          <Ionicons
            name="bicycle-outline"
            size={14}
            color={colors.tabIconDefault}
            style={{ marginRight: 4 }}
          />
          <ThemedText
            className="text-sm"
            style={{ color: colors.tabIconDefault }}
          >
            Delivery fee: ₹{(order.delivery_fee || 0).toFixed(2)}
          </ThemedText>
        </View>
      )}

      {/* Custom Instructions */}
      {order.custom_instructions && (
        <View className="mb-3">
          <View className="flex-row items-center mb-1">
            <Ionicons
              name="chatbubble-outline"
              size={14}
              color={colors.tabIconDefault}
              style={{ marginRight: 4 }}
            />
            <ThemedText
              className="text-sm font-medium"
              style={{ color: colors.text }}
            >
              Instructions:
            </ThemedText>
          </View>
          <ThemedText
            className="text-sm ml-4"
            style={{ color: colors.tabIconDefault }}
            numberOfLines={2}
          >
            {order.custom_instructions}
          </ThemedText>
        </View>
      )}

      {/* Rejection Reason */}
      {order.order_status === OrderStatus.Rejected &&
        order.rejection_reason && (
          <View className="mb-3">
            <View className="flex-row items-center mb-1">
              <Ionicons
                name="warning-outline"
                size={14}
                color="#ef4444"
                style={{ marginRight: 4 }}
              />
              <ThemedText
                className="text-sm font-medium"
                style={{ color: "#ef4444" }}
              >
                Rejection Reason:
              </ThemedText>
            </View>
            <ThemedText
              className="text-sm ml-4"
              style={{ color: "#ef4444" }}
              numberOfLines={2}
            >
              {order.rejection_reason}
            </ThemedText>
          </View>
        )}

      {/* Products List */}
      {order.product_ids && order.product_ids.length > 0 && (
        <View
          style={{
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <View className="flex-row items-center mb-2">
            <Ionicons
              name="bag-outline"
              size={14}
              color={colors.tabIconDefault}
              style={{ marginRight: 4 }}
            />
            <ThemedText
              className="text-sm font-medium"
              style={{ color: colors.text }}
            >
              Products ({order.product_ids.length}):
            </ThemedText>
          </View>
          <View className="ml-4">
            {order.product_ids.slice(0, 3).map((productId, index) => (
              <ProductItem
                key={`${productId}-${index}`}
                productId={productId}
              />
            ))}
            {order.product_ids.length > 3 && (
              <ThemedText
                className="text-sm mt-1"
                style={{ color: colors.tabIconDefault }}
              >
                +{order.product_ids.length - 3} more items
              </ThemedText>
            )}
          </View>
        </View>
      )}

      {/* Delivery Time */}
      {order.delivery_time && (
        <View className="flex-row items-center mt-2">
          <Ionicons
            name="time-outline"
            size={14}
            color={colors.tabIconDefault}
            style={{ marginRight: 4 }}
          />
          <ThemedText
            className="text-sm"
            style={{ color: colors.tabIconDefault }}
          >
            Expected delivery: {new Date(order.delivery_time).toLocaleString()}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default OrderVendorItem;
