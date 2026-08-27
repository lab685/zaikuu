import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";
import { ThemedText } from "@/components/ThemedText";

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-1 justify-center items-center p-8">
      <Ionicons name={icon} size={64} color={colors.textSecondary} />
      <ThemedText className="text-xl font-semibold mt-4 mb-2">
        {title}
      </ThemedText>
      {subtitle && (
        <ThemedText className="text-center text-gray-600 dark:text-gray-400 mb-6">
          {subtitle}
        </ThemedText>
      )}
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className="px-6 py-3 rounded-lg"
          style={{ backgroundColor: "#6366F1" }}
        >
          <Text className="text-white font-medium">{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;
