import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { LinearGradient } from "expo-linear-gradient";
import React, { ReactNode } from "react";

interface AuthBackgroundProps {
  children: ReactNode;
}

export default function AuthBackground({ children }: AuthBackgroundProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <LinearGradient
      colors={
        colorScheme === "dark"
          ? [colors.background, "#2C2C2C", colors.card]
          : [colors.primary, colors.secondary, colors.accent]
      }
      style={{ flex: 1 }}
    >
      <ThemedView className="flex-1 bg-transparent">{children}</ThemedView>
    </LinearGradient>
  );
}
