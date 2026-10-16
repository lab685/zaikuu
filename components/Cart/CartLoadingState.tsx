import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";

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
        <View className="flex-1">
          <View className="p-4 gap-4">
            {[0, 1, 2].map((i) => (
              <ThemedView
                key={i}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
              >
                <View className="flex-row">
                  <Shimmer width={80} height={80} borderRadius={12} />
                  <View className="flex-1 ml-4 gap-2">
                    <Shimmer width="70%" height={16} />
                    <Shimmer width="40%" height={12} />
                    <Shimmer width="30%" height={14} />
                    <View className="flex-row justify-between items-center mt-2">
                      <Shimmer width={120} height={36} borderRadius={8} />
                      <Shimmer width={72} height={16} />
                    </View>
                  </View>
                </View>
              </ThemedView>
            ))}
          </View>

          <View className="mt-auto px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <ThemedView className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 mb-4">
              <Shimmer width={120} height={18} style={{ marginBottom: 12 }} />
              <View className="gap-y-2">
                {[0, 1, 2].map((i) => (
                  <View key={i} className="flex-row justify-between">
                    <Shimmer width="40%" height={14} />
                    <Shimmer width={64} height={14} />
                  </View>
                ))}
                <View className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                  <View className="flex-row justify-between">
                    <Shimmer width={60} height={16} />
                    <Shimmer width={80} height={16} />
                  </View>
                </View>
              </View>
            </ThemedView>
            <Shimmer width="100%" height={56} borderRadius={16} />
          </View>
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
