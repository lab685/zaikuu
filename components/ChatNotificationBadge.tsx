import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useChatRooms } from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import React from "react";
import { Text, View } from "react-native";

interface ChatNotificationBadgeProps {
  size?: "small" | "medium" | "large";
  className?: string;
}

function ChatNotificationBadge({
  size = "medium",
  className = "",
}: ChatNotificationBadgeProps) {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: chatRooms } = useChatRooms(
    user?.user_id || "",
    user?.user_type || UserType.STUDENT
  );

  // Calculate total unread messages
  const totalUnread =
    chatRooms?.reduce((total, room) => total + (room.unread_count || 0), 0) ||
    0;

  if (totalUnread === 0) {
    return null;
  }

  const sizeClasses = {
    small: "w-4 h-4 min-w-[16px]",
    medium: "w-5 h-5 min-w-[20px]",
    large: "w-6 h-6 min-w-[24px]",
  };

  const textSizeClasses = {
    small: "text-xs",
    medium: "text-xs",
    large: "text-sm",
  };

  return (
    <View
      className={`${sizeClasses[size]} rounded-full items-center justify-center ${className}`}
      style={{ backgroundColor: colors.tint }}
    >
      <Text className={`text-white font-bold ${textSizeClasses[size]}`}>
        {totalUnread > 99 ? "99+" : totalUnread.toString()}
      </Text>
    </View>
  );
}

export { ChatNotificationBadge };
export default ChatNotificationBadge;
