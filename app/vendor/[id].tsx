import { FavoriteButton } from "@/components/FavoriteButton";
import { ReviewModal } from "@/components/ReviewModal";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { getProductCategoryText } from "@/helpers/product";
import { useCurrentUser } from "@/hooks";
import {
  useCart,
  useQuickAddToCart,
  useRemoveCartItem,
  useUpdateCartItem,
  useUserCarts,
} from "@/hooks/useCart";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useProductsByStore } from "@/hooks/useProducts";
import {
  useCreateReview,
  useStoreReviews,
  useUpdateReview,
} from "@/hooks/useReviews";
import { useStore } from "@/hooks/useStores";
import { StoreCategoryLabels } from "@/models";
import { Product } from "@/models/productsModels";
import {
  showErrorToast,
  showInfoToast,
  showSuccessToast,
} from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Linking,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  // Fetch store details and products
  const {
    data: store,
    isLoading: isLoadingStore,
    error: storeError,
  } = useStore(id || "", user?.user_id);
  const {
    data: products,
    isLoading: isLoadingProducts,
    error: productsError,
  } = useProductsByStore(id || "");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);

  // Refs for scrolling
  const scrollViewRef = useRef<ScrollView>(null);
  const reviewsSectionRef = useRef<View>(null);

  // Fetch store reviews
  const { data: storeReviews, isLoading: isLoadingReviews } = useStoreReviews(
    id || ""
  );

  // Create review mutation
  const createReviewMutation = useCreateReview();
  const updateReviewMutation = useUpdateReview();

  // Cart mutations
  const quickAddToCartMutation = useQuickAddToCart();
  const updateCartItemMutation = useUpdateCartItem();
  const removeCartItemMutation = useRemoveCartItem();

  // Fetch user's carts
  const { data: userCartsData } = useUserCarts(user?.user_id);

  // Find cart for this store
  const storeCartId = useMemo(() => {
    if (!userCartsData?.active_carts || !id) return undefined;
    const cart = userCartsData.active_carts.find(
      (cart: any) => cart.store_id === id
    );
    return cart?.cart_id;
  }, [userCartsData, id]);

  // Fetch full cart details with items
  const { data: storeCart } = useCart(storeCartId);

  // Find existing user review
  const userExistingReview = useMemo(() => {
    if (!storeReviews || !user) return null;
    return storeReviews.find((r: any) => r.buyer_id === user.user_id);
  }, [storeReviews, user]);

  // Display limited reviews by default
  const displayedReviews = useMemo(() => {
    if (!storeReviews) return [];
    return showAllReviews ? storeReviews : storeReviews.slice(0, 3);
  }, [storeReviews, showAllReviews]);

  // Map of product_id to cart item (with quantity and item_id)
  const productCartMap = useMemo(() => {
    const map = new Map<string, { itemId: string; quantity: number }>();
    if (!storeCart?.items) return map;

    storeCart.items.forEach((item: any) => {
      if (item.product_id) {
        map.set(item.product_id, {
          itemId: item.id,
          quantity: item.quantity,
        });
      }
    });

    return map;
  }, [storeCart]);

  // Get unique categories from products
  const categories = useMemo(() => {
    if (!products) return ["All"];
    const uniqueCategories = Array.from(
      new Set(products.map((p) => getProductCategoryText(p.category)))
    );
    return ["All", ...uniqueCategories.sort()];
  }, [products]);

  // Filter products by category
  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (selectedCategory === "All") return products;
    return products.filter(
      (p) => getProductCategoryText(p.category) === selectedCategory
    );
  }, [products, selectedCategory]);

  const handleAddToCart = async (product: Product) => {
    if (!user) {
      showInfoToast(
        "Login Required",
        "Please log in to add items to your cart"
      );
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (!product.is_available) {
      showInfoToast("Unavailable", "This item is currently unavailable");
      return;
    }

    try {
      await quickAddToCartMutation.mutateAsync({
        userId: user.user_id,
        request: {
          product_id: product.id,
          quantity: 1,
        },
      });

      showSuccessToast("Success", `${product.name} added to cart!`);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      showErrorToast(
        "Error",
        error?.message || "Failed to add item to cart. Please try again."
      );
    }
  };

  const handleIncreaseQuantity = async (
    cartItemId: string,
    currentQuantity: number
  ) => {
    try {
      await updateCartItemMutation.mutateAsync({
        itemId: cartItemId,
        request: {
          quantity: currentQuantity + 1,
        },
      });
    } catch (error: any) {
      console.error("Error updating cart:", error);
      showErrorToast("Error", "Failed to update quantity");
    }
  };

  const handleDecreaseQuantity = async (
    cartItemId: string,
    currentQuantity: number
  ) => {
    if (currentQuantity <= 1) {
      // Remove item from cart
      try {
        await removeCartItemMutation.mutateAsync(cartItemId);
      } catch (error: any) {
        console.error("Error removing from cart:", error);
        showErrorToast("Error", "Failed to remove item");
      }
    } else {
      // Decrease quantity
      try {
        await updateCartItemMutation.mutateAsync({
          itemId: cartItemId,
          request: {
            quantity: currentQuantity - 1,
          },
        });
      } catch (error: any) {
        console.error("Error updating cart:", error);
        showErrorToast("Error", "Failed to update quantity");
      }
    }
  };

  const handleCallVendor = () => {
    if (store?.owner?.phone_no) {
      Linking.openURL(`tel:${store.owner.phone_no}`);
    }
  };

  const handleViewCart = () => {
    router.push("/cart");
  };

  const handleSubmitReview = async () => {
    if (!user) {
      showInfoToast("Login Required", "Please log in to submit a review");
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    if (rating === null) {
      showErrorToast("Rating Required", "Please select a rating from 0 to 10");
      return;
    }

    if (rating < 0 || rating > 10) {
      showErrorToast("Invalid Rating", "Rating must be between 0 and 10");
      return;
    }

    try {
      if (editingReview) {
        // Update existing review
        await updateReviewMutation.mutateAsync({
          reviewId: editingReview.id,
          updates: {
            rating,
            review_text: reviewText.trim() || undefined,
          },
        });
      } else {
        // Create new review
        await createReviewMutation.mutateAsync({
          buyerId: user.user_id,
          review: {
            store_id: id,
            seller_id: store?.user_id || "",
            rating,
            review_text: reviewText.trim() || undefined,
          },
        });
      }

      showSuccessToast(
        "Success",
        editingReview
          ? "Review updated successfully!"
          : "Review submitted successfully!"
      );
      setShowReviewModal(false);
      setRating(null);
      setReviewText("");
      setEditingReview(null);
    } catch (error: any) {
      console.log("review submission error: ", error);
      const errorMessage = error.message || "Failed to submit review";
      if (
        errorMessage.includes("duplicate") ||
        errorMessage.includes("already reviewed")
      ) {
        showErrorToast(
          "Already Reviewed",
          "You have already reviewed this store. Please edit your existing review."
        );
      } else {
        showErrorToast("Error", errorMessage);
      }
    }
  };

  const handleOpenReviewModal = () => {
    if (userExistingReview) {
      // Edit existing review
      setEditingReview(userExistingReview);
      setRating(userExistingReview.rating);
      setReviewText(userExistingReview.review_text || "");
    } else {
      // Create new review
      setEditingReview(null);
      setRating(null);
      setReviewText("");
    }
    setShowReviewModal(true);
  };

  const handleScrollToReviews = () => {
    reviewsSectionRef.current?.measureLayout(
      scrollViewRef.current as any,
      (x, y) => {
        scrollViewRef.current?.scrollTo({ y, animated: true });
      },
      () => {}
    );
  };

  const renderProductItem = ({ item: product }: { item: Product }) => (
    <View className="mb-4">
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <View className="flex-row">
          <Image
            source={{
              uri:
                product.product_images && product.product_images.length > 0
                  ? product.product_images[0]
                  : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop",
            }}
            style={{ width: 100, height: 100 }}
            contentFit="cover"
          />

          <View className="flex-1 p-4">
            <View className="flex-row justify-between items-start mb-2">
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {product.name}
                </ThemedText>
                <ThemedText className="text-sm opacity-70 mb-2">
                  {product.description}
                </ThemedText>

                <View className="flex-row items-center">
                  {product.discount_percentage &&
                  product.discount_percentage > 0 ? (
                    <View className="flex-row items-center">
                      <ThemedText className="text-sm line-through mr-2 text-red-400 dark:text-red-500">
                        ₹{product.price}
                      </ThemedText>
                      <ThemedText
                        type="defaultSemiBold"
                        style={{ color: colors.primary }}
                      >
                        ₹{product.discounted_price}
                      </ThemedText>
                      <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2">
                        <ThemedText className="text-green-600 dark:text-green-400 text-xs font-medium">
                          {product.discount_percentage}% OFF
                        </ThemedText>
                      </View>
                    </View>
                  ) : (
                    <ThemedText
                      type="defaultSemiBold"
                      style={{ color: colors.primary }}
                    >
                      ₹{product.price}
                    </ThemedText>
                  )}
                </View>
              </View>

              {(() => {
                const cartItem = productCartMap.get(product.id);

                if (cartItem) {
                  // Show quantity controls
                  return (
                    <View className="flex-row items-center bg-primary-500 rounded-xl overflow-hidden">
                      <TouchableOpacity
                        onPress={() =>
                          handleDecreaseQuantity(
                            cartItem.itemId,
                            cartItem.quantity
                          )
                        }
                        className="px-3 py-2"
                      >
                        <Ionicons name="remove" size={18} color="white" />
                      </TouchableOpacity>
                      <ThemedText className="text-white font-semibold text-sm min-w-[24px] text-center">
                        {cartItem.quantity}
                      </ThemedText>
                      <TouchableOpacity
                        onPress={() =>
                          handleIncreaseQuantity(
                            cartItem.itemId,
                            cartItem.quantity
                          )
                        }
                        className="px-3 py-2"
                      >
                        <Ionicons name="add" size={18} color="white" />
                      </TouchableOpacity>
                    </View>
                  );
                }

                // Show Add button
                return (
                  <TouchableOpacity
                    onPress={() => handleAddToCart(product)}
                    disabled={!product.is_available}
                    className={`px-4 py-2 rounded-xl ${
                      product.is_available
                        ? "bg-primary-500"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`font-medium text-sm ${
                        product.is_available ? "text-white" : "text-gray-500"
                      }`}
                    >
                      {product.is_available ? "Add" : "N/A"}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })()}
            </View>

            {!product.is_available && (
              <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-lg">
                <ThemedText className="text-red-600 dark:text-red-400 text-xs">
                  Currently unavailable
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </View>
  );

  // Loading state
  if (isLoadingStore || isLoadingProducts) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <View className="absolute top-4 left-4 z-10">
            <TouchableOpacity
              onPress={() => router.back()}
              className="bg-black/50 p-3 rounded-full"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
          </View>
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText className="mt-4 opacity-70">
              Loading vendor details...
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // Error state
  if (storeError || productsError || !store) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <View className="absolute top-4 left-4 z-10">
            <TouchableOpacity
              onPress={() => router.back()}
              className="bg-black/50 p-3 rounded-full"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
          </View>
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
            <ThemedText type="subtitle" className="mt-4 mb-2 text-center">
              Failed to load vendor details
            </ThemedText>
            <ThemedText className="text-center opacity-70">
              {storeError?.message ||
                productsError?.message ||
                "Store not found"}
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const storeImages =
    store.store_images && store.store_images.length > 0
      ? store.store_images
      : [
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop",
        ];

  const isOpen = store.is_open || false;

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
          {/* Header with Images */}
          <View className="relative">
            <FlatList
              data={storeImages}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / width
                );
                setCurrentImageIndex(index);
              }}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={{ width, height: 250 }}
                  contentFit="cover"
                />
              )}
              keyExtractor={(item, index) => index.toString()}
            />

            {/* Back Button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="absolute top-4 left-4 bg-black/50 p-3 rounded-full z-10"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            {/* Favorite Button */}
            <View className="absolute top-4 right-4 bg-black/50 rounded-full z-10">
              <FavoriteButton
                storeId={id}
                size={24}
                iconColor="white"
                activeColor="#EF4444"
              />
            </View>

            {/* Image Indicators */}
            {storeImages.length > 1 && (
              <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
                {storeImages.map((_, index) => (
                  <View
                    key={index}
                    className={`w-2 h-2 rounded-full mx-1 ${
                      index === currentImageIndex ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Vendor Info */}
          <View className="px-4 py-6">
            <View className="flex-row justify-between items-start mb-4">
              <View className="flex-1">
                <View className="flex-row items-center mb-2">
                  <ThemedText type="title">{store.name}</ThemedText>
                  <View
                    className={`ml-3 px-3 py-1 rounded-full ${
                      isOpen ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    <ThemedText className="text-white font-medium text-sm">
                      {isOpen ? "Open" : "Closed"}
                    </ThemedText>
                  </View>
                </View>
                {store.description && (
                  <ThemedText className="opacity-70 mb-2 leading-6">
                    {store.description}
                  </ThemedText>
                )}
                <ThemedText className="text-sm opacity-60">
                  {StoreCategoryLabels[store.category]}
                  {store.latitude && store.longitude && " • Location available"}
                </ThemedText>
              </View>
            </View>

            {/* Rating and Reviews */}
            <View className="flex-row items-center mb-4">
              <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-3 py-2 rounded-full mr-4">
                <Ionicons name="star" size={16} color={colors.primary} />
                <ThemedText
                  className="font-medium ml-1"
                  style={{ color: colors.primary }}
                >
                  {store.average_rating.toFixed(1)}
                </ThemedText>
              </View>
              <TouchableOpacity onPress={handleScrollToReviews}>
                <ThemedText className="opacity-70">
                  {store.total_reviews} reviews
                </ThemedText>
              </TouchableOpacity>
              {store.is_verified && (
                <View className="flex-row items-center ml-4 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
                  <Ionicons name="checkmark-circle" size={14} color="#3B82F6" />
                  <ThemedText className="text-blue-600 dark:text-blue-400 text-xs ml-1">
                    Verified
                  </ThemedText>
                </View>
              )}
              {user && (
                <TouchableOpacity
                  onPress={handleOpenReviewModal}
                  className="ml-auto bg-primary-500 px-3 py-2 rounded-full"
                >
                  <ThemedText className="text-white text-xs font-medium">
                    {userExistingReview ? "Edit Review" : "Write Review"}
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>

            {/* Timing */}
            <View className="flex-row items-center mb-4">
              <Ionicons name="time-outline" size={20} color={colors.text} />
              <ThemedText className="ml-2">
                {store.opening_time} - {store.closing_time}
              </ThemedText>
            </View>

            {/* Contact Info */}
            <View className="flex-row items-center justify-between mb-6">
              <View className="flex-row items-center flex-1">
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.text}
                />
                <ThemedText className="ml-2 flex-1 opacity-70">
                  {store.address}
                </ThemedText>
              </View>

              {store.owner?.phone_no && (
                <TouchableOpacity
                  onPress={handleCallVendor}
                  className="bg-primary-500 p-3 rounded-full ml-4"
                >
                  <Ionicons name="call" size={20} color="white" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Menu Section */}
          <View className="px-4 pb-6">
            <ThemedText type="subtitle" className="mb-4">
              Menu
            </ThemedText>

            {/* Category Filter */}
            {categories.length > 1 && (
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, marginBottom: 16 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => setSelectedCategory(item)}
                    className={`px-4 py-2 rounded-full border ${
                      selectedCategory === item
                        ? "bg-primary-500 border-primary-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`text-sm font-medium ${
                        selectedCategory === item ? "text-white" : "opacity-70"
                      }`}
                    >
                      {item}
                    </ThemedText>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item}
              />
            )}

            {/* Products List */}
            {filteredProducts.length > 0 ? (
              <FlatList
                data={filteredProducts}
                renderItem={renderProductItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            ) : (
              <View className="py-12 items-center">
                <Ionicons
                  name="restaurant-outline"
                  size={48}
                  color={colors.text}
                />
                <ThemedText className="mt-4 opacity-70 text-center">
                  {products && products.length === 0
                    ? "No items available yet"
                    : "No items available in this category"}
                </ThemedText>
              </View>
            )}
          </View>

          {/* Reviews Section */}
          {storeReviews && storeReviews.length > 0 && (
            <View ref={reviewsSectionRef} className="px-4 pb-6">
              <View className="flex-row justify-between items-center mb-4">
                <ThemedText type="subtitle">
                  Reviews ({storeReviews.length})
                </ThemedText>
                {storeReviews.length > 3 && (
                  <TouchableOpacity
                    onPress={() => setShowAllReviews(!showAllReviews)}
                  >
                    <ThemedText
                      className="text-sm font-medium"
                      style={{ color: colors.primary }}
                    >
                      {showAllReviews ? "Show Less" : "See All"}
                    </ThemedText>
                  </TouchableOpacity>
                )}
              </View>

              {isLoadingReviews ? (
                <View className="py-8 items-center">
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : (
                <View className="gap-y-3">
                  {displayedReviews.map((review: any) => (
                    <ThemedView
                      key={review.id}
                      className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4"
                    >
                      {/* Reviewer info with profile picture */}
                      <View className="flex-row items-start mb-3">
                        <Image
                          source={{
                            uri:
                              review.buyer?.profile_image ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                `${review.buyer?.first_name || "A"} ${
                                  review.buyer?.last_name || ""
                                }`
                              )}&size=128&background=random`,
                          }}
                          style={{ width: 40, height: 40, borderRadius: 50 }}
                          className="rounded-full"
                          contentFit="cover"
                        />
                        <View className="flex-1 ml-3">
                          <View className="flex-row justify-between items-start mb-1">
                            <View className="flex-1">
                              <ThemedText className="font-medium">
                                {review.buyer?.first_name || "Anonymous"}{" "}
                                {review.buyer?.last_name || ""}
                              </ThemedText>
                              <ThemedText className="text-xs opacity-60">
                                {new Date(
                                  review.created_at
                                ).toLocaleDateString()}
                              </ThemedText>
                            </View>
                            <View className="flex-row items-center bg-primary-100 dark:bg-primary-900/30 px-2 py-1 rounded-full">
                              <Ionicons
                                name="star"
                                size={12}
                                color={colors.primary}
                              />
                              <ThemedText
                                className="text-xs font-medium ml-1"
                                style={{ color: colors.primary }}
                              >
                                {review.rating}/10
                              </ThemedText>
                            </View>
                          </View>
                        </View>
                      </View>

                      {/* Review text */}
                      {review.review_text && (
                        <View className="ml-[52px]">
                          <ThemedText className="opacity-80 leading-5">
                            {review.review_text}
                          </ThemedText>
                        </View>
                      )}

                      {/* Seller response */}
                      {review.seller_response && (
                        <View className="ml-[52px] mt-3 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                          <ThemedText className="text-xs font-medium mb-1 text-blue-600 dark:text-blue-400">
                            Store Response
                          </ThemedText>
                          <ThemedText className="text-sm opacity-80">
                            {review.seller_response}
                          </ThemedText>
                        </View>
                      )}
                    </ThemedView>
                  ))}
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Bottom Action Bar */}
        <View className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
          <View className="flex-row gap-x-3">
            {store.owner?.phone_no && (
              <TouchableOpacity
                onPress={handleCallVendor}
                className="flex-1 border border-primary-500 py-3 rounded-2xl"
              >
                <ThemedText
                  className="text-center font-medium"
                  style={{ color: colors.primary }}
                >
                  Call Vendor
                </ThemedText>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleViewCart}
              className="flex-1 bg-primary-500 py-3 rounded-2xl"
            >
              <ThemedText className="text-white text-center font-medium">
                View Cart
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Review Modal */}
        <ReviewModal
          visible={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          onSubmit={handleSubmitReview}
          rating={rating}
          setRating={setRating}
          reviewText={reviewText}
          setReviewText={setReviewText}
          isSubmitting={
            createReviewMutation.isPending || updateReviewMutation.isPending
          }
          isEditing={!!editingReview}
        />
      </ThemedView>
    </SafeAreaView>
  );
}
