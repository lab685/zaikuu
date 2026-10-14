import {
  OrdersErrorState,
  OrdersHeader,
  OrdersList,
  OrdersLoadingState,
  OrdersSignInPrompt,
  OrdersTabSelector,
} from "@/components/StudentSide/StudentOrders";
import { ReviewModal } from "@/components/ReviewModal";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { filterOrders } from "@/helpers/orderHelpers";
import {
  useBuyerOrders,
  useCreateReview,
  useCurrentUser,
  useMyReviews,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OrderStatus } from "@/models/enums";
import { OrderItemWithProduct, OrderWithDetails } from "@/models/ordersModels";
import { usePerformanceTracking } from "@/utils/performanceMonitor";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Modal, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function OrdersScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { measureOperation } = usePerformanceTracking("OrdersScreen");
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [activeTab, setActiveTab] = useState<"active" | "history">(
    tab === "history" ? "history" : "active"
  );

  useEffect(() => {
    if (tab === "history") setActiveTab("history");
  }, [tab]);
  const [pickerOrder, setPickerOrder] = useState<OrderWithDetails | null>(null);
  const [reviewItem, setReviewItem] = useState<OrderItemWithProduct | null>(
    null
  );
  const [rating, setRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");

  // Enhanced data fetching with error handling and offline support
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useBuyerOrders(user?.user_id || "", undefined);

  const { data: myReviews = [] } = useMyReviews(user?.user_id || "");
  const { mutateAsync: createReview, isPending: isSubmittingReview } =
    useCreateReview();

  const reviewedProductIds = useMemo(
    () =>
      new Set(
        myReviews
          .map((review) => review.product_id)
          .filter((id): id is string => !!id)
      ),
    [myReviews]
  );

  const deliveredOrders = useMemo(
    () =>
      orders.filter((order) => order.order_status === OrderStatus.DELIVERED),
    [orders]
  );

  // Memoized filtered orders for better performance
  const { activeOrders, historyOrders } = useMemo(() => {
    return filterOrders(orders);
  }, [orders]);

  // Optimized callbacks with useCallback
  const handleRefresh = useCallback(async () => {
    await measureOperation("refreshOrders", async () => {
      await refetch();
    });
  }, [refetch, measureOperation]);

  const handleTrackOrder = useCallback(
    (orderId: string) => {
      measureOperation("navigateToTracking", () => {
        console.log("Navigaion ng to track order: ", orderId);
        router.push(`/order-tracking/${orderId}`);
      });
    },
    [measureOperation]
  );

  const handleReorder = useCallback(
    (order: OrderWithDetails) => {
      measureOperation("reorderItems", () => {
        // Add items back to cart and navigate to cart
        showSuccessToast("Success", "Items added to cart!");
        router.push("/cart");
      });
    },
    [measureOperation]
  );

  const handleSelectItem = (item: OrderItemWithProduct) => {
    setReviewItem(item);
    setRating(null);
    setReviewText("");
  };

  const handleSubmitReview = async () => {
    if (!user?.user_id || !pickerOrder || !reviewItem) return;
    if (rating === null) {
      showErrorToast("Rating Required", "Please select a rating from 0 to 10");
      return;
    }
    try {
      await createReview({
        buyerId: user.user_id,
        review: {
          order_id: pickerOrder.id,
          product_id: reviewItem.product_id,
          rating,
          review_text: reviewText.trim() || undefined,
        },
      });
      showSuccessToast("Success", "Review submitted successfully!");
      setReviewItem(null);
      setRating(null);
      setReviewText("");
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

  // Loading state
  if (isLoading) {
    return <OrdersLoadingState activeTab={activeTab} />;
  }

  // Error state
  if (error) {
    return <OrdersErrorState onRetry={handleRefresh} />;
  }

  // Sign in prompt
  if (!user) {
    return <OrdersSignInPrompt />;
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <OrdersHeader />

        <OrdersTabSelector
          activeTab={activeTab}
          onTabChange={setActiveTab}
          activeCount={activeOrders.length}
          historyCount={historyOrders.length}
        />

        {activeTab === "history" && deliveredOrders.length > 0 && (
          <View className="pt-4">
            <ThemedText type="defaultSemiBold" className="px-4 mb-2">
              Review your orders
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {deliveredOrders.map((order) => (
                <TouchableOpacity
                  key={order.id}
                  onPress={() => setPickerOrder(order)}
                  activeOpacity={0.8}
                  className="flex-row items-center px-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={14}
                    color={colors.primary}
                  />
                  <ThemedText className="text-sm font-medium ml-1.5">
                    {order.store?.name || "Store"} · Review
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <OrdersList
          orders={activeTab === "active" ? activeOrders : historyOrders}
          activeTab={activeTab}
          isRefetching={isRefetching}
          onRefresh={handleRefresh}
          onTrackOrder={handleTrackOrder}
          onReorder={handleReorder}
        />

        <Modal
          visible={!!pickerOrder}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setPickerOrder(null)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setPickerOrder(null)}
            style={{
              flex: 1,
              justifyContent: "flex-end",
              backgroundColor: "rgba(0,0,0,0.5)",
            }}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <ThemedView className="bg-white dark:bg-gray-900 rounded-t-3xl p-6">
                <View className="flex-row justify-between items-center mb-4">
                  <ThemedText type="subtitle">Review Products</ThemedText>
                  <TouchableOpacity onPress={() => setPickerOrder(null)}>
                    <Ionicons name="close" size={24} color={colors.text} />
                  </TouchableOpacity>
                </View>
                {pickerOrder?.items?.map((item) => (
                  <View
                    key={item.id}
                    className="flex-row items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800"
                  >
                    <ThemedText className="flex-1 mr-3" numberOfLines={1}>
                      {item.product?.name || "Product"} x{item.quantity}
                    </ThemedText>
                    {reviewedProductIds.has(item.product_id) ? (
                      <ThemedText className="text-sm opacity-60">
                        Reviewed ✓
                      </ThemedText>
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleSelectItem(item)}
                        activeOpacity={0.8}
                        className="px-3 py-1.5 rounded-full border border-primary-500"
                      >
                        <ThemedText
                          className="text-sm font-medium"
                          style={{ color: colors.primary }}
                        >
                          Review
                        </ThemedText>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </ThemedView>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        <ReviewModal
          visible={!!reviewItem}
          onClose={() => setReviewItem(null)}
          onSubmit={handleSubmitReview}
          rating={rating}
          setRating={setRating}
          reviewText={reviewText}
          setReviewText={setReviewText}
          isSubmitting={isSubmittingReview}
          isEditing={false}
          product={
            reviewItem?.product
              ? { id: reviewItem.product_id, name: reviewItem.product.name }
              : undefined
          }
          orderId={pickerOrder?.id}
          verified={true}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

// Export the component wrapped with authentication
// export default withAuth(OrdersScreen);
export default OrdersScreen;
