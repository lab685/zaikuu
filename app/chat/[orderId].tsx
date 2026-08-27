import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import {
  useChatMessages,
  useChatMessagesSubscription,
  useChatRoom,
  useMarkMessagesAsRead,
  useSendMessage,
} from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType, SenderType, UserType } from "@/models/enums";
import { ChatMessage } from "@/models/database";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { queryClient } from "@/utils/queryClient";
import Toast from "react-native-toast-message";
import { SafeAreaView } from "react-native-safe-area-context";

interface MessageBubbleProps {
  message: any;
  isOwn: boolean;
  colors: any;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  colors,
}) => {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
          backgroundColor: isOwn ? colors.tint : colors.surface,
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

export default function ChatScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Hooks
  const { data: chatRoom, isLoading: roomLoading } = useChatRoom(orderId || "");
  const { data: messages, isLoading: messagesLoading } = useChatMessages(
    chatRoom?.id || ""
  );
  const sendMessage = useSendMessage();
  const { mutate: markAsReadMutate } = useMarkMessagesAsRead();

  // Real-time subscription
  const handleNewMessage = useCallback(
    (payload: RealtimePostgresChangesPayload<ChatMessage>) => {
      const newMessage = payload.new as ChatMessage;
      if (!newMessage?.id || !chatRoom?.id) return;

      // Merge the realtime message into the cache instead of refetching.
      queryClient.setQueryData<ChatMessage[]>(
        ["chat", "messages", chatRoom.id, undefined],
        (old: ChatMessage[] | undefined) => {
          if (!old) return [newMessage];
          if (old.some((m: ChatMessage) => m.id === newMessage.id)) return old;
          return [...old, newMessage];
        }
      );

      // Scroll to bottom when new message arrives
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      // Mark as read if not from current user
      if (newMessage.sender_id !== user?.user_id) {
        markAsReadMutate({
          roomId: chatRoom.id,
          userId: user?.user_id || "",
        });
      }
    },
    [queryClient, chatRoom?.id, user?.user_id, markAsReadMutate]
  );

  useChatMessagesSubscription(chatRoom?.id || "", handleNewMessage);

  // Mark messages as read when entering chat (once per room + user)
  const markedRoomRef = useRef<string | null>(null);
  useEffect(() => {
    if (!chatRoom?.id || !user?.user_id) return;
    if (markedRoomRef.current === chatRoom.id) return;
    markedRoomRef.current = chatRoom.id;
    markAsReadMutate({
      roomId: chatRoom.id,
      userId: user.user_id,
    });
  }, [chatRoom?.id, user?.user_id, markAsReadMutate]);

  // Auto-scroll to bottom when messages load
  useEffect(() => {
    if (messages && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !chatRoom || !user) return;

    const message = messageText.trim();
    setMessageText("");
    setIsTyping(true);

    try {
      await sendMessage.mutateAsync({
        roomId: chatRoom.id,
        senderId: user.user_id,
        senderType:
          user.user_type === UserType.STUDENT
            ? SenderType.STUDENT
            : SenderType.VENDOR,
        data: {
          message,
          message_type: "text",
        },
      });

      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to send message",
        text2: "Please try again",
      });
      setMessageText(message); // Restore message text
    } finally {
      setIsTyping(false);
    }
  };

  const handleImagePicker = () => {
    Alert.alert(
      "Send Image",
      "Image sharing will be available in a future update",
      [{ text: "OK" }]
    );
  };

  if (roomLoading || messagesLoading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.tint} />
        <ThemedText className="mt-4">Loading chat...</ThemedText>
      </ThemedView>
    );
  }

  if (!chatRoom) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons
          name="chatbubbles-outline"
          size={64}
          color={colors.textSecondary}
        />
        <ThemedText className="text-xl font-semibold mt-4 mb-2">
          Chat Not Available
        </ThemedText>
        <ThemedText className="text-center text-gray-600 dark:text-gray-400 mb-6">
          Unable to load chat for this order.
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.back()}
          className="px-6 py-3 rounded-lg"
          style={{ backgroundColor: colors.tint }}
        >
          <Text className="text-white font-medium">Go Back</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const otherUser =
    user?.user_type === UserType.STUDENT ? chatRoom.vendor : chatRoom.student;

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ThemedView className="flex-1">
          {/* Header */}
          <View
            className="flex-row items-center p-4 border-b"
            style={{ borderColor: colors.border }}
          >
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View className="flex-1">
              <ThemedText className="text-lg font-semibold">
                {otherUser?.first_name} {otherUser?.last_name}
              </ThemedText>
              <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                Order #{chatRoom.order_id.slice(-6)}
                {chatRoom.store && ` • ${chatRoom.store.name}`}
              </ThemedText>
            </View>
            {otherUser?.profile_image && (
              <Image
                source={{ uri: otherUser.profile_image }}
                className="w-10 h-10 rounded-full"
              />
            )}
          </View>

          {/* Messages */}
          <FlatList
            ref={flatListRef}
            data={messages || []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isOwn={item.sender_id === user?.user_id}
                colors={colors}
              />
            )}
            className="flex-1"
            contentContainerStyle={{ paddingVertical: 16 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="flex-1 justify-center items-center p-8">
                <Ionicons
                  name="chatbubbles-outline"
                  size={48}
                  color={colors.textSecondary}
                />
                <ThemedText className="text-center text-gray-600 dark:text-gray-400 mt-4">
                  No messages yet. Start the conversation!
                </ThemedText>
              </View>
            }
          />

          {/* Message Input */}
          <View
            className="flex-row items-end p-4 border-t"
            style={{ borderColor: colors.border }}
          >
            <TouchableOpacity
              onPress={handleImagePicker}
              className="p-2 mr-2"
              disabled={isTyping}
            >
              <Ionicons
                name="camera-outline"
                size={24}
                color={isTyping ? colors.disabled : colors.tint}
              />
            </TouchableOpacity>
            <View
              className="flex-1 min-h-[40px] max-h-[100px] px-4 py-2 rounded-full border"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              <TextInput
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type a message..."
                placeholderTextColor={colors.textSecondary}
                multiline
                style={{
                  color: colors.text,
                  fontSize: 16,
                  maxHeight: 80,
                }}
                editable={!isTyping}
              />
            </View>
            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!messageText.trim() || isTyping}
              className="p-2 ml-2 rounded-full"
              style={{
                backgroundColor:
                  messageText.trim() && !isTyping
                    ? colors.tint
                    : colors.disabled,
              }}
            >
              {isTyping ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="send" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
