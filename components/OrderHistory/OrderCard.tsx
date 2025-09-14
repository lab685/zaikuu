// src/components/OrderHistory/OrderCard.tsx
import { statusConfig } from "@/Helpers/mapping";
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderStatus } from "@/models";
import { Order } from "@/models/order";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  Layout,
} from "react-native-reanimated";
import { NativeStackNavigationProp } from "react-native-screens/lib/typescript/native-stack/types";

interface OrderCardProps {
  order: Order;
  index: number;
  setSelectedOrder: (order: Order | null) => void;
}
// src/navigation/OrdersStack.tsx (or same file)
export type OrdersStackParamList = {
  main: undefined;
  history: undefined;
  details: { order: Order }; // 👈 pass the order object
};
type NavigationProp = NativeStackNavigationProp<OrdersStackParamList, "main">;

const OrderCard: React.FC<OrderCardProps> = ({ order, index }) => {
  const statusInfo = statusConfig[order.order_status];
  const canReorder = order.order_status === OrderStatus.Delivered;
  const needsSupport = [OrderStatus.Rejected, OrderStatus.Cancelled].includes(
    order.order_status
  );
  const router = useRouter();
  const navigation = useNavigation<NavigationProp>();

  // Theme colors
  const textColor = useThemeColor({}, "text");
  const mutedColor = useThemeColor({}, "icon");
  const primaryColor = useThemeColor({}, "primary");
  const secondaryBg = useThemeColor(
    { light: "#F3F4F6", dark: "#121212" },
    "background"
  );
  const borderColor = useThemeColor(
    { light: "#E5E5E5", dark: "#2D2D2D" },
    "background"
  );
  // Date helpers
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // Handlers
  const handleOrderPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("details", { order });
  };

  const handleReorder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Reorder Items", `Reorder from ${order.store?.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reorder",
        onPress: () => console.log("Reordering items from order:", order.id),
      },
    ]);
  };

  const handleContactSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Contact Support", "Need help with this order?", [
      { text: "Cancel", style: "cancel" },
      { text: "Call Support", onPress: () => console.log("Calling support") },
      { text: "Chat Support", onPress: () => console.log("Opening chat") },
    ]);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80).springify()}
      layout={Layout.springify()}
      className="mx-4 mb-5"
    >
      <TouchableOpacity
        onPress={handleOrderPress}
        activeOpacity={0.85}
        className="rounded-2xl shadow-md overflow-hidden"
        style={{
          borderWidth: 1,
          borderColor,
        }}
      >
        <LinearGradient
          colors={[secondaryBg, secondaryBg]}
          className="rounded-2xl p-4"
        >
          {/* Store Info */}
          {order.store && (
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center flex-1">
                <Image
                  source={{ uri: order.store.store_images[0] }}
                  className="w-14 h-14 rounded-xl"
                  contentFit="cover"
                  transition={200}
                />
                <View className="ml-3 flex-1">
                  <Text
                    className="text-base font-semibold"
                    style={{ color: textColor }}
                    numberOfLines={1}
                  >
                    {order.store.name}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="star" size={14} color="#FBBF24" />
                    <Text
                      className="text-sm ml-1"
                      style={{ color: mutedColor }}
                    >
                      {order.store.average_rating} • #{order.id.slice(-6)}
                    </Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={mutedColor} />
            </View>
          )}

          {/* Status + Amount */}
          <View className="flex-row items-center justify-between mb-3">
            <View
              className="px-3 py-1.5 rounded-full flex-row items-center"
              style={{ backgroundColor: statusInfo.bgColor }}
            >
              <Ionicons
                name={statusInfo.icon as any}
                size={14}
                color={statusInfo.color}
              />
              <Text
                className="text-xs font-medium ml-1.5"
                style={{ color: statusInfo.color }}
              >
                {statusInfo.label}
              </Text>
            </View>
            <Text className="text-lg font-bold" style={{ color: textColor }}>
              ${order.total_amount.toFixed(2)}
            </Text>
          </View>

          {/* Items + Date */}
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-sm" style={{ color: mutedColor }}>
              {order.items_count} item{order.items_count > 1 ? "s" : ""}
            </Text>
            <Text className="text-sm" style={{ color: mutedColor }}>
              {formatDate(order.created_at)}
            </Text>
          </View>

          {/* Delivery ETA */}
          {order.order_status === OrderStatus.OutForDelivery &&
            order.estimated_delivery_time && (
              <Animated.View
                entering={FadeInUp}
                className="mt-3 p-3 rounded-xl flex-row items-center"
                style={{ backgroundColor: primaryColor + "20" }}
              >
                <Ionicons name="car-outline" size={16} color={primaryColor} />
                <Text
                  className="text-sm ml-2 flex-1"
                  style={{ color: primaryColor }}
                >
                  Expected by {formatTime(order.estimated_delivery_time)}
                </Text>
              </Animated.View>
            )}

          {/* Rejection reason */}
          {order.order_status === OrderStatus.Rejected &&
            order.rejection_reason && (
              <Animated.View
                entering={FadeInUp}
                className="mt-3 p-3 rounded-xl flex-row items-center"
                style={{ backgroundColor: "#FEE2E2" }}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color="#DC2626"
                />
                <Text
                  className="text-sm ml-2 flex-1"
                  style={{ color: "#B91C1C" }}
                >
                  {order.rejection_reason}
                </Text>
              </Animated.View>
            )}

          {/* Action buttons */}
          {(canReorder || needsSupport) && (
            <View className="flex-row mt-4 space-x-3">
              {canReorder && (
                <TouchableOpacity
                  onPress={handleReorder}
                  activeOpacity={0.85}
                  className="flex-1 px-4 py-2.5 rounded-lg flex-row items-center justify-center shadow-sm"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Ionicons name="repeat" size={16} color="#fff" />
                  <Text className="text-white font-medium ml-2">Reorder</Text>
                </TouchableOpacity>
              )}
              {needsSupport && (
                <TouchableOpacity
                  onPress={handleContactSupport}
                  activeOpacity={0.85}
                  className="flex-1 px-4 py-2.5 rounded-lg flex-row items-center justify-center shadow-sm"
                  style={{ backgroundColor: mutedColor }}
                >
                  <Ionicons name="help-circle" size={16} color="#fff" />
                  <Text className="text-white font-medium ml-2">Support</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default OrderCard;
