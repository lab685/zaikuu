import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface PaymentMethod {
  id: string;
  type: "card" | "upi" | "wallet" | "cod";
  name: string;
  details: string;
  icon: string;
}

interface PaymentMethodItemProps {
  method: PaymentMethod;
  isSelected: boolean;
  onSelect: (methodId: string) => void;
}

export default function PaymentMethodItem({
  method,
  isSelected,
  onSelect,
}: PaymentMethodItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      onPress={() => onSelect(method.id)}
      className={`p-4 rounded-2xl border-2 mb-3 ${
        isSelected
          ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
          : "border-gray-200 dark:border-gray-700"
      }`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="bg-gray-100 dark:bg-gray-700 p-3 rounded-xl mr-3">
            <Ionicons
              name={method.icon as any}
              size={24}
              color={colors.primary}
            />
          </View>

          <View className="flex-1">
            <ThemedText type="defaultSemiBold" className="mb-1">
              {method.name}
            </ThemedText>
            <ThemedText className="text-sm opacity-70">
              {method.details}
            </ThemedText>
          </View>
        </View>

        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            isSelected
              ? "border-primary-500 bg-primary-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        >
          {isSelected && <Ionicons name="checkmark" size={14} color="white" />}
        </View>
      </View>
    </TouchableOpacity>
  );
}
