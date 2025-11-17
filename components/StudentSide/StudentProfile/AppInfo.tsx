import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { View } from "react-native";

export function AppInfo() {
  return (
    <View className="px-4 py-6 items-center">
      <ThemedText className="text-sm opacity-50 text-center mb-2">
        Zaikuu - Connecting Students with Local Vendors
      </ThemedText>
      <ThemedText className="text-xs opacity-40 text-center">
        Version 1.0.0
      </ThemedText>
    </View>
  );
}
