import { ActionButtons } from "@/components/orderDetails/ActionButtons";
import { OrderItemsList } from "@/components/orderDetails/OrderItemsList";
import { OrderStatusCard } from "@/components/orderDetails/OrderStatusCard";
import { OrderSummaryCard } from "@/components/orderDetails/OrderSummaryCard";
import { OrderTimelineCard } from "@/components/orderDetails/OrderTimelineCard";
import { StoreCard } from "@/components/orderDetails/StoreCard";
import { OrderStatus } from "@/models";
import { Order } from "@/models/order";
import { RouteProp, useRoute } from "@react-navigation/native";
import React from "react";
import { ScrollView, View } from "react-native";

type RootStackParamList = {
  OrderDetails: { order: Order };
};

type OrderDetailsRouteProp = RouteProp<RootStackParamList, "OrderDetails">;

export default function OrderDetailsScreen() {
  const route = useRoute<OrderDetailsRouteProp>();
  const { order } = route.params;

  const handleReorder = () => {
    console.log("Reorder pressed for order:", order.id);
  };

  const handleHelp = () => {
    console.log("Help pressed for order:", order.id);
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingBottom: 40, marginTop: 12 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Store info */}
      {order.store && <StoreCard store={order.store} orderId={order.id} />}
      <View className="h-5" />

      {/* Order status */}
      <OrderStatusCard
        status={order.order_status as OrderStatus}
        rejectionReason={order.rejection_reason}
      />

      <View className="h-5" />

      {/* Ordered items */}
      {order.order_items && (
        <OrderItemsList
          items={order.order_items}
          itemsCount={order.items_count}
        />
      )}
      <View className="h-5" />

      {/* Order summary */}
      <OrderSummaryCard
        subtotal={order.subtotal}
        tax={order.tax_amount}
        deliveryFee={order.delivery_fee}
        total={order.total_amount}
      />

      <View className="h-5" />

      {/* Timeline */}
      <OrderTimelineCard
        events={[
          {
            label: "Order Placed",
            date: order.created_at.split("T")[0],
            time: order.created_at.split("T")[1].slice(0, 5),
          },
          ...(order.updated_at
            ? [
                {
                  label: "Last Updated",
                  date: order.updated_at.split("T")[0],
                  time: order.updated_at.split("T")[1].slice(0, 5),
                },
              ]
            : []),
        ]}
      />

      <View className="h-5" />

      {/* Action buttons */}
      <ActionButtons onReorder={handleReorder} onHelp={handleHelp} />
    </ScrollView>
  );
}
