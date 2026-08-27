import { ThemedText } from "@/components/ThemedText";
import { MessageType, UserType } from "@/models/enums";
import { formatTime } from "@/utils/timeUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface ChatRoomItemProps {
  room: any;
  colors: any;
  userType: UserType;
}

const ChatRoomItem: React.FC<ChatRoomItemProps> = ({
  room,
  colors,
  userType,
}) => {
  const otherUser = userType === UserType.STUDENT ? room.vendor : room.student;
  const lastMessage = Array.isArray(room.last_message)
    ? room.last_message[0]
    : room.last_message;

  const getLastMessagePreview = () => {
    if (!lastMessage) return "No messages yet";

    if (lastMessage.message_type === MessageType.IMAGE) {
      return "📷 Image";
    }

    if (!lastMessage.message) {
      return "No messages yet";
    }

    return lastMessage.message.length > 50
      ? lastMessage.message.substring(0, 50) + "..."
      : lastMessage.message;
  };

  return (
    <TouchableOpacity
      onPress={() => router.push(`/chat/${room.order_id}`)}
      className="flex-row items-center p-4 border-b"
      style={{ borderColor: colors.border }}
    >
      {/* Profile Image */}
      <View className="mr-3">
        {otherUser?.profile_image ? (
          <Image
            source={{ uri: otherUser.profile_image }}
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <View
            className="w-12 h-12 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.surface }}
          >
            <Ionicons
              name="person-outline"
              size={24}
              color={colors.textSecondary}
            />
          </View>
        )}
        {(room.unread_count || 0) > 0 && (
          <View
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.tint }}
          >
            <Text className="text-white text-xs font-bold">
              {room.unread_count > 9 ? "9+" : room.unread_count}
            </Text>
          </View>
        )}
      </View>

      {/* Chat Info */}
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <ThemedText className="font-semibold text-base">
            {otherUser?.first_name || ""} {otherUser?.last_name || ""}
          </ThemedText>
          {lastMessage?.created_at && (
            <ThemedText className="text-xs text-gray-500 dark:text-gray-500">
              {formatTime(lastMessage.created_at)}
            </ThemedText>
          )}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Order #{room.order_id ? room.order_id.slice(-6) : "------"}
              {room.store?.name && ` • ${room.store.name}`}
            </ThemedText>
            <ThemedText
              className={`text-sm ${
                (room.unread_count || 0) > 0
                  ? "font-medium"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              {getLastMessagePreview()}
            </ThemedText>
          </View>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.textSecondary}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ChatRoomItem;
