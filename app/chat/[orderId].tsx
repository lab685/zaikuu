import MessageBubble from "@/components/chat/MessageBubble";
import MessageInputBar from "@/components/chat/MessageInputBar";
import EmptyState from "@/components/EmptyState";
import { ImagePickerSheet } from "@/components/ImagePickerSheet";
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
import { SenderType, UserType } from "@/models/enums";
import { ChatMessage } from "@/models/database";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { queryClient } from "@/utils/queryClient";
import Toast from "react-native-toast-message";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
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

  const handleImageSelected = async (uri: string, type: string, name: string) => {
    if (!chatRoom || !user) return;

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
          message: "",
          message_type: "image",
          image_file: { uri, name, type },
        },
      });

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to send image",
        text2: "Please try again",
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleOpenProfile = () => {
    if (!chatRoom) return;
    if (user?.user_type === UserType.STUDENT) {
      if (chatRoom.store?.id) router.push(`/vendor/${chatRoom.store.id}`);
    } else if (otherUser?.id) {
      router.push({ pathname: "/user/[id]", params: { id: otherUser.id } });
    }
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
        behavior={Platform.OS === "ios" ? "padding" : undefined}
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
            <TouchableOpacity
              onPress={handleOpenProfile}
              className="flex-1 flex-row items-center"
              activeOpacity={0.7}
            >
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
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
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
              />
            )}
            className="flex-1"
            contentContainerStyle={{ paddingVertical: 16 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="chatbubbles-outline"
                title="No messages yet"
                subtitle="Start the conversation!"
              />
            }
          />

          {/* Message Input */}
          <MessageInputBar
            value={messageText}
            onChangeText={setMessageText}
            onSend={handleSendMessage}
            sending={isTyping}
            showCamera
            onCameraPress={() => setShowImagePicker(true)}
          />
        </ThemedView>
      </KeyboardAvoidingView>

      <ImagePickerSheet
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onImageSelected={handleImageSelected}
        title="Send Image"
      />
    </SafeAreaView>
  );
}
