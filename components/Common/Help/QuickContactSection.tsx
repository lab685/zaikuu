import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { ContactOption } from "@/helpers/helpHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface QuickContactSectionProps {
  contactOptions: ContactOption[];
}

export function QuickContactSection({
  contactOptions,
}: QuickContactSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 py-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Quick Contact
      </ThemedText>
      <View className="grid grid-cols-2 gap-3">
        {contactOptions.map((option, index) => (
          <TouchableOpacity
            key={index}
            onPress={option.action}
            className="flex-1"
            activeOpacity={0.7}
          >
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 items-center">
              <View
                className="p-3 rounded-xl mb-3"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <IconSymbol
                  name={option.icon as any}
                  size={24}
                  color={colors.primary}
                />
              </View>
              <ThemedText type="defaultSemiBold" className="text-center mb-1">
                {option.title}
              </ThemedText>
              <ThemedText className="text-xs opacity-70 text-center">
                {option.subtitle}
              </ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
