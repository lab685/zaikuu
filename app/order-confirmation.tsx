import { SuccessState } from "@/components/Common";
import {
  OrderConfirmationActions,
  OrderDetailsCard,
  OrderStepsCard,
} from "@/components/OrderConfirmation";
import { ThemedView } from "@/components/ThemedView";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OrderConfirmationScreen() {
  const { orderIds, total } = useLocalSearchParams();

  const parsedOrderIds = orderIds ? JSON.parse(orderIds as string) : [];
  const orderTotal = parseFloat((total as string) || "0");

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <SuccessState
            title="Order Placed Successfully!"
            message="Thank you for your order. We've received your order and will start preparing it soon. You'll receive updates on your order status."
          >
            <OrderDetailsCard
              orderIds={parsedOrderIds}
              orderTotal={orderTotal}
            />
            <OrderStepsCard />
          </SuccessState>
        </ScrollView>

        <OrderConfirmationActions orderIds={parsedOrderIds} />
      </ThemedView>
    </SafeAreaView>
  );
}
