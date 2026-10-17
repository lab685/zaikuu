import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import Constants from "expo-constants";
import * as Updates from "expo-updates";
import React from "react";
import { Image, View } from "react-native";

function formatOtaInfo(): string {
  if (Updates.isEmbeddedLaunch || !Updates.updateId) {
    return "Embedded build (no OTA)";
  }
  const parts = [
    `OTA: ${Updates.updateId.slice(0, 8)}`,
    Updates.channel ?? "?",
  ];
  if (Updates.createdAt) {
    // Local device time — toISOString() would show UTC build time
    const d = Updates.createdAt;
    const pad = (n: number) => String(n).padStart(2, "0");
    parts.push(
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    );
  }
  return parts.join(" · ");
}

export function AppLogoInfo() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const otaInfo = formatOtaInfo();

  return (
    <View className="px-4 py-8 items-center">
      <View
        className="w-24 h-24 rounded-3xl overflow-hidden items-center justify-center mb-6"
        style={{ backgroundColor: colors.primary + "20" }}
      >
        <Image
          source={require("@/assets/images/icon.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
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
      <ThemedText className="text-xs opacity-50 mt-1">{otaInfo}</ThemedText>
    </View>
  );
}
