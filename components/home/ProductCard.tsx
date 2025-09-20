import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, useColorScheme, View } from "react-native";
import { StaticBottomTabIcon } from "../shared/StaticBottomTabIcon";
import { ThemedText } from "../theme/ThemedText";
import { ThemedView } from "../theme/ThemedView";
import { OptimizedImage } from "@/lib/imageOptimizer";
import { Product } from "@/models/productModel";
import { router } from "expo-router";
import { useStoreById } from "@/hooks/useStrore";

export function ProductCard({ product }: { product: Product }) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: store } = useStoreById(
    product.store_id
  );

  const handleAddToCart = () => {
    // Add to cart logic for authenticated users
    // showSuccessToast("Success", `${product.name} added to cart!`);
  };

  const getProductRating = () => {
    return "5";
  };

  return (
    <View className="flex-1">
      <TouchableOpacity
        onPress={() => router.push(`/product/${product.id}`)}
        className="mb-4"
        activeOpacity={0.8}
      >
        <ThemedView className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Product Image */}
          <View className="relative">
            <OptimizedImage
              source={{ uri: product.images[0] }}
              style={{ width: "100%", height: 140 }}
              contentFit="cover"
              optimization={{
                width: 400,
                height: 300,
                quality: 0.8,
                format: "jpeg",
              }}
            />

            {/* Stock Status Badge */}
            <View
              className={`absolute top-2 right-2 px-2 py-1 rounded-full ${
                product.is_available ? "bg-green-500" : "bg-red-500"
              }`}
            >
              <ThemedText className="text-white text-xs font-medium">
                {product.is_available ? "In Stock" : "Out of Stock"}
              </ThemedText>
            </View>

            {/* Rating */}
            <View className="absolute bottom-2 left-2 flex-row items-center bg-black/50 px-2 py-1 rounded-full">
              <StaticBottomTabIcon focused={false} size={12}>
                <Ionicons name="star" size={12} color="#FFD700" />
              </StaticBottomTabIcon>
              <ThemedText className="text-white text-xs ml-1 font-medium">
                {getProductRating()}
              </ThemedText>
            </View>
          </View>

          {/* Product Info */}
          <View className="p-3">
            <ThemedText
              type="defaultSemiBold"
              className="text-sm mb-1"
              numberOfLines={2}
            >
              {product.name}
            </ThemedText>
            {store && (
              <ThemedText className="text-xs opacity-60 mb-2">
                by {store.name}
              </ThemedText>
            )}

            <View className="flex-row items-center justify-between">
              <ThemedText
                type="defaultSemiBold"
                style={{ color: colors.primary }}
              >
                ₹{product.price}
              </ThemedText>

              {product.is_available && (
                <TouchableOpacity
                  onPress={handleAddToCart}
                  className="p-2 rounded-full"
                  style={{ backgroundColor: colors.primary }}
                  activeOpacity={0.8}
                >
                  <StaticBottomTabIcon focused={false} size={16}>
                    <Ionicons name="add" size={16} color="white" />
                  </StaticBottomTabIcon>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ThemedView>
      </TouchableOpacity>
    </View>
  );
}
