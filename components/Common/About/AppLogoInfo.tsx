import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import Constants from "expo-constants";
import * as Updates from "expo-updates";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

export function AppLogoInfo() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [updateId, setUpdateId] = useState<string | null>(null);

  useEffect(() => {
    setUpdateId(Updates.updateId ?? null);
  }, []);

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
      <ThemedText className="text-sm opacity-60">
        Version {Constants.expoConfig?.version ?? "unknown"}
      </ThemedText>
      <ThemedText className="text-xs opacity-50 mt-1">
        {updateId ? `OTA: ${updateId.slice(0, 8)}...` : "No OTA update applied"}
      </ThemedText>
    </View>
  );
}
