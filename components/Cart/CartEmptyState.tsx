import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";

export default function CartEmptyState() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1 justify-center items-center px-4">
      <Ionicons name="cart-outline" size={64} color={colors.text} />
      <ThemedText type="title" className="mt-4 mb-2 text-center">
        Your cart is empty
      </ThemedText>
      <ThemedText className="text-center opacity-70 mb-6">
        Add some delicious items from our vendors to get started
      </ThemedText>
      <TouchableOpacity
        onPress={() => router.push("/(tabs)")}
        className="bg-primary-500 px-8 py-3 rounded-2xl"
      >
        <ThemedText className="text-white font-semibold">
          Start Shopping
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}
