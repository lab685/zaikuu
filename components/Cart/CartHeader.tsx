import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface CartHeaderProps {
  itemCount: number;
  onClearAll: () => void;
}

export default function CartHeader({ itemCount, onClearAll }: CartHeaderProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
      <View className="flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText type="title">My Cart</ThemedText>
      </View>

      {itemCount > 0 && (
        <TouchableOpacity onPress={onClearAll}>
          <ThemedText className="font-medium" style={{ color: colors.primary }}>
            Clear All
          </ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}
