import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import {
  useProductInCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Product, ProductWithStore } from "@/models/productsModels";
import {
  getEffectiveDiscountPercent,
  getEffectivePrice,
} from "@/utils/dealPricing";
import { showErrorToast } from "@/utils/toastUtils";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { FavoriteButton } from "./FavoriteButton";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";

const AUTO_SLIDE_INTERVAL_MS = 3000;
// Same max as the product detail page (no stock field in schema)
const MAX_QUANTITY = 95;

interface ProductCardProps {
  product: Product | ProductWithStore;
  onPress: (product: Product | ProductWithStore) => void;
  onAddToCart?: (product: Product | ProductWithStore) => void;
  /** True while an add-to-cart request is in flight anywhere on the screen */
  addToCartDisabled?: boolean;
  /** Id of the product being added, so only that card shows the spinner. */
  addingProductId?: string | null;
  index: number;
}

export function ProductCard({
  product,
  onPress,
  onAddToCart,
  addToCartDisabled = false,
  addingProductId = null,
}: ProductCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // Deal wins only when it actually lowers the permanent discounted price
  const deal = product.active_deal ?? null;
  const dealPrice = getEffectivePrice(
    product.price,
    product.discounted_price,
    deal
  );
  const showDealPrice =
    deal !== null && dealPrice < (product.discounted_price ?? product.price);
  const dealPercent = showDealPrice
    ? getEffectiveDiscountPercent(product.price, dealPrice)
    : 0;

  const { data: currentUser } = useCurrentUser();
  const userId = currentUser?.user?.user_id;

  // Check if this specific product is in cart
  const {
    isInCart,
    cartItemId,
    quantity: cartQuantity,
  } = useProductInCart(userId, product.id);

  // Cart item mutations for the quantity stepper
  const removeFromCart = useRemoveCartItem();
  const updateCartItem = useUpdateCartItem();

  const images =
    product.product_images && product.product_images.length > 0
      ? product.product_images
      : [];

  // Image carousel with auto-slide
  const [cardWidth, setCardWidth] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const carouselRef = useRef<FlatList>(null);

  useEffect(() => {
    if (images.length <= 1 || cardWidth === 0) return;

    const interval = setInterval(() => {
      setActiveImageIndex((prev) => {
        const next = (prev + 1) % images.length;
        carouselRef.current?.scrollToOffset({
          offset: next * cardWidth,
          animated: true,
        });
        return next;
      });
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [images.length, cardWidth]);

  const handleCartAction = () => {
    if (addToCartDisabled) return;

    if (isInCart && cartItemId) {
      // Remove from cart
      removeFromCart.mutate(cartItemId);
    } else if (onAddToCart) {
      // Add to cart
      onAddToCart(product);
    }
  };

  const handleIncreaseQuantity = async () => {
    if (!cartItemId || addToCartDisabled || cartQuantity >= MAX_QUANTITY)
      return;

    try {
      await updateCartItem.mutateAsync({
        itemId: cartItemId,
        request: { quantity: cartQuantity + 1 },
      });
    } catch (error) {
      console.error("Error updating cart:", error);
      showErrorToast("Error", "Failed to update quantity");
    }
  };

  const handleDecreaseQuantity = () => {
    if (!cartItemId || addToCartDisabled) return;

    if (cartQuantity <= 1) {
      // Removing the last item takes it out of the cart
      removeFromCart.mutate(cartItemId);
    } else {
      updateCartItem.mutate(
        { itemId: cartItemId, request: { quantity: cartQuantity - 1 } },
        {
          onError: (error) => {
            console.error("Error updating cart:", error);
            showErrorToast("Error", "Failed to update quantity");
          },
        }
      );
    }
  };

  const cartBusy =
    removeFromCart.isPending || updateCartItem.isPending || addToCartDisabled;
  const hasRating =
    typeof product.average_rating === "number" &&
    (product as Product).average_rating > 0;

  return (
    <View className="flex-1">
      <TouchableOpacity
        onPress={() => onPress(product)}
        className="mb-4"
        activeOpacity={0.8}
      >
        <ThemedView className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Product Image Carousel */}
          <View
            className="relative"
            onLayout={(e) => setCardWidth(e.nativeEvent.layout.width)}
          >
            {images.length === 0 ? (
              <Image
                source={require("@/assets/images/placeholder.png")}
                style={{ width: cardWidth || "100%", height: 140 }}
                contentFit="cover"
              />
            ) : (
              <FlatList
                ref={carouselRef}
                data={images}
                keyExtractor={(_, i) => `${product.id}-image-${i}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEnabled={images.length > 1}
                onMomentumScrollEnd={(e) => {
                  if (cardWidth > 0) {
                    setActiveImageIndex(
                      Math.round(e.nativeEvent.contentOffset.x / cardWidth)
                    );
                  }
                }}
                renderItem={({ item }) => (
                  <OptimizedImage
                    source={{ uri: item }}
                    style={{ width: cardWidth || "100%", height: 140 }}
                    contentFit="cover"
                    optimization={{
                      width: 400,
                      height: 300,
                      quality: 0.8,
                      format: "jpeg",
                    }}
                  />
                )}
              />
            )}

            {/* Carousel Dots */}
            {images.length > 1 && (
              <View
                pointerEvents="none"
                className="absolute bottom-2 left-0 right-0 flex-row justify-center"
                style={{ gap: 4 }}
              >
                {images.map((_, dotIndex) => (
                  <View
                    key={dotIndex}
                    className="rounded-full"
                    style={{
                      width: dotIndex === activeImageIndex ? 12 : 5,
                      height: 5,
                      backgroundColor:
                        dotIndex === activeImageIndex
                          ? "#FFFFFF"
                          : "rgba(255,255,255,0.5)",
                    }}
                  />
                ))}
              </View>
            )}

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
              <Text className="text-white text-xs font-medium">
                {product.is_available ? "In Stock" : "Out of Stock"}
              </Text>
            </View>

            {/* Rating - explicit white text so it stays readable in light mode */}
            {hasRating && (
              <View className="absolute bottom-2 left-2 flex-row items-center bg-black/50 px-2 py-1 rounded-full">
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text className="text-white text-xs ml-1 font-medium">
                  {(product as Product).average_rating.toFixed(1)}
                </Text>
              </View>
            )}
          </View>

          {/* Product Info */}
          <View className="p-3">
            <ThemedText
              type="defaultSemiBold"
              className="text-sm mb-1"
              numberOfLines={1}
            >
              {product.name}
            </ThemedText>

            <ThemedText className="text-xs opacity-60 mb-2" numberOfLines={1}>
              by {(product as ProductWithStore).store?.name || "Store"}
            </ThemedText>

            <View className="flex-row items-center justify-between">
              {showDealPrice ? (
                <View className="flex-row items-center flex-1">
                  {/* <ThemedText className="text-sm line-through opacity-60 mr-2">
                    ₹{product.price}
                  </ThemedText> */}
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: colors.primary }}
                    numberOfLines={1}
                  >
                    ₹{dealPrice}
                  </ThemedText>
                  {/* <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                    <Text className="text-green-600 text-xs font-medium">
                      {dealPercent}% OFF
                    </Text>
                  </View> */}
                </View>
              ) : (
                <ThemedText
                  type="defaultSemiBold"
                  className="flex-1"
                  style={{ color: colors.primary }}
                  numberOfLines={1}
                >
                  ₹{product.discounted_price ?? product.price}
                </ThemedText>
              )}

              {onAddToCart &&
                product.is_available &&
                (isInCart ? (
                  // Quantity stepper (mirrors the product details page)
                  <View
                    className="ml-2 flex-row items-center rounded-full border"
                    style={{ borderColor: colors.primary }}
                  >
                    <TouchableOpacity
                      onPress={handleDecreaseQuantity}
                      className="p-1"
                      activeOpacity={0.7}
                      disabled={cartBusy}
                    >
                      {cartBusy ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.primary}
                        />
                      ) : (
                        <Ionicons
                          name="remove"
                          size={14}
                          color={colors.primary}
                        />
                      )}
                    </TouchableOpacity>

                    <Text
                      className="min-w-[16px] text-center text-sm font-semibold"
                      style={{ color: colors.primary }}
                    >
                      {cartQuantity}
                    </Text>

                    <TouchableOpacity
                      onPress={handleIncreaseQuantity}
                      className="p-1"
                      activeOpacity={0.7}
                      disabled={cartBusy || cartQuantity >= MAX_QUANTITY}
                    >
                      <Ionicons name="add" size={14} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  // Cart icon button
                  <TouchableOpacity
                    onPress={handleCartAction}
                    className="ml-2 rounded-full p-2"
                    style={{ backgroundColor: colors.primary + "15" }}
                    activeOpacity={0.8}
                    disabled={addToCartDisabled}
                  >
                    {addingProductId === product.id ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <Ionicons
                        name="cart-outline"
                        size={18}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                ))}
            </View>
          </View>
        </ThemedView>
      </TouchableOpacity>
    </View>
  );
}
