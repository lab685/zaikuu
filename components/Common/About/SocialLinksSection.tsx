import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { SocialLink } from "@/helpers/aboutHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Linking, TouchableOpacity, View } from "react-native";

interface SocialLinksSectionProps {
  socialLinks: SocialLink[];
}

export function SocialLinksSection({ socialLinks }: SocialLinksSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 pb-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Connect With Us
      </ThemedText>
      <View className="flex-row flex-wrap gap-3">
        {socialLinks.map((link, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => Linking.openURL(link.url)}
            className="flex-1 min-w-[45%]"
            activeOpacity={0.7}
          >
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 items-center">
              <Ionicons
                name={link.icon as any}
                size={24}
                color={colors.primary}
                style={{ marginBottom: 8 }}
              />
              <ThemedText className="text-sm font-medium">
                {link.name}
              </ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
