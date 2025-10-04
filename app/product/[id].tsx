import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import {
  useAddToCart,
  useCreateOrder,
  useCurrentUser,
  useProduct,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { getProductCategoryLabel } from "@/models";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

//TODO: product details api

interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface ProductDetails {
  id: string;
  name: string;
  price: number;
  images: string[];
  vendor: string;
  vendor_id: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  description: string;
  ingredients: string[];
  preparationTime: string;
  vendorLocation: string;
  discount?: number;
  nutritionalInfo?: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
  allergens?: string[];
  customizations?: string[];
  recentReviews: Review[];
}

// Mock product data - in real app, fetch based on ID
const mockProduct: ProductDetails = {
  id: "1",
  name: "Fresh Samosa",
  price: 15,
  images: [
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&h=300&fit=crop",
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop",
  ],
  vendor: "Sharma Snacks",
  vendor_id: "1",
  category: "Snacks",
  rating: 4.5,
  reviews: 128,
  inStock: true,
  description:
    "Crispy and delicious samosas made fresh daily with authentic spices and vegetables. Perfect for evening snacks with mint chutney.",
  ingredients: ["Potatoes", "Green Peas", "Onions", "Spices", "Wheat Flour"],
  preparationTime: "15-20 minutes",
  vendorLocation: "Near Main Gate, Campus",
  discount: 10,
  nutritionalInfo: {
    calories: 150,
    protein: "4g",
    carbs: "20g",
    fat: "6g",
  },
  allergens: ["Gluten", "May contain traces of nuts"],
  customizations: ["Extra Spicy", "Less Oil", "Extra Chutney"],
  recentReviews: [
    {
      id: "1",
      user_name: "Rahul S.",
      rating: 5,
      comment: "Amazing taste! Fresh and crispy every time.",
      created_at: "2024-01-10T10:30:00Z",
    },
    {
      id: "2",
      user_name: "Priya M.",
      rating: 4,
      comment: "Good quality but could be a bit more spicy.",
      created_at: "2024-01-08T15:45:00Z",
    },
    {
      id: "3",
      user_name: "Amit K.",
      rating: 5,
      comment: "Best samosas in campus! Highly recommended.",
      created_at: "2024-01-05T12:20:00Z",
    },
  ],
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const productId = Array.isArray(id) ? id[0] : id;

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: productData, isLoading: isLoadingProduct } =
    useProduct(productId);
  const { mutateAsync: createOrder } = useCreateOrder();
  const { mutateAsync: addToCart } = useAddToCart();

  const [product] = useState<ProductDetails>(mockProduct);
  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<
    string[]
  >([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);

  const handleAddToCart = async () => {
    if (!user) {
      showInfoToast(
        "Login Required",
        "Please log in to add items to your cart"
      );
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!productData) {
      return;
    }

    if (!productData.is_available) {
      console.log("productData is: ", productData, productData.is_available);
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    try {
      await addToCart({
        userId: user.user_id,
        storeId: productData.store_id, // Using vendor_id as store_id for demo
        request: {
          product_id: productId,
          quantity: quantity,
          special_instructions: selectedCustomizations.join(", ") || undefined,
        },
      });
      showSuccessToast(
        "Success",
        `${quantity}x ${product.name} added to cart!`
      );
    } catch (error) {
      showInfoToast("Error", "Failed to add item to cart. Please try again.");
    }
  };

  const handleOrderNow = async () => {
    if (!user) {
      showInfoToast("Login Required", "Please log in to place an order");
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!productData?.is_available) {
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    // if (!productData) {
    //   console.log("no product data");
    //   return;
    // }

    // await createOrder({
    //   buyerId: user.user_id,
    //   data: {
    //     store_id: productData?.store_id,
    //     items: [{ product_id: productId, quantity: quantity }],
    //   },
    // });

    // Add to cart and navigate to checkout
    router.push("/cart");
  };

  const handleToggleFavorite = () => {
    if (!user) {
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
    router.push(`/vendor/${product.vendor_id}`);
  };

  const toggleCustomization = (customization: string) => {
    setSelectedCustomizations((prev) =>
      prev.includes(customization)
        ? prev.filter((c) => c !== customization)
        : [...prev, customization]
    );
  };

  if (isLoadingProduct) {
    return <ActivityIndicator />;
  }
  const finalPrice = productData?.discount_percentage
    ? productData.price -
      (productData.price * productData.discount_percentage) / 100
    : productData?.price;

  const totalPrice = (finalPrice ?? 0) * quantity;

  const productImages =
    productData && productData?.product_images.length > 0
      ? productData?.product_images
      : product.images;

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
            {productImages.map((image, index) => (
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
              productData?.is_available ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white font-medium">
              {productData?.is_available ? "In Stock" : "Out of Stock"}
            </ThemedText>
          </View>

          {/* Discount Badge */}
          {productData?.discount_percentage && (
            <View className="absolute bottom-4 left-4 bg-orange-500 px-3 py-2 rounded-full">
              <ThemedText className="text-white font-medium">
                {productData.discount_percentage}% OFF
              </ThemedText>
            </View>
          )}

          {/* Image Indicators */}
          <View className="absolute bottom-16 left-0 right-0 flex-row justify-center">
            {productImages.map((_, index) => (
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
                {productData?.name}
              </ThemedText>
              <TouchableOpacity onPress={handleViewVendor}>
                <ThemedText
                  className="opacity-70 mb-2"
                  style={{ color: colors.primary }}
                >
                  by {productData?.store?.name} →
                </ThemedText>
              </TouchableOpacity>
              <ThemedText className="text-sm opacity-60">
                {getProductCategoryLabel(productData?.category)} •{" "}
                {productData?.store?.address}
              </ThemedText>
            </View>

            <View className="items-end">
              {productData?.discount_percentage ? (
                <View>
                  <ThemedText className="text-sm line-through opacity-60">
                    ₹{productData.price}
                  </ThemedText>
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    ₹{productData.discounted_price}
                  </ThemedText>
                </View>
              ) : (
                <ThemedText type="title" style={{ color: colors.primary }}>
                  ₹{productData?.price}
                </ThemedText>
              )}
            </View>
          </View>

          {/* Rating and Reviews */}
          {/* TODO: add ratings in product table for individual product  */}
          <View className="flex-row items-center mb-6">
            <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full mr-4">
              <Ionicons name="star" size={16} color={colors.primary} />
              <ThemedText
                className="font-medium ml-1"
                style={{ color: colors.primary }}
              >
                {product.rating}
              </ThemedText>
            </View>
            <ThemedText className="opacity-70">
              {product.reviews} reviews
            </ThemedText>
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

          {/* Customizations */}
          {product.customizations && product.customizations.length > 0 && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Customizations (Optional)
              </ThemedText>
              <View className="flex-row flex-wrap">
                {product.customizations.map((customization, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => toggleCustomization(customization)}
                    className={`px-4 py-2 rounded-full mr-2 mb-2 border ${
                      selectedCustomizations.includes(customization)
                        ? "bg-primary-500 border-primary-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`text-sm ${
                        selectedCustomizations.includes(customization)
                          ? "text-white"
                          : "opacity-70"
                      }`}
                    >
                      {customization}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Description
            </ThemedText>
            <ThemedText className="opacity-80 leading-6">
              {productData?.description}
            </ThemedText>
          </View>

          {/* Ingredients */}
          <View className="mb-6">
            <ThemedText type="subtitle" className="mb-3">
              Ingredients
            </ThemedText>
            <View className="flex-row flex-wrap">
              {product.ingredients.map((ingredient, index) => (
                <View
                  key={index}
                  className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-full mr-2 mb-2"
                >
                  <ThemedText className="text-sm">{ingredient}</ThemedText>
                </View>
              ))}
            </View>
          </View>

          {/* Nutritional Info */}
          {product.nutritionalInfo && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Nutritional Information
              </ThemedText>
              <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
                <View className="flex-row justify-between items-center mb-2">
                  <ThemedText>Calories</ThemedText>
                  <ThemedText className="font-medium">
                    {product.nutritionalInfo.calories}
                  </ThemedText>
                </View>
                <View className="flex-row justify-between items-center mb-2">
                  <ThemedText>Protein</ThemedText>
                  <ThemedText className="font-medium">
                    {product.nutritionalInfo.protein}
                  </ThemedText>
                </View>
                <View className="flex-row justify-between items-center mb-2">
                  <ThemedText>Carbohydrates</ThemedText>
                  <ThemedText className="font-medium">
                    {product.nutritionalInfo.carbs}
                  </ThemedText>
                </View>
                <View className="flex-row justify-between items-center">
                  <ThemedText>Fat</ThemedText>
                  <ThemedText className="font-medium">
                    {product.nutritionalInfo.fat}
                  </ThemedText>
                </View>
              </ThemedView>
            </View>
          )}

          {/* Allergens */}
          {product.allergens && product.allergens.length > 0 && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Allergen Information
              </ThemedText>
              <View className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="warning-outline" size={20} color="#F97316" />
                  <ThemedText className="ml-2 font-medium text-orange-600 dark:text-orange-400">
                    Contains Allergens
                  </ThemedText>
                </View>
                {product.allergens.map((allergen, index) => (
                  <ThemedText
                    key={index}
                    className="text-orange-600 dark:text-orange-400 text-sm"
                  >
                    • {allergen}
                  </ThemedText>
                ))}
              </View>
            </View>
          )}

          {/* Preparation Time */}
          <View className="mb-6">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <ThemedText className="ml-2 font-medium">
                Preparation Time: {product.preparationTime}
              </ThemedText>
            </View>
          </View>

          {/* Recent Reviews */}
          <View className="mb-8">
            <ThemedText type="subtitle" className="mb-4">
              Recent Reviews
            </ThemedText>
            {product.recentReviews.map((review) => (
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
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
        <View className="flex-row" style={{ gap: 12 }}>
          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={!product.inStock}
            className={`flex-1 border py-4 rounded-2xl ${
              product.inStock
                ? "border-primary-500"
                : "border-gray-300 dark:border-gray-600"
            }`}
            activeOpacity={0.8}
          >
            <ThemedText
              className={`text-center font-semibold ${
                product.inStock ? "" : "opacity-50"
              }`}
              style={{ color: product.inStock ? colors.primary : colors.text }}
            >
              Add to Cart • ₹{totalPrice}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleOrderNow}
            disabled={!product.inStock}
            className={`flex-1 py-4 rounded-2xl ${
              product.inStock
                ? "bg-primary-500"
                : "bg-gray-300 dark:bg-gray-600"
            }`}
            activeOpacity={0.8}
          >
            <ThemedText
              className={`text-center font-semibold ${
                product.inStock ? "text-white" : "text-gray-500"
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
