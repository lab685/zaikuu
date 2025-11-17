import { ThemedText } from "@/components/ThemedText";
import { View } from "react-native";

export function OrdersHeader() {
  return (
    <View className="px-4 pt-6 pb-4">
      <ThemedText type="title" className="mb-2">
        Your Orders
      </ThemedText>
      <ThemedText className="opacity-70">
        Track your food orders in real-time
      </ThemedText>
    </View>
  );
}
