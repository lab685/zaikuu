import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { View } from "react-native";

interface AuthDividerProps {
  text?: string;
}

export default function AuthDivider({ text = "OR" }: AuthDividerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-row items-center mb-4">
      <View
        className="flex-1 h-px"
        style={{ backgroundColor: colors.border }}
      />
      <ThemedText
        className="mx-4 text-sm"
        style={{ color: colors.onSurface + "AA" }}
      >
        {text}
      </ThemedText>
      <View
        className="flex-1 h-px"
        style={{ backgroundColor: colors.border }}
      />
    </View>
  );
}
