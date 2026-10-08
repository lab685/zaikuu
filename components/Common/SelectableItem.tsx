import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface SelectableItemProps {
  isSelected: boolean;
  onSelect: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: string;
  iconColor?: string;
  disabled?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export default function SelectableItem({
  isSelected,
  onSelect,
  title,
  subtitle,
  badge,
  icon,
  iconColor,
  disabled,
  children,
  className = "",
}: SelectableItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const showSelected = isSelected && !disabled;

  return (
    <TouchableOpacity
      onPress={onSelect}
      disabled={disabled}
      className={`p-4 rounded-2xl border-2 mb-3 ${
        disabled
          ? "border-gray-200 dark:border-gray-700 opacity-50"
          : showSelected
            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
            : "border-gray-200 dark:border-gray-700"
      } ${className}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-row items-center flex-1">
          {icon && (
            <View className="bg-gray-100 dark:bg-gray-700 p-3 rounded-xl mr-3">
              <Ionicons
                name={icon as any}
                size={24}
                color={iconColor || colors.primary}
              />
            </View>
          )}

          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              <ThemedText type="defaultSemiBold">{title}</ThemedText>
              {badge && (
                <View className="ml-2 bg-primary-500 px-2 py-1 rounded-full">
                  <ThemedText className="text-white text-xs">
                    {badge}
                  </ThemedText>
                </View>
              )}
            </View>
            {subtitle && (
              <ThemedText className="text-sm opacity-70 mb-1">
                {subtitle}
              </ThemedText>
            )}
            {children}
          </View>
        </View>

        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            showSelected
              ? "border-primary-500 bg-primary-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        >
          {showSelected && (
            <Ionicons name="checkmark" size={14} color="white" />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
