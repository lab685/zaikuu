import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { TouchableOpacity, View } from "react-native";
import ChatNotificationBadge from "./ChatNotificationBadge";

interface ChatFloatingButtonProps {
  bottom?: number;
  right?: number;
}

function ChatFloatingButton({
  bottom = 100,
  right = 20,
}: ChatFloatingButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View
      className="absolute z-50"
      style={{
        bottom,
        right,
      }}
    >
      <TouchableOpacity
        onPress={() => router.push("/chat")}
        className="w-14 h-14 rounded-full items-center justify-center shadow-lg"
        style={{
          backgroundColor: colors.tint,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="chatbubbles" size={24} color="white" />
        <View className="absolute -top-1 -right-1">
          <ChatNotificationBadge size="small" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default ChatFloatingButton;
