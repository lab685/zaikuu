import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType } from "@/models/enums";
import { formatTime } from "@/utils/timeUtils";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Dimensions,
  GestureResponderEvent,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface MessageBubbleMessage {
  message?: string | null;
  message_type?: MessageType;
  image_url?: string | null;
  created_at?: string;
  read_at?: string | null;
  pending?: boolean;
}

interface MessageBubbleProps {
  message: MessageBubbleMessage;
  isOwn: boolean;
  accentColor?: string;
  reply_snippet?: string;
  onJumpToReply?: () => void;
  highlighted?: boolean;
  onReply?: () => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  grouped?: boolean;
  onImagePress?: (url: string, caption?: string) => void;
  pending?: boolean;
}

const MAX_SWIPE = 72;
const SWIPE_TRIGGER = 48;
const BUBBLE_MAX_WIDTH = Math.round(
  Dimensions.get("window").width * 0.78
);
const IMAGE_SIDE = Math.min(240, BUBBLE_MAX_WIDTH - 32);

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  accentColor,
  reply_snippet,
  onJumpToReply,
  highlighted,
  onReply,
  onLongPress,
  grouped,
  onImagePress,
  pending,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const accent = accentColor || colors.tint;

  const translateX = useSharedValue(0);
  const replyCallback = onReply;
  const pan = Gesture.Pan()
    .activeOffsetX(-12)
    .failOffsetY([-12, 12])
    .onUpdate((e) => {
      translateX.value = Math.min(0, Math.max(-MAX_SWIPE, e.translationX));
    })
    .onEnd((e) => {
      translateX.value = withSpring(0);
      if (replyCallback && e.translationX < -SWIPE_TRIGGER) {
        runOnJS(replyCallback)();
      }
    });

  const swipeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const replyIconOpacity = useDerivedValue(() =>
    Math.max(0, Math.min(1, (-12 - translateX.value) / 36))
  );
  const replyIconStyle = useAnimatedStyle(() => ({
    opacity: replyIconOpacity.value,
  }));

  const quotedBg = isOwn
    ? "rgba(255,255,255,0.25)"
    : colorScheme === "dark"
      ? "rgba(255,255,255,0.08)"
      : "rgba(0,0,0,0.06)";

  const bubble = (
    <View
      className={`px-3 py-2 rounded-2xl ${
        isOwn ? "rounded-br-md" : "rounded-bl-md"
      }`}
      style={{
        maxWidth: BUBBLE_MAX_WIDTH,
        backgroundColor: isOwn ? accent : colors.surface,
        opacity: pending ? 0.6 : 1,
      }}
    >
      {reply_snippet && (
        <Pressable
          onPress={onJumpToReply}
          disabled={!onJumpToReply}
          className="rounded-md mb-2"
          style={{
            backgroundColor: quotedBg,
            borderLeftWidth: 3,
            borderLeftColor: isOwn ? "rgba(255,255,255,0.6)" : accent,
            paddingLeft: 8,
            paddingVertical: 4,
          }}
        >
          <Text
            className="text-xs"
            numberOfLines={2}
            style={{ color: isOwn ? "rgba(255,255,255,0.85)" : colors.textSecondary }}
          >
            {reply_snippet}
          </Text>
        </Pressable>
      )}
      {message.message_type === MessageType.IMAGE && message.image_url ? (
        <View>
          <Pressable
            onPress={
              onImagePress
                ? () =>
                    onImagePress(
                      message.image_url as string,
                      message.message || undefined
                    )
                : undefined
            }
          >
            <Image
              source={{ uri: message.image_url }}
              style={{
                width: IMAGE_SIDE,
                height: IMAGE_SIDE,
                borderRadius: 12,
                marginBottom: 6,
              }}
              resizeMode="cover"
            />
          </Pressable>
          {message.message && (
            <Text
              className="text-sm"
              style={{ color: isOwn ? "white" : colors.text, flexShrink: 1 }}
            >
              {message.message}
            </Text>
          )}
        </View>
      ) : (
        <Text
          className="text-sm"
          style={{ color: isOwn ? "white" : colors.text, flexShrink: 1 }}
        >
          {message.message}
        </Text>
      )}
      <View
        className="flex-row items-center justify-end mt-0.5"
        style={{ columnGap: 4, flexShrink: 1 }}
      >
        <Text
          className="text-xs"
          numberOfLines={1}
          style={{
            color: isOwn ? "rgba(255,255,255,0.7)" : colors.textSecondary,
          }}
        >
          {formatTime(message.created_at)}
        </Text>
        {isOwn && message.read_at !== undefined && (pending ? (
          <Ionicons name="time" size={14} color="rgba(255,255,255,0.6)" />
        ) : (
          <Ionicons
            name={message.read_at ? "checkmark-done" : "checkmark"}
            size={14}
            color={message.read_at ? "#53BDEB" : "rgba(255,255,255,0.6)"}
          />
        ))}
      </View>
    </View>
  );

  const content =
    onLongPress || onReply ? (
      <Pressable onLongPress={onLongPress}>
        {bubble}
      </Pressable>
    ) : (
      bubble
    );

  const rowStyle = [
    { paddingHorizontal: 16, marginBottom: grouped ? 4 : 14 },
    highlighted ? { backgroundColor: `${accent}22` } : null,
  ];

  if (!onReply) {
    return (
      <View
        className={isOwn ? "items-end" : "items-start"}
        style={rowStyle}
      >
        {content}
      </View>
    );
  }

  return (
    <View
      className={isOwn ? "items-end" : "items-start"}
      style={rowStyle}
    >
      <View>
        <GestureDetector gesture={pan}>
          <Animated.View style={swipeStyle}>{content}</Animated.View>
        </GestureDetector>
        <Animated.View
          style={[
            replyIconStyle,
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              justifyContent: "center",
              ...(isOwn ? { right: -26 } : { left: -26 }),
            },
          ]}
        >
          <Ionicons
            name="arrow-undo"
            size={18}
            color={colors.textSecondary}
          />
        </Animated.View>
      </View>
    </View>
  );
};

export default MessageBubble;
