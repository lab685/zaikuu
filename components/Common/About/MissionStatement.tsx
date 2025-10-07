import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { View } from "react-native";

export function MissionStatement() {
  return (
    <View className="px-4 pb-6">
      <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <ThemedText type="defaultSemiBold" className="mb-3">
          Our Mission
        </ThemedText>
        <ThemedText className="opacity-70 leading-6">
          Zaikuu bridges the gap between hungry students and local food vendors,
          creating a seamless ecosystem for campus food delivery. We empower
          local businesses while providing students with convenient access to
          delicious, affordable meals right at their doorstep.
        </ThemedText>
      </ThemedView>
    </View>
  );
}
