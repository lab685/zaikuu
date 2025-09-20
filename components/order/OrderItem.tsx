import { OptimizedImage } from "@/lib/imageOptimizer";
import React from "react";
import { View } from "react-native";
import { ThemedText } from "../theme/ThemedText";
import { Order } from "@/models/orders";
import { useProductById } from "@/hooks/useProduct";

const OrderItem = ({ productId }: { productId: string }) => {
  const { data: product, isLoading } = useProductById(productId);

  if (!product) {
    return null;
  }

  return (
    <View className="flex-row items-center mb-1">
      {product.images[0] && (
        <OptimizedImage
          source={{ uri: product.images[0] }}
          style={{ width: 30, height: 30, borderRadius: 8 }}
          contentFit="cover"
          optimization={{
            width: 60,
            height: 60,
            quality: 0.7,
            format: "jpeg",
          }}
        />
      )}
      <ThemedText className="text-sm opacity-80 flex-1 ml-3">
        {/* {product?.name || "Product"} x{item.quantity} */}
        {product.name}
      </ThemedText>
      <ThemedText className="text-sm opacity-70">
        ${product.price.toFixed(2)}
      </ThemedText>
    </View>
  );
};

export default OrderItem;