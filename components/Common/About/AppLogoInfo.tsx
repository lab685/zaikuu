import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { View } from "react-native";

export function AppLogoInfo() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-8 items-center">
      <View
        className="w-24 h-24 rounded-3xl items-center justify-center mb-6"
        style={{ backgroundColor: colors.primary + "20" }}
      >
        <ThemedText
          className="text-4xl font-bold"
          style={{ color: colors.primary }}
        >
          Z
        </ThemedText>
      </View>

      <ThemedText type="title" className="mb-2">
        Zaikuu
      </ThemedText>
      <ThemedText className="text-center opacity-70 mb-2">
        Connecting Students with Local Vendors
      </ThemedText>
      <ThemedText className="text-sm opacity-60">Version 1.0.0</ThemedText>
    </View>
  );
}
