import { ThemedText } from "@/components/ThemedText";
import { Ionicons } from "@expo/vector-icons";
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
    <View className="mt-4 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-2xl flex-row items-start gap-3">
      <Ionicons name="alert-circle-outline" size={20} color="#F59E0B" className="mt-1" />
      <View className="flex-1">
        <ThemedText className="font-medium text-orange-600 dark:text-orange-400 mb-2">
          Some items are currently unavailable
        </ThemedText>
        <ThemedText className="text-sm text-orange-600 dark:text-orange-400">
          Unavailable items will not be included in your order
        </ThemedText>
      </View>
    </View>
  );
}
