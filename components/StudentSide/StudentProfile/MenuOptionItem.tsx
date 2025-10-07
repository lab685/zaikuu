import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { MenuOption } from "@/helpers/profileHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface MenuOptionItemProps {
  option: MenuOption;
  isAuthenticated: boolean;
}

export function MenuOptionItem({
  option,
  isAuthenticated,
}: MenuOptionItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="mb-3">
      <TouchableOpacity onPress={option.action} activeOpacity={0.8}>
        <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center" style={{ gap: 16 }}>
            <View
              className="p-3 rounded-xl"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <IconSymbol
                name={option.icon as any}
                size={20}
                color={colors.primary}
              />
            </View>

            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {option.title}
                {option.requiresAuth && !isAuthenticated && (
                  <ThemedText className="text-xs opacity-50">
                    {" "}
                    (Login Required)
                  </ThemedText>
                )}
              </ThemedText>
              {option.subtitle && (
                <ThemedText className="text-sm opacity-70">
                  {option.subtitle}
                </ThemedText>
              )}
            </View>

            <IconSymbol
              name="chevron-right"
              size={20}
              color={colors.text + "60"}
            />
          </View>
        </ThemedView>
      </TouchableOpacity>
    </View>
  );
}
