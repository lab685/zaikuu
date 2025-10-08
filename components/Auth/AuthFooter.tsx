import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";

interface AuthFooterProps {
  text: string;
  linkText: string;
  onLinkPress: () => void;
}

export default function AuthFooter({
  text,
  linkText,
  onLinkPress,
}: AuthFooterProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-row justify-center">
      <ThemedText
        className="opacity-70"
        style={{ color: colors.onSurface + "AA" }}
      >
        {text}{" "}
      </ThemedText>
      <TouchableOpacity onPress={onLinkPress}>
        <ThemedText style={{ color: colors.primary }} className="font-semibold">
          {linkText}
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}
