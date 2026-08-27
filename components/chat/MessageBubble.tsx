import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType } from "@/models/enums";
import { formatTime } from "@/utils/timeUtils";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, View } from "react-native";

interface MessageBubbleMessage {
  message?: string | null;
  message_type?: MessageType;
  image_url?: string | null;
  created_at?: string;
}

interface MessageBubbleProps {
  message: MessageBubbleMessage;
  isOwn: boolean;
  accentColor?: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  accentColor,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const accent = accentColor || colors.tint;

  return (
    <View
      className={`mb-3 ${isOwn ? "items-end" : "items-start"}`}
      style={{ paddingHorizontal: 16 }}
    >
      <View
        className={`max-w-[80%] px-4 py-3 rounded-2xl ${
          isOwn ? "rounded-br-md" : "rounded-bl-md"
        }`}
        style={{
          backgroundColor: isOwn ? accent : colors.surface,
        }}
      >
        {message.message_type === MessageType.IMAGE && message.image_url ? (
          <View>
            <Image
              source={{ uri: message.image_url }}
              className="w-48 h-48 rounded-lg mb-2"
              resizeMode="cover"
            />
            {message.message && (
              <Text
                className="text-sm"
                style={{ color: isOwn ? "white" : colors.text }}
              >
                {message.message}
              </Text>
            )}
          </View>
        ) : (
          <Text
            className="text-sm"
            style={{ color: isOwn ? "white" : colors.text }}
          >
            {message.message}
          </Text>
        )}
        <Text
          className="text-xs mt-1"
          style={{
            color: isOwn ? "rgba(255,255,255,0.7)" : colors.textSecondary,
          }}
        >
          {formatTime(message.created_at)}
        </Text>
      </View>
    </View>
  );
};

export default MessageBubble;
