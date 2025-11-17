import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import {
  openLicenses,
  openPrivacyPolicy,
  openTermsOfService,
} from "@/helpers/aboutHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

export function LegalSection() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 pb-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Legal & Privacy
      </ThemedText>
      <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
        <TouchableOpacity
          onPress={openPrivacyPolicy}
          className="p-4 border-b border-gray-200 dark:border-gray-700"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center justify-between">
            <ThemedText type="defaultSemiBold">Privacy Policy</ThemedText>
            <IconSymbol
              name="chevron-right"
              size={20}
              color={colors.text + "60"}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={openTermsOfService}
          className="p-4 border-b border-gray-200 dark:border-gray-700"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center justify-between">
            <ThemedText type="defaultSemiBold">Terms of Service</ThemedText>
            <IconSymbol
              name="chevron-right"
              size={20}
              color={colors.text + "60"}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={openLicenses}
          className="p-4"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center justify-between">
            <ThemedText type="defaultSemiBold">Open Source Licenses</ThemedText>
            <IconSymbol
              name="chevron-right"
              size={20}
              color={colors.text + "60"}
            />
          </View>
        </TouchableOpacity>
      </ThemedView>
    </View>
  );
}
