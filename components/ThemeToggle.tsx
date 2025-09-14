import { Colors } from "@/constants/Colors";
import { useTheme } from "@/contexts/ThemeContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { TouchableOpacity, View } from "react-native";
// Animation library removed for performance optimization

interface ThemeToggleProps {
  size?: number;
  style?: any;
}

export function ThemeToggle({ size = 24, style }: ThemeToggleProps) {
  const colorScheme = useColorScheme();
  const { toggleTheme } = useTheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      style={style}
      activeOpacity={0.7}
      className="bg-gray-100 dark:bg-gray-800 p-3 rounded-full"
    >
      <Animatable.View animation="rotate" duration={500} iterationCount={1}>
        {colorScheme === "dark" ? (
          // Sun icon for dark mode (to switch to light)
          <View className="w-6 h-6 items-center justify-center">
            <View className="w-4 h-4 bg-yellow-400 rounded-full" />
            <View className="absolute w-6 h-0.5 bg-yellow-400 rotate-0" />
            <View className="absolute w-6 h-0.5 bg-yellow-400 rotate-45" />
            <View className="absolute w-6 h-0.5 bg-yellow-400 rotate-90" />
            <View className="absolute w-6 h-0.5 bg-yellow-400 -rotate-45" />
          </View>
        ) : (
          // Moon icon for light mode (to switch to dark)
          <View className="w-6 h-6 items-center justify-center">
            <View className="w-5 h-5 bg-gray-600 rounded-full" />
            <View className="absolute w-3 h-3 bg-gray-100 rounded-full top-1 right-1" />
          </View>
        )}
      </Animatable.View>
    </TouchableOpacity>
  );
}
