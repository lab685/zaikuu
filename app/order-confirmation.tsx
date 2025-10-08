import {
  OrderSuccessIcon,
  OrderSuccessMessage,
  OrderDetailsCard,
  OrderStepsCard,
  OrderConfirmationActions,
} from "@/components/OrderConfirmation";
import { ThemedView } from "@/components/ThemedView";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OrderConfirmationScreen() {
  const { orderIds, total } = useLocalSearchParams();

  const parsedOrderIds = orderIds ? JSON.parse(orderIds as string) : [];
  const orderTotal = parseFloat((total as string) || "0");

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-center items-center px-6 py-12">
            <OrderSuccessIcon />
            <OrderSuccessMessage />
            <OrderDetailsCard
              orderIds={parsedOrderIds}
              orderTotal={orderTotal}
            />
            <OrderStepsCard />
          </View>
        </ScrollView>

        <OrderConfirmationActions orderIds={parsedOrderIds} />
      </ThemedView>
    </SafeAreaView>
  );
}
