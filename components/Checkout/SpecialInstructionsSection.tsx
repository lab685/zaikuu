import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TextInput, View } from "react-native";

interface SpecialInstructionsSectionProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function SpecialInstructionsSection({
  value,
  onChangeText,
}: SpecialInstructionsSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-6 border-t border-gray-200 dark:border-gray-700">
      <ThemedText type="subtitle" className="mb-4">
        Special Instructions (Optional)
      </ThemedText>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Any special instructions for the vendor..."
        placeholderTextColor={colors.text + "80"}
        multiline
        numberOfLines={3}
        className="border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-base"
        style={{ color: colors.text, backgroundColor: colors.background }}
      />
    </View>
  );
}
