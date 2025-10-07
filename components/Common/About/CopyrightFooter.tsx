import { ThemedText } from "@/components/ThemedText";
import React from "react";
import { View } from "react-native";

export function CopyrightFooter() {
  return (
    <View className="px-4 py-6 items-center">
      <ThemedText className="text-sm opacity-50 text-center mb-2">
        © 2025 Zaikuu. All rights reserved.
      </ThemedText>
      <ThemedText className="text-xs opacity-40 text-center">
        Made with ❤️ for students and local vendors
      </ThemedText>
    </View>
  );
}
