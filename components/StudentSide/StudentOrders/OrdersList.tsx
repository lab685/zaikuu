import { EmptyState } from "@/components/ui/LoadingStates";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { OrderItemWithProduct, OrderWithDetails } from "@/models/ordersModels";
import { router } from "expo-router";
import React from "react";
import { FlatList, RefreshControl } from "react-native";
import { OrderCard } from "./OrderCard";

interface OrdersListProps {
  orders: OrderWithDetails[];
  activeTab: "active" | "history";
  isRefetching: boolean;
  onRefresh: () => void;
  onTrackOrder: (orderId: string) => void;
  onReorder: (order: OrderWithDetails) => void;
  onReviewItem?: (order: OrderWithDetails, item: OrderItemWithProduct) => void;
  reviewedProductIds?: Set<string>;
}

export function OrdersList({
  orders,
  activeTab,
  isRefetching,
  onRefresh,
  onTrackOrder,
  onReorder,
  onReviewItem,
  reviewedProductIds,
}: OrdersListProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const renderOrderItem = ({ item }: { item: OrderWithDetails }) => (
    <OrderCard
      order={item}
      activeTab={activeTab}
      onTrackOrder={onTrackOrder}
      onReorder={onReorder}
      onReviewItem={onReviewItem}
      reviewedProductIds={reviewedProductIds}
    />
  );

  return (
    <FlatList
      data={orders}
      renderItem={renderOrderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16, paddingTop: 0 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      // Performance optimizations
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={5}
      ListEmptyComponent={
        <EmptyState
          title={
            activeTab === "active" ? "No Active Orders" : "No Order History"
          }
          message={
            activeTab === "active"
              ? "You don't have any active orders right now"
              : "You haven't placed any orders yet"
          }
          icon={activeTab === "active" ? "cart-outline" : "list-outline"}
          actionText={activeTab === "active" ? "Start Shopping" : undefined}
          onAction={activeTab === "active" ? () => router.push("/") : undefined}
        />
      }
    />
  );
}
