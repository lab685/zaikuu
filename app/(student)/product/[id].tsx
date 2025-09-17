import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { useProductById } from "@/hooks/useProduct";
import { useStoreById } from "@/hooks/useStrore";
import { addToCart } from "@/lib/cartHelpers";
import { showInfoToast, showSuccessToast } from "@/lib/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const { data: product, isLoading: isLoadingProduct } = useProductById(
    id as string
  );
  const { data: store, isLoading: isLoadingStore } = useStoreById(
    product?.store_id || ""
  );
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<
    string[]
  >([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      product_id: product.id,
      quantity: quantity,
      price: product.price,
    });
    showSuccessToast("Success", `${quantity}x ${product.name} added to cart!`);
  };

  const handleOrderNow = () => {
    if (!product) return;
    router.push(`/cart`);
    // addToCart({
    //   product_id: product.id,
    //   quantity: quantity,
    // });
  };

  const handleToggleFavorite = () => {
    if (!product) {
      showInfoToast("Login Required", "Please log in to save favorites");
      return;
    }

    setIsFavorited(!isFavorited);
    showSuccessToast(
      "Success",
      isFavorited ? "Removed from favorites" : "Added to favorites"
    );
  };

  const handleViewVendor = () => {
    router.push(`/vendor/${product?.store_id}`);
  };

  if (isLoadingProduct || isLoadingStore) {
    <ThemedView className="flex-1 justify-center items-center">
      <ActivityIndicator size="large" color={colors.primary} />
      <ThemedText className="mt-4">Loading product...</ThemedText>
    </ThemedView>;
  }

  if (!product || !store) {
    return null;
  }

  const finalPrice = product?.discounted_price
    ? product.discounted_price
    : product?.price;

  const totalPrice = finalPrice * quantity;

  return (
    <ThemedView className="flex-1">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Images */}
        <View className="relative">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / width
              );
              setCurrentImageIndex(index);
            }}
          >
            {product.images.map((image, index) => (
              <Image
                key={index}
                source={{ uri: image }}
                style={{ width, height: height * 0.4 }}
                contentFit="cover"
              />
            ))}
          </ScrollView>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-12 left-4 bg-black/50 p-3 rounded-full"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          {/* Favorite Button */}
          <TouchableOpacity
            onPress={handleToggleFavorite}
            className="absolute top-12 right-4 bg-black/50 p-3 rounded-full"
          >
            <Ionicons
              name={isFavorited ? "heart" : "heart-outline"}
              size={24}
              color={isFavorited ? "#EF4444" : "white"}
            />
          </TouchableOpacity>

          {/* Stock Status */}
          <View
            className={`absolute bottom-4 right-4 px-3 py-2 rounded-full ${
              product.is_available ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white font-medium">
              {product.is_available ? "In Stock" : "Out of Stock"}
            </ThemedText>
          </View>

          {/* Discount Badge */}
          {product.discounted_price && (
            <View className="absolute bottom-4 left-4 bg-orange-500 px-3 py-2 rounded-full">
              <ThemedText className="text-white font-medium">
                {product.discounted_price}% OFF
              </ThemedText>
            </View>
          )}

          {/* Image Indicators */}
          <View className="absolute bottom-16 left-0 right-0 flex-row justify-center">
            {product.images.map((_, index) => (
              <View
                key={index}
                className={`w-2 h-2 rounded-full mx-1 ${
                  index === currentImageIndex ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </View>
        </View>

        {/* Product Info */}
        <View className="px-4 py-6">
          {/* Title and Price */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1">
              <ThemedText type="title" className="mb-2">
                {product.name}
              </ThemedText>
              <TouchableOpacity onPress={handleViewVendor}>
                <ThemedText
                  className="opacity-70 mb-2"
                  style={{ color: colors.primary }}
                >
                  by {store.name} →
                </ThemedText>
              </TouchableOpacity>
              <ThemedText className="text-sm opacity-60">
                {product.category} • {store.address.city}
              </ThemedText>
            </View>

            <View className="items-end">
              {product.discounted_price ? (
                <View>
                  <ThemedText className="text-sm line-through opacity-60">
                    ₹{product.price}
                  </ThemedText>
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    ₹{finalPrice}
                  </ThemedText>
                </View>
              ) : (
                <ThemedText type="title" style={{ color: colors.primary }}>
                  ₹{product.price}
                </ThemedText>
              )}
            </View>
          </View>

          {/* Rating and Reviews */}
          <View className="flex-row items-center mb-6">
            <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full mr-4">
              <Ionicons name="star" size={16} color={colors.primary} />
              <ThemedText
                className="font-medium ml-1"
                style={{ color: colors.primary }}
              >
                0
              </ThemedText>
            </View>
            <ThemedText className="opacity-70">0 reviews</ThemedText>
          </View>

          {/* Quantity Selector */}
          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Quantity
            </ThemedText>
            <View className="flex-row items-center">
              <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl">
                <TouchableOpacity
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3"
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </TouchableOpacity>

                <ThemedText className="px-6 font-medium text-lg">
                  {quantity}
                </ThemedText>

                <TouchableOpacity
                  onPress={() => setQuantity(quantity + 1)}
                  className="p-3"
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <ThemedText className="ml-4 opacity-70">
                Total: ₹{totalPrice}
              </ThemedText>
            </View>
          </View>

          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Description
            </ThemedText>
            <ThemedText className="opacity-80 leading-6">
              {product.description}
            </ThemedText>
          </View>

          <View className="mb-8">
            <ThemedText type="subtitle" className="mb-4">
              Recent Reviews
            </ThemedText>
            {/* {product.recentReviews.map((review) => (
              <ThemedView
                key={review.id}
                className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-3"
              >
                <View className="flex-row justify-between items-start mb-2">
                  <ThemedText type="defaultSemiBold">
                    {review.user_name}
                  </ThemedText>
                  <View className="flex-row items-center">
                    <Ionicons name="star" size={14} color="#FFC107" />
                    <ThemedText className="ml-1 text-sm font-medium">
                      {review.rating}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText className="opacity-80 mb-2">
                  {review.comment}
                </ThemedText>
                <ThemedText className="text-xs opacity-60">
                  {new Date(review.created_at).toLocaleDateString()}
                </ThemedText>
              </ThemedView>
            ))} */}
          </View>
        </View>
      </ScrollView>

      <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
        <View className="flex-row" style={{ gap: 12 }}>
          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={!product.is_available}
            className={`flex-1 border py-4 rounded-2xl ${
              product.is_available
                ? "border-primary-500"
                : "border-gray-300 dark:border-gray-600"
            }`}
            activeOpacity={0.8}
          >
            <ThemedText
              className={`text-center font-semibold ${
                product.is_available ? "" : "opacity-50"
              }`}
              style={{
                color: product.is_available ? colors.primary : colors.text,
              }}
            >
              Add to Cart • ₹{totalPrice}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleOrderNow}
            disabled={!product.is_available}
            className={`flex-1 py-4 rounded-2xl ${
              product.is_available
                ? "bg-primary-500"
                : "bg-gray-300 dark:bg-gray-600"
            }`}
            activeOpacity={0.8}
          >
            <ThemedText
              className={`text-center font-semibold ${
                product.is_available ? "text-white" : "text-gray-500"
              }`}
            >
              Order Now
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}
