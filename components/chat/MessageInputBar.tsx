import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface MessageInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  sending: boolean;
  placeholder?: string;
  accentColor?: string;
  showCamera?: boolean;
  onCameraPress?: () => void;
  hasAttachment?: boolean;
}

const MessageInputBar: React.FC<MessageInputBarProps> = ({
  value,
  onChangeText,
  onSend,
  sending,
  placeholder = "Type a message...",
  accentColor,
  showCamera = false,
  onCameraPress,
  hasAttachment = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const accent = accentColor || colors.tint;
  const canSend = (value.trim().length > 0 || hasAttachment) && !sending;

  return (
    <View
      className="flex-row items-end p-4 border-t"
      style={{ borderColor: colors.border }}
    >
      {showCamera && (
        <TouchableOpacity
          onPress={onCameraPress}
          disabled={sending}
          className="w-10 h-10 rounded-full items-center justify-center mr-2"
          style={{ backgroundColor: colors.surface }}
        >
          <Ionicons
            name="camera-outline"
            size={22}
            color={sending ? colors.disabled : accent}
          />
        </TouchableOpacity>
      )}
      <View
        className="flex-1 min-h-[40px] max-h-[100px] px-4 py-2 rounded-full border"
        style={{
          borderColor: colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          multiline
          style={{
            color: colors.text,
            fontSize: 16,
            maxHeight: 80,
          }}
          editable={!sending}
        />
      </View>
      <TouchableOpacity
        onPress={onSend}
        disabled={!canSend}
        className="w-10 h-10 rounded-full items-center justify-center ml-2"
        style={{
          backgroundColor: canSend ? accent : colors.disabled,
        }}
      >
        {sending ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Ionicons name="send" size={18} color="white" />
        )}
      </TouchableOpacity>
    </View>
  );
};

export default MessageInputBar;
