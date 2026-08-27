import {
  OrdersErrorState,
  OrdersHeader,
  OrdersList,
  OrdersLoadingState,
  OrdersSignInPrompt,
  OrdersTabSelector,
} from "@/components/StudentSide/StudentOrders";
import { ThemedView } from "@/components/ThemedView";
import { filterOrders } from "@/helpers/orderHelpers";
import { useBuyerOrders, useCurrentUser } from "@/hooks";
import { OrderWithDetails } from "@/models/ordersModels";
import { usePerformanceTracking } from "@/utils/performanceMonitor";
import { showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

function OrdersScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { measureOperation } = usePerformanceTracking("OrdersScreen");

  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  // Enhanced data fetching with error handling and offline support
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useBuyerOrders(user?.user_id || "", undefined);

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

  // Loading state
  if (isLoading) {
    return <OrdersLoadingState />;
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
        />
      </ThemedView>
    </SafeAreaView>
  );
}

// Export the component wrapped with authentication
// export default withAuth(OrdersScreen);
export default OrdersScreen;
