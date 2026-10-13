import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CartLoadingState() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
            <ThemedText type="title" className="ml-4">
              My Cart
            </ThemedText>
          </View>
        </View>

        {/* Loading Content */}
        <View className="flex-1 justify-center items-center px-4">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4 opacity-70">
            Loading your cart...
          </ThemedText>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
