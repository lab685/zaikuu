import { useStoreById } from "@/hooks/useStrore";
import { OptimizedImage } from "@/lib/imageOptimizer";
import { Order } from "@/models/orders";
import React from "react";
import { View } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { getStatusColor, getStatusText } from "@/app/(protected)/(tabs)/orders";

const OrderHeader = ({ storeId, order }: { storeId: string, order: Order }) => {
  const { data: store, isLoading } = useStoreById(storeId);

  if (!store) {
    return null;
  }
  return (
    <View className="flex-row justify-between items-start mb-3">
      <View className="flex-1">
        <ThemedText type="defaultSemiBold" className="mb-1">
          Order #{store.id.slice(-8)}
        </ThemedText>
        <View className="flex-row items-center mb-1">
          {store.store_image && (
            <OptimizedImage
              source={{ uri: store.store_image }}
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
            {store.name} •{" "}
            {new Date(order.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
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
          {getStatusText(order.order_status)}
        </ThemedText>
      </View>
    </View>
  );
};

export default OrderHeader;
