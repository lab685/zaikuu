import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { View } from "react-native";

interface CartUnavailableItemsNoticeProps {
  unavailableItemsCount: number;
}

export default function CartUnavailableItemsNotice({
  unavailableItemsCount,
}: CartUnavailableItemsNoticeProps) {
  if (unavailableItemsCount === 0) return null;

  return (
    <View className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-2xl">
      <ThemedText className="font-medium text-orange-600 dark:text-orange-400 mb-2">
        ⚠️ Some items are currently unavailable
      </ThemedText>
      <ThemedText className="text-sm text-orange-600 dark:text-orange-400">
        Unavailable items will not be included in your order
      </ThemedText>
    </View>
  );
}
