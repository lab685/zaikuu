import type { ReviewEligibility } from "@/api/reviews/IReviewsClient";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ReviewModal } from "@/components/ReviewModal";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import {
  ListSkeleton,
  ReviewCardSkeleton,
} from "@/components/ui/Skeleton/ListSkeletons";
import { Colors } from "@/constants/Colors";
import {
  useAddToCart,
  useCurrentUser,
  useProduct,
  useProductInCart,
  useUpdateCartItem,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useCreateReview,
  useProductReviews,
  useReviewEligibility,
} from "@/hooks/useReviews";
import { ProductCustomization, Review } from "@/models/productsModels";
import { getProductCategoryLabel } from "@/utils/commonUtils";
import {
  getEffectiveDiscountPercent,
  getEffectivePrice,
} from "@/utils/dealPricing";
import {
  showErrorToast,
  showInfoToast,
  showSuccessToast,
} from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

// No stock field in schema; 95 is the established max quantity
const MAX_QUANTITY = 95;

// Reviews embed the buyer's profile via profiles!reviews_buyer_id_fkey
interface ProductReview extends Review {
  buyer?: {
    first_name?: string;
    last_name?: string;
    profile_image?: string;
  } | null;
}

export default function ProductDetailScreen() {
  const { id, cartItemId, cartItemQuantity, cartItemCustomizations } =
    useLocalSearchParams();
  const productId = Array.isArray(id) ? id[0] : id;
  const paramValue = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : (value ?? "");
  // Only set when opened from the cart. Editing then updates that line item
  // rather than adding a duplicate for the same product.
  const sourceCartItemId = paramValue(cartItemId);
  const savedQuantity = parseInt(paramValue(cartItemQuantity) || "1", 10) || 1;
  const savedCustomizations = paramValue(cartItemCustomizations)
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const {
    data: productData,
    isLoading: isLoadingProduct,
    isError: isErrorProduct,
    refetch: refetchProduct,
  } = useProduct(productId);

  // Recent reviews straight from the reviews table
  const { data: recentReviewsData, isLoading: isLoadingReviews } =
    useProductReviews(productId ?? "", 5);
  const recentReviews = (recentReviewsData ?? []) as ProductReview[];

  const { data: reviewEligibility, refetch: refetchEligibility } =
    useReviewEligibility(user?.user_id, productId);
  const { mutateAsync: createReview, isPending: isSubmittingReview } =
    useCreateReview();

  const { mutateAsync: addToCart, isPending: isAddingToCart } = useAddToCart();

  const [quantity, setQuantity] = useState(savedQuantity);
  // String state lets the input hold empty/partial values while typing
  const [quantityInput, setQuantityInput] = useState(String(savedQuantity));
  const [selectedCustomizations, setSelectedCustomizations] =
    useState<string[]>(savedCustomizations);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewTarget, setReviewTarget] = useState<ReviewEligibility | null>(
    null
  );

  // In-cart state - replaces the add button with "View Cart" when present
  const { isInCart } = useProductInCart(user?.user_id, productId);

  const commitQuantity = (value: number) => {
    const clamped = Math.min(MAX_QUANTITY, Math.max(1, value));
    setQuantity(clamped);
    setQuantityInput(String(clamped));
  };

  const handleQuantityChange = (text: string) => {
    const digits = text.replace(/[^0-9]/g, "");
    setQuantityInput(digits);
    if (digits) {
      setQuantity(Math.min(MAX_QUANTITY, parseInt(digits, 10)));
    }
  };

  const handleQuantityBlur = () => {
    commitQuantity(parseInt(quantityInput, 10) || 1);
  };

  const { mutateAsync: updateCartItem, isPending: isSavingChanges } =
    useUpdateCartItem();

  const hasUnsavedChanges =
    !!sourceCartItemId &&
    (quantity !== savedQuantity ||
      selectedCustomizations.join(", ") !== savedCustomizations.join(", "));

  const persistChanges = useCallback(async () => {
    if (!sourceCartItemId) return;
    await updateCartItem({
      itemId: sourceCartItemId,
      request: {
        quantity,
        // Must be "" and never undefined once the list is emptied: supabase
        // drops undefined keys from .update(), so undefined would leave the
        // previous value in place instead of clearing it.
        special_instructions: selectedCustomizations.join(", "),
      },
    });
  }, [sourceCartItemId, quantity, selectedCustomizations, updateCartItem]);

  const navigation = useNavigation();
  // Flipped right after a successful save so leaving does not re-prompt.
  const savedFromFooterRef = useRef(false);

  const handleSaveFromFooter = async () => {
    try {
      await persistChanges();
      savedFromFooterRef.current = true;
      showSuccessToast("Saved", "Cart item updated");
      router.back();
    } catch {
      showErrorToast("Error", "Failed to update cart item");
    }
  };

  // Header back, Android back and swipe-dismiss all pass through
  // beforeRemove, so the prompt cannot be skipped and edits lost silently.
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const unsubscribe = navigation.addListener("beforeRemove", (e: any) => {
      if (savedFromFooterRef.current) {
        savedFromFooterRef.current = false;
        return;
      }

      e.preventDefault();
      Alert.alert("Save changes?", "Update this item in your cart?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => navigation.dispatch(e.data.action),
        },
        {
          text: "Save",
          onPress: async () => {
            try {
              await persistChanges();
              showSuccessToast("Saved", "Cart item updated");
              navigation.dispatch(e.data.action);
            } catch {
              showErrorToast("Error", "Failed to update cart item");
            }
          },
        },
      ]);
    });

    return unsubscribe;
  }, [navigation, hasUnsavedChanges, persistChanges]);

  const handleAddToCart = async () => {
    if (!user?.user_id) {
      showInfoToast(
        "Login Required",
        "Please log in to add items to your cart"
      );
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!productData || isAddingToCart) {
      return;
    }

    if (!productData.is_available) {
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    try {
      await addToCart({
        userId: user.user_id,
        storeId: productData.store_id,
        request: {
          product_id: productId!,
          quantity: quantity,
          special_instructions: selectedCustomizations.join(", ") || undefined,
        },
      });
      showSuccessToast(
        "Success",
        `${quantity}x ${productData.name} added to cart!`
      );
    } catch (error) {
      console.error("Error adding to cart:", error);
      showErrorToast("Error", "Failed to add item to cart. Please try again.");
    }
  };

  const handleOrderNow = async () => {
    if (!user?.user_id) {
      showInfoToast("Login Required", "Please log in to place an order");
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!productData || isAddingToCart) {
      return;
    }

    if (!productData.is_available) {
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    try {
      await addToCart({
        userId: user.user_id,
        storeId: productData.store_id,
        request: {
          product_id: productId!,
          quantity: quantity,
          special_instructions: selectedCustomizations.join(", ") || undefined,
        },
      });

      router.push("/cart");
    } catch (error) {
      console.error("Error ordering:", error);
      showErrorToast("Error", "Failed to add item to cart. Please try again.");
    }
  };

  const handleViewVendor = () => {
    if (productData?.store_id) {
      router.push(`/vendor/${productData.store_id}`);
    }
  };

  const handleWriteReview = async () => {
    const { data } = await refetchEligibility();
    if (!data?.canReview) {
      showInfoToast(
        "Not Eligible",
        "You can review after your first delivered order"
      );
      return;
    }
    setReviewTarget(data);
    setReviewRating(null);
    setReviewText("");
    setShowReviewModal(true);
  };

  const handleSubmitReview = async () => {
    if (!user?.user_id || !productId || !reviewTarget?.orderId) return;
    if (reviewRating === null) {
      showErrorToast("Rating Required", "Please select a rating from 0 to 10");
      return;
    }
    try {
      await createReview({
        buyerId: user.user_id,
        review: {
          order_id: reviewTarget.orderId,
          product_id: productId,
          rating: reviewRating,
          review_text: reviewText.trim() || undefined,
        },
      });
      showSuccessToast("Success", "Review submitted successfully!");
      setShowReviewModal(false);
      setReviewRating(null);
      setReviewText("");
      setReviewTarget(null);
    } catch (error: any) {
      if (error?.message?.includes("duplicate key")) {
        showErrorToast(
          "Already Reviewed",
          "You have already reviewed this product"
        );
      } else {
        showErrorToast("Error", error?.message || "Failed to submit review");
      }
    }
  };

  const toggleCustomization = (customizationName: string) => {
    setSelectedCustomizations((prev) =>
      prev.includes(customizationName)
        ? prev.filter((c) => c !== customizationName)
        : [...prev, customizationName]
    );
  };

  const customizations = useMemo(
    () => (productData?.customizations ?? []) as ProductCustomization[],
    [productData?.customizations]
  );

  if (isLoadingProduct) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <ScrollView showsVerticalScrollIndicator={false}>
            <Shimmer width="100%" height={height * 0.4} borderRadius={0} />
            <View className="px-4 py-6 gap-3">
              <Shimmer width="60%" height={28} />
              <Shimmer width="45%" height={14} />
              <Shimmer width="55%" height={12} />
              <View className="flex-row justify-between items-start mt-2">
                <Shimmer width={100} height={32} />
                <Shimmer width={80} height={20} borderRadius={999} />
              </View>
            </View>
            <View className="px-4 pb-8">
              <ListSkeleton
                itemCount={3}
                renderItem={() => <ReviewCardSkeleton />}
              />
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (isErrorProduct || !productData) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1 justify-center items-center px-8">
          <Ionicons
            name="alert-circle-outline"
            size={64}
            color={colors.text}
            style={{ opacity: 0.3 }}
          />
          <ThemedText className="text-center opacity-70 mb-6 mt-4">
            Failed to load this product. It may no longer be available.
          </ThemedText>
          <View className="flex-row" style={{ gap: 12 }}>
            <TouchableOpacity
              onPress={() => refetchProduct()}
              className="px-6 py-3 rounded-2xl"
              style={{ backgroundColor: colors.primary }}
              activeOpacity={0.8}
            >
              <ThemedText className="text-white font-semibold">
                Retry
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.back()}
              className="px-6 py-3 rounded-2xl border"
              style={{ borderColor: colors.border }}
              activeOpacity={0.8}
            >
              <ThemedText>Go Back</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // Same lowest-price-wins math as the price block below, so "Total" and
  // the add-to-cart button can never disagree with the displayed price
  const deal = productData.active_deal ?? null;
  const dealPrice = getEffectivePrice(
    productData.price,
    productData.discounted_price,
    deal
  );
  const showDealPrice =
    deal !== null &&
    dealPrice < (productData.discounted_price ?? productData.price);
  const dealPercent = showDealPrice
    ? getEffectiveDiscountPercent(productData.price, dealPrice)
    : 0;

  const finalPrice = dealPrice;

  const customizationTotal = customizations
    .filter((c) => selectedCustomizations.includes(c.name))
    .reduce((sum, c) => sum + (c.price ?? 0), 0);

  const totalPrice = ((finalPrice ?? 0) + customizationTotal) * quantity;

  const productImages =
    productData.product_images && productData.product_images.length > 0
      ? productData.product_images
      : [];

  const hasRating =
    typeof productData.average_rating === "number" &&
    productData.average_rating > 0;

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
              // Clamp in case of overscroll bounce
              setCurrentImageIndex(Math.min(index, productImages.length - 1));
            }}
          >
            {productImages.length === 0 ? (
              <Image
                source={require("@/assets/images/placeholder.png")}
                style={{ width, height: height * 0.4 }}
                contentFit="cover"
              />
            ) : (
              productImages.map((image, index) => (
                <Image
                  key={`${productData.id}-image-${index}`}
                  source={{ uri: image }}
                  style={{ width, height: height * 0.4 }}
                  contentFit="cover"
                />
              ))
            )}
          </ScrollView>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-12 left-4 bg-black/50 p-3 rounded-full z-10"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          {/* Favorite Button */}
          <View className="absolute top-12 right-4 bg-black/50 rounded-full z-10">
            <FavoriteButton
              productId={productId}
              size={24}
              iconColor="white"
              activeColor="#EF4444"
            />
          </View>

          {/* Stock Status */}
          <View
            className={`absolute bottom-4 right-4 px-3 py-2 rounded-full ${
              productData.is_available ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white font-medium">
              {productData.is_available ? "In Stock" : "Out of Stock"}
            </ThemedText>
          </View>

          {/* Discount Badge - ternary so a 0 discount never renders as text */}
          {(productData.discount_percentage || showDealPrice) &&
          (productData.discount_percentage > 0 || dealPercent > 0) ? (
            <View className="absolute bottom-4 left-4 bg-orange-500 px-3 py-2 rounded-full">
              <ThemedText className="text-white font-medium">
                {showDealPrice ? dealPercent : productData.discount_percentage}%
                OFF
              </ThemedText>
            </View>
          ) : null}

          {/* Image Indicators */}
          {productImages.length > 1 && (
            <View className="absolute bottom-16 left-0 right-0 flex-row justify-center">
              {productImages.map((_, index) => (
                <View
                  key={`dot-${index}`}
                  className={`w-2 h-2 rounded-full mx-1 ${
                    index === currentImageIndex ? "bg-white" : "bg-white/50"
                  }`}
                />
              ))}
            </View>
          )}
        </View>

        {/* Product Info */}
        <View className="px-4 py-6">
          {/* Title and Price */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1">
              <ThemedText type="title" className="mb-2">
                {productData.name}
              </ThemedText>
              <TouchableOpacity onPress={handleViewVendor}>
                <ThemedText
                  className="opacity-70 mb-2"
                  style={{ color: colors.primary }}
                >
                  by {productData.store?.name} →
                </ThemedText>
              </TouchableOpacity>
              <ThemedText className="text-sm opacity-60">
                {getProductCategoryLabel(productData.category)}
                {productData.store?.address
                  ? ` • ${productData.store.address}`
                  : ""}
              </ThemedText>
            </View>

            <View className="items-end">
              {showDealPrice ? (
                <View className="items-end">
                  <ThemedText className="text-sm line-through opacity-60">
                    ₹{productData.price}
                  </ThemedText>
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    ₹{dealPrice}
                  </ThemedText>
                  <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded mt-1">
                    <Text className="text-green-600 text-xs font-medium">
                      {dealPercent}% OFF
                    </Text>
                  </View>
                </View>
              ) : productData.discount_percentage &&
                productData.discount_percentage > 0 ? (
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
                  ₹{productData.price}
                </ThemedText>
              )}
            </View>
          </View>

          {/* Rating and Reviews */}
          <View className="flex-row items-center mb-6">
            {hasRating && (
              <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full mr-4">
                <Ionicons name="star" size={16} color={colors.primary} />
                <ThemedText
                  className="font-medium ml-1"
                  style={{ color: colors.primary }}
                >
                  {productData.average_rating.toFixed(1)}
                </ThemedText>
              </View>
            )}
            <ThemedText className="opacity-70">
              {productData.total_reviews} reviews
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
                  onPress={() => commitQuantity(quantity - 1)}
                  className="p-3"
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </TouchableOpacity>

                <TextInput
                  value={quantityInput}
                  onChangeText={handleQuantityChange}
                  onBlur={handleQuantityBlur}
                  onSubmitEditing={handleQuantityBlur}
                  keyboardType="numeric"
                  returnKeyType="done"
                  maxLength={3}
                  className="w-16 py-0 text-center font-medium text-lg"
                  style={{ color: colors.text }}
                />

                <TouchableOpacity
                  onPress={() => commitQuantity(quantity + 1)}
                  className="p-3"
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <ThemedText className="ml-4 opacity-70">
                Total: ₹{totalPrice.toFixed(2)}
              </ThemedText>
            </View>
          </View>

          {/* Customizations */}
          {customizations.length > 0 && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Customizations (Optional)
              </ThemedText>
              <View className="flex-row flex-wrap">
                {customizations.map((customization, index) => {
                  const isSelected = selectedCustomizations.includes(
                    customization.name
                  );
                  return (
                    <TouchableOpacity
                      key={`custom-${index}`}
                      onPress={() => toggleCustomization(customization.name)}
                      className={`px-4 py-2 rounded-full mr-2 mb-2 border ${
                        isSelected
                          ? "bg-primary-500 border-primary-500"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      <ThemedText
                        className={`text-sm ${
                          isSelected ? "text-white" : "opacity-70"
                        }`}
                      >
                        {customization.name}
                        {customization.price
                          ? ` (+₹${customization.price})`
                          : ""}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Description */}
          {productData.description ? (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Description
              </ThemedText>
              <ThemedText className="opacity-80 leading-6">
                {productData.description}
              </ThemedText>
            </View>
          ) : null}

          {/* Ingredients */}
          {productData.ingredients && productData.ingredients.length > 0 && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Ingredients
              </ThemedText>
              <View className="flex-row flex-wrap">
                {productData.ingredients.map((ingredient, index) => (
                  <View
                    key={`ingredient-${index}`}
                    className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-full mr-2 mb-2"
                  >
                    <ThemedText className="text-sm">{ingredient}</ThemedText>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Nutritional Info */}
          {productData.nutritional_info && (
            <View className="mb-6">
              <ThemedText type="subtitle" className="mb-3">
                Nutritional Information
              </ThemedText>
              <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
                {productData.nutritional_info.calories !== undefined && (
                  <View className="flex-row justify-between items-center mb-2">
                    <ThemedText>Calories</ThemedText>
                    <ThemedText className="font-medium">
                      {productData.nutritional_info.calories}
                    </ThemedText>
                  </View>
                )}
                {productData.nutritional_info.protein && (
                  <View className="flex-row justify-between items-center mb-2">
                    <ThemedText>Protein</ThemedText>
                    <ThemedText className="font-medium">
                      {productData.nutritional_info.protein}
                    </ThemedText>
                  </View>
                )}
                {productData.nutritional_info.carbs && (
                  <View className="flex-row justify-between items-center mb-2">
                    <ThemedText>Carbohydrates</ThemedText>
                    <ThemedText className="font-medium">
                      {productData.nutritional_info.carbs}
                    </ThemedText>
                  </View>
                )}
                {productData.nutritional_info.fat && (
                  <View className="flex-row justify-between items-center">
                    <ThemedText>Fat</ThemedText>
                    <ThemedText className="font-medium">
                      {productData.nutritional_info.fat}
                    </ThemedText>
                  </View>
                )}
              </ThemedView>
            </View>
          )}

          {/* Allergens */}
          {productData.allergens && productData.allergens.length > 0 && (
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
                {productData.allergens.map((allergen, index) => (
                  <ThemedText
                    key={`allergen-${index}`}
                    className="text-orange-600 dark:text-orange-400 text-sm"
                  >
                    • {allergen}
                  </ThemedText>
                ))}
              </View>
            </View>
          )}

          {/* Preparation Time */}
          {productData.preparation_time && (
            <View className="mb-6">
              <View className="flex-row items-center">
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={colors.primary}
                />
                <ThemedText className="ml-2 font-medium">
                  Preparation Time: {productData.preparation_time}
                </ThemedText>
              </View>
            </View>
          )}

          {/* Recent Reviews */}
          <View className="mb-8">
            <View className="flex-row items-center justify-between mb-4">
              <ThemedText type="subtitle">Recent Reviews</ThemedText>
              {user?.user_id ? (
                reviewEligibility?.hasReviewed ? (
                  <ThemedText className="text-xs opacity-60">
                    You reviewed this product
                  </ThemedText>
                ) : (
                  <TouchableOpacity
                    onPress={handleWriteReview}
                    activeOpacity={0.8}
                    className="px-3 py-1.5 rounded-full border border-primary-500"
                  >
                    <ThemedText
                      className="text-sm font-medium"
                      style={{ color: colors.primary }}
                    >
                      Write a Review
                    </ThemedText>
                  </TouchableOpacity>
                )
              ) : null}
            </View>
            {isLoadingReviews ? (
              <ListSkeleton
                itemCount={2}
                renderItem={() => <ReviewCardSkeleton />}
              />
            ) : recentReviews.length === 0 ? (
              <ThemedText className="opacity-60">
                No reviews yet. Be the first to review this product!
              </ThemedText>
            ) : (
              recentReviews.map((review) => {
                const buyerName =
                  [review.buyer?.first_name, review.buyer?.last_name]
                    .filter(Boolean)
                    .join(" ") || "Anonymous";

                return (
                  <ThemedView
                    key={review.id}
                    className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-3"
                  >
                    <View className="flex-row justify-between items-start mb-2">
                      <View className="flex-row items-center flex-1 mr-2">
                        <ThemedText type="defaultSemiBold" numberOfLines={1}>
                          {buyerName}
                        </ThemedText>
                        {review.is_verified_purchase ? (
                          <View className="flex-row items-center bg-green-100 dark:bg-green-900/40 px-2 py-0.5 rounded-full ml-2">
                            <Ionicons
                              name="checkmark-circle"
                              size={12}
                              color="#22C55E"
                            />
                            <ThemedText className="text-xs font-medium ml-1 text-green-600 dark:text-green-400">
                              Verified Purchase
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>
                      <View className="flex-row items-center">
                        <Ionicons name="star" size={14} color="#FFC107" />
                        <ThemedText className="ml-1 text-sm font-medium">
                          {(review.rating / 2).toFixed(1)}
                        </ThemedText>
                      </View>
                    </View>
                    {review.review_text ? (
                      <ThemedText className="opacity-80 mb-2">
                        {review.review_text}
                      </ThemedText>
                    ) : null}
                    <ThemedText className="text-xs opacity-60">
                      {new Date(review.created_at).toLocaleDateString()}
                    </ThemedText>
                  </ThemedView>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      <ReviewModal
        visible={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        onSubmit={handleSubmitReview}
        rating={reviewRating}
        setRating={setReviewRating}
        reviewText={reviewText}
        setReviewText={setReviewText}
        isSubmitting={isSubmittingReview}
        isEditing={false}
        product={
          productData
            ? { id: productData.id, name: productData.name }
            : undefined
        }
        orderId={reviewTarget?.orderId}
        verified={reviewTarget?.verified}
      />

      {/* Bottom Action Buttons */}
      <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
        {sourceCartItemId ? (
          // Opened from the cart: save the diff instead of re-ordering.
          <TouchableOpacity
            onPress={handleSaveFromFooter}
            disabled={!hasUnsavedChanges || isSavingChanges}
            className={`py-4 rounded-2xl justify-center items-center ${
              hasUnsavedChanges
                ? "bg-primary-500"
                : "bg-gray-300 dark:bg-gray-600"
            }`}
            activeOpacity={0.8}
          >
            {isSavingChanges ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <ThemedText
                className={`text-center font-semibold ${
                  hasUnsavedChanges ? "text-white" : "text-gray-500"
                }`}
              >
                Update Cart
              </ThemedText>
            )}
          </TouchableOpacity>
        ) : (
          <View className="flex-row" style={{ gap: 12 }}>
            {isInCart ? (
              // Already in cart - offer navigation instead of re-adding
              <TouchableOpacity
                onPress={() => router.push("/cart")}
                disabled={!productData.is_available}
                className="flex-1 border py-4 rounded-2xl items-center"
                style={{ borderColor: colors.primary }}
                activeOpacity={0.8}
              >
                <ThemedText
                  className="text-center font-semibold"
                  style={{ color: colors.primary }}
                >
                  View Cart
                </ThemedText>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleAddToCart}
                disabled={!productData.is_available || isAddingToCart}
                className={`flex-1 border py-4 rounded-2xl ${
                  productData.is_available
                    ? "border-primary-500"
                    : "border-gray-300 dark:border-gray-600"
                }`}
                activeOpacity={0.8}
              >
                {isAddingToCart ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <ThemedText
                    className={`text-center font-semibold ${
                      productData.is_available ? "" : "opacity-50"
                    }`}
                    style={{
                      color: productData.is_available
                        ? colors.primary
                        : colors.text,
                    }}
                  >
                    Add to Cart • ₹{totalPrice.toFixed(2)}
                  </ThemedText>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleOrderNow}
              disabled={!productData.is_available || isAddingToCart}
              className={`flex-1 py-4 rounded-2xl justify-center items-center ${
                productData.is_available
                  ? "bg-primary-500"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
              activeOpacity={0.8}
            >
              {isAddingToCart ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <ThemedText
                  className={`text-center font-semibold ${
                    productData.is_available ? "text-white" : "text-gray-500"
                  }`}
                >
                  Order Now
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ThemedView>
  );
}
