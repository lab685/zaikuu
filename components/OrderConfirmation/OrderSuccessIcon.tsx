import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";

export default function OrderSuccessIcon() {
  return (
    <View className="bg-green-100 dark:bg-green-900/30 w-24 h-24 rounded-full items-center justify-center mb-6">
      <Ionicons name="checkmark-circle" size={48} color="#10B981" />
    </View>
  );
}
