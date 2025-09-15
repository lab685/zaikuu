import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { Text, View } from "react-native";

interface PlaceholderImageProps {
  width?: number;
  height?: number;
  text?: string;
  style?: any;
}

export function PlaceholderImage({
  width = 300,
  height = 200,
  text = "Image",
  style,
}: PlaceholderImageProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View
      style={[
        {
          width,
          height,
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 8,
          justifyContent: "center",
          alignItems: "center",
        },
        style,
      ]}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 14,
          opacity: 0.6,
        }}
      >
        {text}
      </Text>
    </View>
  );
}
