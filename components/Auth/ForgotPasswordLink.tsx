import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";

export default function ForgotPasswordLink() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="items-center mb-6">
      <TouchableOpacity
        onPress={() => router.push("/auth/forgetpassword")}
        className="py-2"
      >
        <ThemedText style={{ color: colors.primary }} className="font-medium">
          Forgot Password?
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}
