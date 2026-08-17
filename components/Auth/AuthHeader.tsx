import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  showBackButton?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

export default function AuthHeader({
  title,
  subtitle,
  showBackButton = true,
  icon = "home",
}: AuthHeaderProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="pt-16 pb-8 px-6 items-center">
      {showBackButton && (
        <TouchableOpacity
          onPress={() => router.back()}
          className="absolute left-6 top-8 bg-black/20 dark:bg-white/20 p-3 rounded-full"
        >
          <Ionicons name="chevron-back" size={24} color={colors.onSurface} />
        </TouchableOpacity>
      )}

      <View
        className="p-6 rounded-full mb-6"
        style={{ backgroundColor: colors.primary + "40" }}
      >
        <Ionicons name={icon} size={48} color={colors.onSurface} />
      </View>

      <ThemedText
        type="title"
        className="text-center mb-2"
        style={{ color: colors.onSurface }}
      >
        {title}
      </ThemedText>
      <ThemedText
        className="text-center"
        style={{ color: colors.onSurface + "CC" }}
      >
        {subtitle}
      </ThemedText>
    </View>
  );
}
