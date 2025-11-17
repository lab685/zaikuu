import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity } from "react-native";

interface SocialLoginButtonProps {
  onPress: () => void;
  isLoading: boolean;
  provider?: "google" | "apple" | "facebook";
  title?: string;
}

export default function SocialLoginButton({
  onPress,
  isLoading,
  provider = "google",
  title,
}: SocialLoginButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const getProviderConfig = () => {
    switch (provider) {
      case "google":
        return {
          icon: "google",
          color: "#4285F4",
          title: title || "Continue with Google",
        };
      case "apple":
        return {
          icon: "apple",
          color: colorScheme === "dark" ? "#FFFFFF" : "#000000",
          title: title || "Continue with Apple",
        };
      case "facebook":
        return {
          icon: "facebook",
          color: "#1877F2",
          title: title || "Continue with Facebook",
        };
      default:
        return {
          icon: "google",
          color: "#4285F4",
          title: title || "Continue with Google",
        };
    }
  };

  const config = getProviderConfig();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isLoading}
      className="py-4 rounded-2xl mb-4 flex-row items-center justify-center"
      style={{
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        opacity: isLoading ? 0.8 : 1,
      }}
      activeOpacity={0.9}
    >
      <FontAwesome5 name={config.icon as any} size={20} color={config.color} />
      <ThemedText
        className="ml-3 font-semibold text-lg"
        style={{ color: colors.onSurface }}
      >
        {config.title}
      </ThemedText>
    </TouchableOpacity>
  );
}
