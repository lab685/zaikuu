import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import { StaticBottomTabIcon } from "./StaticBottomTabIcon";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";
import { Product } from "@/models/productsModels";

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2; // 2 columns with padding

interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  index: number;
}

export function ProductCard({
  product,
  onPress,
  onAddToCart,
  index,
}: ProductCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1">
      <TouchableOpacity
        onPress={() => onPress(product)}
        className="mb-4"
        activeOpacity={0.8}
      >
        <ThemedView className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Product Image */}
          {/* TODO: add a carousel */}
          <View className="relative">
            <OptimizedImage
              source={{
                uri:
                  product.product_images[0] ??
                  "https://picsum.photos/300/200?random=1",
              }}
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
            {/* TODO: add average rating colum in db */}
            <View className="absolute bottom-2 left-2 flex-row items-center bg-black/50 px-2 py-1 rounded-full">
              <StaticBottomTabIcon focused={false} size={12}>
                <Ionicons name="star" size={12} color="#FFD700" />
              </StaticBottomTabIcon>
              <ThemedText className="text-white text-xs ml-1 font-medium">
                {/* {product.average_rating.toFixed(1)} */}
                {"4.8"}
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

            {/* TODO: thing whether to show store ower name of sotre name and fetch that data */}
            <ThemedText className="text-xs opacity-60 mb-2">
              by {product.store_id}
            </ThemedText>

            <View className="flex-row items-center justify-between">
              <ThemedText
                type="defaultSemiBold"
                style={{ color: colors.primary }}
              >
                ₹{product.price}
              </ThemedText>

              {onAddToCart && product.is_available && (
                <TouchableOpacity
                  onPress={() => onAddToCart(product)}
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
