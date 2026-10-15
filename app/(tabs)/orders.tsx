import {
  OrdersErrorState,
  OrdersHeader,
  OrdersList,
  OrdersLoadingState,
  OrdersSignInPrompt,
  OrdersTabSelector,
} from "@/components/StudentSide/StudentOrders";
import { ReviewModal } from "@/components/ReviewModal";
import { ThemedView } from "@/components/ThemedView";
import { filterOrders } from "@/helpers/orderHelpers";
import {
  useBulkAddToCart,
  useBuyerOrders,
  useCreateReview,
  useCurrentUser,
  useMyReviews,
} from "@/hooks";
import { OrderItemWithProduct, OrderWithDetails } from "@/models/ordersModels";
import { usePerformanceTracking } from "@/utils/performanceMonitor";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

function OrdersScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { measureOperation } = usePerformanceTracking("OrdersScreen");

  const [activeTab, setActiveTab] = useState<"active" | "history">(
    tab === "history" ? "history" : "active"
  );

  // `?tab=history` is pushed from profile while this screen may already be
  // mounted, so reconcile during render. setState inside an effect would
  // render twice for a change that is already known here.
  const [prevTab, setPrevTab] = useState(tab);
  if (tab !== prevTab) {
    setPrevTab(tab);
    if (tab === "history") setActiveTab("history");
  }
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

  const { mutateAsync: addToCartAsync } = useBulkAddToCart();

  const handleReorder = useCallback(
    async (order: OrderWithDetails) => {
      const userId = user?.user_id;
      const storeId = order.store?.id;
      const items = order.items ?? [];
      if (!userId || !storeId || items.length === 0) {
        showErrorToast("Cannot Reorder", "This order has no items to reorder.");
        return;
      }

      try {
        // Must be an async callback: measureOperation only awaits (and
        // rethrows from) functions it detects as async.
        await measureOperation("reorderItems", async () => {
          await addToCartAsync({
            userId,
            storeId,
            request: {
              items: items.map((item) => ({
                product_id: item.product_id,
                quantity: item.quantity,
                special_instructions: item.special_instructions ?? undefined,
              })),
            },
          });
        });
        showSuccessToast("Success", "Items added to cart!");
        router.push("/cart");
      } catch (error) {
        // Products since removed/disabled make the whole batch fail.
        showErrorToast(
          "Reorder Failed",
          error instanceof Error
            ? error.message
            : "Some items from this order are no longer available."
        );
      }
    },
    [user, addToCartAsync, measureOperation]
  );

  const handleReviewItem = (
    order: OrderWithDetails,
    item: OrderItemWithProduct
  ) => {
    setPickerOrder(order);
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

        <OrdersList
          orders={activeTab === "active" ? activeOrders : historyOrders}
          activeTab={activeTab}
          isRefetching={isRefetching}
          onRefresh={handleRefresh}
          onTrackOrder={handleTrackOrder}
          onReorder={handleReorder}
          onReviewItem={handleReviewItem}
          reviewedProductIds={reviewedProductIds}
        />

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
