import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Image } from "expo-image";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";
import { AnimatedIcons } from "./ui/AnimatedIcon";

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2; // 2 columns with padding

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  vendor: string;
  category: string;
  rating: number;
  inStock: boolean;
  description?: string;
}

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
    <Animatable.View
      animation="fadeInUp"
      delay={index * 100}
      duration={600}
      className="flex-1"
    >
      <TouchableOpacity
        onPress={() => onPress(product)}
        className="mb-4"
        activeOpacity={0.8}
      >
        <ThemedView className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Product Image */}
          <View className="relative">
            <Image
              source={{ uri: product.image }}
              style={{ width: "100%", height: 140 }}
              contentFit="cover"
              className="bg-gray-100 dark:bg-gray-800"
            />

            {/* Stock Status Badge */}
            <View
              className={`absolute top-2 right-2 px-2 py-1 rounded-full ${
                product.inStock ? "bg-green-500" : "bg-red-500"
              }`}
            >
              <ThemedText className="text-white text-xs font-medium">
                {product.inStock ? "In Stock" : "Out of Stock"}
              </ThemedText>
            </View>

            {/* Rating */}
            <View className="absolute bottom-2 left-2 flex-row items-center bg-black/50 px-2 py-1 rounded-full">
              <AnimatedIcons.Pulse
                name="house.fill"
                size={12}
                color="#FFD700"
              />
              <ThemedText className="text-white text-xs ml-1 font-medium">
                {product.rating.toFixed(1)}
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

            <ThemedText className="text-xs opacity-60 mb-2">
              by {product.vendor}
            </ThemedText>

            <View className="flex-row items-center justify-between">
              <ThemedText
                type="defaultSemiBold"
                style={{ color: colors.primary }}
              >
                ₹{product.price}
              </ThemedText>

              {onAddToCart && product.inStock && (
                <TouchableOpacity
                  onPress={() => onAddToCart(product)}
                  className="bg-primary-500 p-2 rounded-full"
                  activeOpacity={0.8}
                >
                  <AnimatedIcons.ZoomIn
                    name="house.fill"
                    size={16}
                    color="white"
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ThemedView>
      </TouchableOpacity>
    </Animatable.View>
  );
}
