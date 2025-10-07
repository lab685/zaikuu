import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { handleEmergencyContact } from "@/helpers/helpHelpers";
import React from "react";
import { TouchableOpacity, View } from "react-native";

export function EmergencyContact() {
  return (
    <View className="px-4 pb-8">
      <ThemedView className="rounded-2xl p-4 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
        <View className="flex-row items-center mb-3">
          <IconSymbol name="emergency" size={24} color="#EF4444" />
          <ThemedText
            type="defaultSemiBold"
            className="ml-3 text-red-600 dark:text-red-400"
          >
            Emergency Support
          </ThemedText>
        </View>
        <ThemedText className="mb-3 opacity-70">
          For urgent issues like food safety concerns or delivery emergencies,
          contact us immediately:
        </ThemedText>
        <TouchableOpacity
          onPress={handleEmergencyContact}
          className="bg-red-500 py-3 rounded-xl"
          activeOpacity={0.8}
        >
          <ThemedText className="text-white font-semibold text-center">
            Call Emergency Helpline
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </View>
  );
}
