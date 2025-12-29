import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useProductInCart, useRemoveCartItem } from "@/hooks/useCart";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Product, ProductWithStore } from "@/models/productsModels";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  View,
} from "react-native";
import { FavoriteButton } from "./FavoriteButton";
import { StaticBottomTabIcon } from "./StaticBottomTabIcon";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2; // 2 columns with padding

interface ProductCardProps {
  product: Product | ProductWithStore;
  onPress: (product: Product | ProductWithStore) => void;
  onAddToCart?: (product: Product | ProductWithStore) => void;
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

  const { data: currentUser } = useCurrentUser();
  const userId = currentUser?.user?.user_id;

  // Check if this specific product is in cart
  const { isInCart, cartItemId } = useProductInCart(userId, product.id);

  // Hook to remove from cart
  const removeFromCart = useRemoveCartItem();

  const handleCartAction = () => {
    if (isInCart && cartItemId) {
      // Remove from cart
      removeFromCart.mutate(cartItemId);
    } else if (onAddToCart) {
      // Add to cart
      onAddToCart(product);
    }
  };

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

            {/* Favorite Button */}
            <View className="absolute top-2 left-2 bg-black/50 rounded-full">
              <FavoriteButton
                productId={product.id}
                size={20}
                iconColor="white"
                activeColor="#EF4444"
              />
            </View>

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
            <View className="flex-row items-center justify-between mb-1">
              <ThemedText
                type="defaultSemiBold"
                className="text-sm flex-1"
                numberOfLines={2}
              >
                {product.name}
              </ThemedText>
              {onAddToCart && product.is_available && (
                <TouchableOpacity
                  onPress={handleCartAction}
                  className="ml-2"
                  activeOpacity={0.8}
                  disabled={removeFromCart.isPending}
                >
                  {removeFromCart.isPending ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Ionicons
                      name={isInCart ? "bag-check" : "bag-add-outline"}
                      size={22}
                      color={isInCart ? colors.primary : colors.text}
                    />
                  )}
                </TouchableOpacity>
              )}
            </View>

            <ThemedText className="text-xs opacity-60 mb-2">
              by {(product as ProductWithStore).store?.name || "Store"}
            </ThemedText>

            <ThemedText
              type="defaultSemiBold"
              style={{ color: colors.primary }}
            >
              ₹{product.price}
            </ThemedText>
          </View>
        </ThemedView>
      </TouchableOpacity>
    </View>
  );
}
