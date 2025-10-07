import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { Feature } from "@/helpers/aboutHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { View } from "react-native";

interface FeaturesSectionProps {
  features: Feature[];
}

export function FeaturesSection({ features }: FeaturesSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 pb-6">
      <ThemedText type="defaultSemiBold" className="mb-4">
        Key Features
      </ThemedText>
      <View className="gap-y-3">
        {features.map((feature, index) => (
          <ThemedView
            key={index}
            className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
          >
            <View className="flex-row items-center">
              <View
                className="p-3 rounded-xl mr-4"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <IconSymbol
                  name={feature.icon as any}
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View className="flex-1">
                <ThemedText type="defaultSemiBold" className="mb-1">
                  {feature.title}
                </ThemedText>
                <ThemedText className="text-sm opacity-70">
                  {feature.description}
                </ThemedText>
              </View>
            </View>
          </ThemedView>
        ))}
      </View>
    </View>
  );
}
