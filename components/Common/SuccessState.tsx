import { ThemedText } from "@/components/ThemedText";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View } from "react-native";

interface SuccessStateProps {
  title: string;
  message: string;
  icon?: string;
  iconColor?: string;
  children?: React.ReactNode;
}

export default function SuccessState({
  title,
  message,
  icon = "checkmark-circle",
  iconColor = "#10B981",
  children,
}: SuccessStateProps) {
  return (
    <View className="flex-1 justify-center items-center px-6 py-12">
      <View className="bg-green-100 dark:bg-green-900/30 w-24 h-24 rounded-full items-center justify-center mb-6">
        <Ionicons name={icon as any} size={48} color={iconColor} />
      </View>

      <ThemedText type="title" className="text-center mb-3">
        {title}
      </ThemedText>

      <ThemedText className="text-center opacity-70 mb-8 leading-6">
        {message}
      </ThemedText>

      {children}
    </View>
  );
}
