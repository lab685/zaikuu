import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import {
  useChatMessages,
  useChatRoom,
  useMarkMessagesAsRead,
  useSendMessage,
} from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType } from "@/models";
import { ChatMessage } from "@/models/database";
import { realtimeService } from "@/utils/realtimeService";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  colors: typeof Colors.light;
  isPending?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  colors,
  isPending,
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
          opacity: isPending ? 0.6 : 1,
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
        <View className="flex-row items-center gap-1 mt-1">
          <Text
            className="text-xs"
            style={{
              color: isOwn ? "rgba(255,255,255,0.7)" : colors.textSecondary,
            }}
          >
            {formatTime(message.created_at)}
          </Text>
          {isPending && (
            <Ionicons
              name="time-outline"
              size={12}
              color={isOwn ? "rgba(255,255,255,0.7)" : colors.textSecondary}
            />
          )}
        </View>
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
  const [refreshing, setRefreshing] = useState(false);
  const [optimisticMessages, setOptimisticMessages] = useState<
    (ChatMessage & { isPending?: boolean })[]
  >([]);
  const flatListRef = useRef<FlatList>(null);

  const { data: chatRoom, isLoading: roomLoading } = useChatRoom(orderId || "");
  const {
    data: messages,
    isLoading: messagesLoading,
    refetch,
  } = useChatMessages(chatRoom?.id || "");
  const sendMessage = useSendMessage();
  const markAsRead = useMarkMessagesAsRead();

  // Combine real messages with optimistic messages
  const allMessages = useMemo(() => {
    const realMessages = messages || [];
    return [...realMessages, ...optimisticMessages];
  }, [messages, optimisticMessages]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Realtime subscription using realtimeService
  useEffect(() => {
    if (!chatRoom?.id) return;

    const unsubscribe = realtimeService.subscribeToChatMessages(
      chatRoom.id,
      (payload) => {
        if (payload.eventType === "INSERT") {
          const newMessage = payload.new as ChatMessage;

          // Remove matching optimistic message
          setOptimisticMessages((prev) =>
            prev.filter(
              (msg) =>
                !(
                  msg.message === newMessage.message &&
                  msg.sender_id === newMessage.sender_id
                )
            )
          );

          // Refetch to get the real message
          refetch();

          // Mark as read if from other user
          if (newMessage.sender_id !== user?.user_id) {
            markAsRead.mutate({
              roomId: chatRoom.id,
              userId: user?.user_id || "",
            });
          }

          // Scroll to bottom
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }
      }
    );

    return () => unsubscribe();
  }, [chatRoom?.id, user?.user_id, refetch, markAsRead]);

  // Mark messages as read on enter
  useEffect(() => {
    if (chatRoom?.id && user?.user_id) {
      markAsRead.mutate({
        roomId: chatRoom.id,
        userId: user.user_id,
      });
    }
  }, [chatRoom?.id, user?.user_id, markAsRead]);

  // Auto-scroll when messages change
  useEffect(() => {
    if (allMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  }, [allMessages.length]);

  const handleSendMessage = useCallback(async () => {
    if (!messageText.trim() || !chatRoom || !user) return;

    const message = messageText.trim();
    const tempId = `temp-${Date.now()}`;
    const senderType = user.user_type === 0 ? 0 : 1;

    // Create optimistic message
    const optimisticMessage: ChatMessage & { isPending: boolean } = {
      id: tempId,
      room_id: chatRoom.id,
      sender_id: user.user_id,
      sender_type: senderType,
      message,
      message_type: MessageType.TEXT,
      created_at: new Date().toISOString(),
      isPending: true,
    };

    // Add optimistic message
    setOptimisticMessages((prev) => [...prev, optimisticMessage]);

    // Clear input
    setMessageText("");

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 50);

    try {
      await sendMessage.mutateAsync({
        roomId: chatRoom.id,
        senderId: user.user_id,
        senderType,
        data: {
          message,
          message_type: "text",
        },
      });
      // Real-time subscription will handle removing optimistic message
    } catch (error) {
      // Remove optimistic message on error
      setOptimisticMessages((prev) => prev.filter((msg) => msg.id !== tempId));

      // Restore message text
      setMessageText(message);

      Toast.show({
        type: "error",
        text1: "Failed to send message",
        text2: "Please try again",
      });
    }
  }, [messageText, chatRoom, user, sendMessage]);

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

  const otherUser = user?.user_type === 0 ? chatRoom.vendor : chatRoom.student;

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <View
          className="flex-row items-center px-4 py-3 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            {otherUser?.profile_image && (
              <Image
                source={{ uri: otherUser.profile_image }}
                className="w-10 h-10 rounded-full mr-3"
              />
            )}
            <View className="flex-1">
              <ThemedText className="text-lg font-semibold">
                {otherUser?.first_name} {otherUser?.last_name}
              </ThemedText>
              <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                Order #{chatRoom.order_id.slice(-6)}
                {chatRoom.store && ` • ${chatRoom.store.name}`}
              </ThemedText>
            </View>
          </View>
        </View>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <FlatList
            ref={flatListRef}
            data={allMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isOwn={item.sender_id === user?.user_id}
                colors={colors}
                isPending={(item as any).isPending}
              />
            )}
            className="flex-1"
            contentContainerStyle={{ paddingVertical: 16 }}
            showsVerticalScrollIndicator={false}
            keyboardDismissMode="interactive"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.tint}
                colors={[colors.tint]}
              />
            }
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

          <View
            className="flex-row items-center px-4 py-3 border-t"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.background,
            }}
          >
            <View
              className="flex-1 mx-2 px-4 py-2 rounded-full border"
              style={{
                borderColor: colors.border,
                backgroundColor: colors.surface,
                minHeight: 40,
                maxHeight: 100,
              }}
            >
              <TextInput
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type a message..."
                placeholderTextColor={colors.textSecondary}
                multiline
                onSubmitEditing={handleSendMessage}
                blurOnSubmit={false}
                style={{
                  color: colors.text,
                  fontSize: 16,
                  maxHeight: 80,
                  paddingTop: Platform.OS === "ios" ? 8 : 6,
                }}
              />
            </View>

            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!messageText.trim()}
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{
                backgroundColor: messageText.trim()
                  ? colors.tint
                  : colors.disabled,
              }}
            >
              <Ionicons name="send" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
