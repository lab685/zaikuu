import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { ReactNode } from "react";
import { ScrollView, View } from "react-native";

interface LoginFormProps {
  children: ReactNode;
}

export default function LoginForm({ children }: LoginFormProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View
      className="flex-1 rounded-t-3xl"
      style={{ backgroundColor: colors.surface }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 32,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedText
          type="subtitle"
          className="mb-6 text-center"
          style={{ color: colors.onSurface }}
        >
          Sign In
        </ThemedText>

        {children}
      </ScrollView>
    </View>
  );
}
