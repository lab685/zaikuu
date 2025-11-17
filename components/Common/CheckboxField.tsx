import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface CheckboxFieldProps {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function CheckboxField({
  checked,
  onToggle,
  children,
  className = "",
}: CheckboxFieldProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className={`flex-row items-start ${className}`}>
      <TouchableOpacity
        onPress={onToggle}
        className="mr-3 mt-1"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={checked ? "checkbox" : "square-outline"}
          size={22}
          color={colors.primary}
        />
      </TouchableOpacity>
      <View className="flex-1">{children}</View>
    </View>
  );
}
