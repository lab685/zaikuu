import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { AnimatedIcons } from "@/components/ui/AnimatedIcon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import * as Animatable from "react-native-animatable";

const { width, height } = Dimensions.get("window");

// Mock product data - in real app, fetch based on ID
const mockProduct = {
  id: "1",
  name: "Fresh Samosa",
  price: 15,
  image:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop",
  vendor: "Sharma Snacks",
  category: "Snacks",
  rating: 4.5,
  reviews: 128,
  inStock: true,
  description:
    "Crispy and delicious samosas made fresh daily with authentic spices and vegetables. Perfect for evening snacks with mint chutney.",
  ingredients: ["Potatoes", "Green Peas", "Onions", "Spices", "Wheat Flour"],
  preparationTime: "15-20 minutes",
  vendorLocation: "Near Main Gate, Campus",
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleAddToCart = () => {
    Alert.alert("Login Required", "Please log in to add items to your cart", [
      { text: "Cancel", style: "cancel" },
      { text: "Login", onPress: () => router.push("/auth/login") },
    ]);
  };

  const handleOrderNow = () => {
    Alert.alert("Login Required", "Please log in to place an order", [
      { text: "Cancel", style: "cancel" },
      { text: "Login", onPress: () => router.push("/auth/login") },
    ]);
  };

  return (
    <ThemedView className="flex-1">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <View className="relative">
          <Image
            source={{ uri: mockProduct.image }}
            style={{ width, height: height * 0.4 }}
            contentFit="cover"
          />

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-12 left-4 bg-black/50 p-3 rounded-full"
          >
            <AnimatedIcons.FadeIn name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          {/* Favorite Button */}
          <TouchableOpacity className="absolute top-12 right-4 bg-black/50 p-3 rounded-full">
            <AnimatedIcons.Pulse name="heart.fill" size={24} color="white" />
          </TouchableOpacity>

          {/* Stock Status */}
          <View
            className={`absolute bottom-4 right-4 px-3 py-2 rounded-full ${
              mockProduct.inStock ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white font-medium">
              {mockProduct.inStock ? "In Stock" : "Out of Stock"}
            </ThemedText>
          </View>
        </View>

        {/* Product Info */}
        <Animatable.View animation="slideInUp" className="px-4 py-6">
          {/* Title and Price */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1">
              <ThemedText type="title" className="mb-2">
                {mockProduct.name}
              </ThemedText>
              <ThemedText className="opacity-70 mb-2">
                by {mockProduct.vendor}
              </ThemedText>
              <ThemedText className="text-sm opacity-60">
                {mockProduct.category} • {mockProduct.vendorLocation}
              </ThemedText>
            </View>
            <ThemedText type="title" style={{ color: colors.primary }}>
              ₹{mockProduct.price}
            </ThemedText>
          </View>

          {/* Rating and Reviews */}
          <View className="flex-row items-center mb-6" style={{ gap: 16 }}>
            <View
              className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full"
              style={{ gap: 4 }}
            >
              <AnimatedIcons.Pulse
                name="star.fill"
                size={16}
                color={colors.primary}
              />
              <ThemedText
                className="font-medium"
                style={{ color: colors.primary }}
              >
                {mockProduct.rating}
              </ThemedText>
            </View>
            <ThemedText className="opacity-70">
              {mockProduct.reviews} reviews
            </ThemedText>
          </View>

          {/* Description */}
          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Description
            </ThemedText>
            <ThemedText className="opacity-80 leading-6">
              {mockProduct.description}
            </ThemedText>
          </View>

          {/* Ingredients */}
          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Ingredients
            </ThemedText>
            <View className="flex-row flex-wrap">
              {mockProduct.ingredients.map((ingredient, index) => (
                <View
                  key={index}
                  className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-full mr-2 mb-2"
                >
                  <ThemedText className="text-sm">{ingredient}</ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* Preparation Time */}
          <View className="mb-8">
            <View className="flex-row items-center">
              <AnimatedIcons.FadeIn
                name="info"
                size={20}
                color={colors.primary}
              />
              <ThemedText className="ml-2 font-medium">
                Preparation Time: {mockProduct.preparationTime}
              </ThemedText>
            </View>
          </View>
        </Animatable.View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <Animatable.View
        animation="slideInUp"
        className="px-4 py-4 border-t border-gray-200 dark:border-gray-700"
      >
        <View className="flex-row" style={{ gap: 12 }}>
          <TouchableOpacity
            onPress={handleAddToCart}
            className="flex-1 border border-primary-500 py-4 rounded-2xl"
            activeOpacity={0.8}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{ color: colors.primary }}
            >
              Add to Cart
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleOrderNow}
            className="flex-1 bg-primary-500 py-4 rounded-2xl"
            activeOpacity={0.8}
          >
            <ThemedText className="text-white text-center font-semibold">
              Order Now
            </ThemedText>
          </TouchableOpacity>
        </View>
      </Animatable.View>
    </ThemedView>
  );
}
