import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/theme/useColorScheme";
import React from "react";
import { StyleSheet, View } from "react-native";

interface StaticTabIconProps {
  children: React.ReactNode;
  focused: boolean;
  size?: number;
}

export function StaticBottomTabIcon({
  children,
  focused,
  size = 24,
}: StaticTabIconProps) {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: focused ? colors.primary + "15" : "transparent",
          borderColor: focused ? colors.primary : "transparent",
        },
      ]}
    >
      <View style={[styles.iconContainer, { width: size, height: size }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
});
