import { ThemedText } from "@/components/ThemedText";
import Constants from "expo-constants";
import React from "react";
import { View } from "react-native";

export function AppInfo() {
  return (
    <View className="px-4 py-6 items-center">
      <ThemedText className="text-sm opacity-50 text-center mb-2">
        Zaikuu - Connecting Students with Local Vendors
      </ThemedText>
      <ThemedText className="text-xs opacity-40 text-center">
        Version {Constants.expoConfig?.version ?? "unknown"}
      </ThemedText>
    </View>
  );
}
