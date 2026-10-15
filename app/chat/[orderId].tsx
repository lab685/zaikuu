import MessageBubble from "@/components/chat/MessageBubble";
import MessageInputBar from "@/components/chat/MessageInputBar";
import FullScreenImageViewer from "@/components/chat/FullScreenImageViewer";
import EmptyState from "@/components/EmptyState";
import { ImagePickerSheet } from "@/components/ImagePickerSheet";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ChatBubblesSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import UserAvatar from "@/components/UserAvatar";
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
import { SendMessageRequest } from "@/models/chatModels";
import * as Clipboard from "expo-clipboard";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { queryClient } from "@/utils/queryClient";
import { showSuccessToast } from "@/utils/toastUtils";
import Toast from "react-native-toast-message";
import { SafeAreaView } from "react-native-safe-area-context";

const MENU_WIDTH = 168;
const HIGHLIGHT_MS = 1600;

export default function ChatScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [attachedImage, setAttachedImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [viewerImage, setViewerImage] = useState<{
    url: string;
    caption?: string;
  } | null>(null);
  const [menu, setMenu] = useState<{
    message: ChatMessage;
    x: number;
    y: number;
  } | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const pendingScrollRef = useRef(false);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuAnim = useRef(new Animated.Value(0)).current;

  // Hooks
  const { data: chatRoom, isLoading: roomLoading } = useChatRoom(orderId || "");
  const { data: messages, isLoading: messagesLoading } = useChatMessages(
    chatRoom?.id || ""
  );
  const sendMessage = useSendMessage();
  const { mutate: markAsReadMutate } = useMarkMessagesAsRead();

  const otherUser =
    user?.user_type === UserType.STUDENT ? chatRoom?.vendor : chatRoom?.student;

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

      pendingScrollRef.current = true;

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

  useEffect(() => {
    if (messages && messages.length > 0) {
      pendingScrollRef.current = true;
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if (highlightTimer.current) clearTimeout(highlightTimer.current);
    };
  }, []);

  const buildReplySnippet = (msg: ChatMessage) => {
    const sender =
      msg.sender_id === user?.user_id
        ? user
        : user?.user_type === UserType.STUDENT
          ? chatRoom?.vendor
          : chatRoom?.student;
    const name =
      [sender?.first_name, sender?.last_name].filter(Boolean).join(" ") ||
      "User";
    const body =
      msg.message_type === MessageType.IMAGE && !msg.message
        ? "📷 Photo"
        : (msg.message ?? "");
    return `${name}: ${body}`.slice(0, 80);
  };

  const handleSend = async () => {
    if (!chatRoom || !user || isTyping) return;
    const text = messageText.trim();
    const attachment = attachedImage;
    if (!text && !attachment) return;

    const reply = replyTo;
    const payload: Omit<SendMessageRequest, "order_id"> = attachment
      ? {
          message: text,
          message_type: "image",
          image_file: attachment,
        }
      : { message: text, message_type: "text" };

    if (reply) {
      payload.reply_to_id = reply.id;
      payload.reply_snippet = buildReplySnippet(reply);
    }

    setMessageText("");
    setAttachedImage(null);
    setReplyTo(null);
    setIsTyping(true);

    try {
      await sendMessage.mutateAsync({
        roomId: chatRoom.id,
        senderId: user.user_id,
        senderType:
          user.user_type === UserType.STUDENT
            ? SenderType.STUDENT
            : SenderType.VENDOR,
        data: payload,
      });

      pendingScrollRef.current = true;
    } catch (error) {
      Toast.show({
        type: "error",
        text1: attachment ? "Failed to send image" : "Failed to send message",
        text2: "Please try again",
      });
      setMessageText(text); // Restore message text
      setAttachedImage(attachment); // Restore attachment
      setReplyTo(reply); // Restore reply context
    } finally {
      setIsTyping(false);
    }
  };

  const handleImageSelected = (uri: string, type: string, name: string) => {
    setAttachedImage({ uri, type, name });
  };

  const jumpToMessage = (id: string) => {
    const index = (messages || []).findIndex((m) => m.id === id);
    if (index < 0) return;
    flatListRef.current?.scrollToIndex({
      index,
      viewPosition: 0.5,
      animated: true,
    });
    setHighlightedId(id);
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(
      () => setHighlightedId(null),
      HIGHLIGHT_MS
    );
  };

  const handleScrollToIndexFailed = (info: {
    index: number;
    highestMeasuredFrameIndex: number;
    averageItemLength: number;
  }) => {
    flatListRef.current?.scrollToOffset({
      offset: Math.max(0, info.index * 120),
      animated: true,
    });
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: info.index,
        viewPosition: 0.5,
        animated: true,
      });
    }, 200);
  };

  const openMenu = (message: ChatMessage, x: number, y: number) => {
    menuAnim.setValue(0);
    setMenu({ message, x, y });
    Animated.timing(menuAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const closeMenu = () => setMenu(null);

  const handleMenuReply = () => {
    if (menu) setReplyTo(menu.message);
    closeMenu();
  };

  const handleMenuCopy = async () => {
    if (!menu) return;
    const copiedMessage = menu.message;
    closeMenu();
    const text =
      copiedMessage.message?.trim() ||
      (copiedMessage.message_type === MessageType.IMAGE ? "📷 Photo" : "");
    if (!text) return;
    await Clipboard.setStringAsync(text);
    showSuccessToast("Copied to clipboard");
  };

  const handleOpenProfile = () => {
    if (!chatRoom) return;
    if (otherUser?.id) {
      router.push({ pathname: "/user/[id]", params: { id: otherUser.id } });
    }
  };

  if (roomLoading) {
    return (
      <ThemedView className="flex-1 py-16 px-4">
        <ChatBubblesSkeleton />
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

  const dims = Dimensions.get("window");
  const menuLeft = menu
    ? Math.min(
        Math.max(8, menu.x - MENU_WIDTH / 2),
        dims.width - MENU_WIDTH - 8
      )
    : 0;
  const menuTop = menu ? Math.min(menu.y + 4, dims.height - 150) : 0;

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ThemedView className="flex-1">
            {/* Header */}
            <View
              className="flex-row items-center p-4 border-b"
              style={{ borderColor: colors.border }}
            >
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleOpenProfile}
                className="flex-1 flex-row items-center ml-4"
                activeOpacity={0.7}
              >
                <UserAvatar
                  uri={otherUser?.profile_image}
                  name={`${otherUser?.first_name || ""} ${
                    otherUser?.last_name || ""
                  }`.trim()}
                  size={40}
                  iconFallback
                />
                <View className="flex-1 ml-3">
                  <ThemedText
                    className="text-lg font-semibold"
                    numberOfLines={1}
                  >
                    {otherUser?.first_name} {otherUser?.last_name}
                  </ThemedText>
                  <ThemedText
                    className="text-sm text-gray-600 dark:text-gray-400"
                    numberOfLines={1}
                  >
                    Order #{chatRoom.order_id.slice(-6)}
                    {chatRoom.store && ` • ${chatRoom.store.name}`}
                  </ThemedText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {/* Messages */}
            {messagesLoading ? (
              <View className="flex-1 px-4">
                <ChatBubblesSkeleton />
              </View>
            ) : (
              <FlatList
                ref={flatListRef}
                data={messages || []}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => (
                  <MessageBubble
                    message={item}
                    isOwn={item.sender_id === user?.user_id}
                    pending={item.id.startsWith("temp-")}
                    grouped={
                      index > 0 &&
                      (messages || [])[index - 1].sender_id === item.sender_id
                    }
                    onImagePress={(url, caption) =>
                      setViewerImage({ url, caption })
                    }
                    reply_snippet={item.reply_snippet}
                    highlighted={highlightedId === item.id}
                    onJumpToReply={
                      item.reply_to_id
                        ? () => jumpToMessage(item.reply_to_id!)
                        : undefined
                    }
                    onReply={() => setReplyTo(item)}
                    onLongPress={(e) =>
                      openMenu(item, e.nativeEvent.pageX, e.nativeEvent.pageY)
                    }
                  />
                )}
                className="flex-1"
                contentContainerStyle={{ paddingVertical: 16 }}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => {
                  if (pendingScrollRef.current) {
                    pendingScrollRef.current = false;
                    requestAnimationFrame(() =>
                      flatListRef.current?.scrollToEnd({ animated: false })
                    );
                  }
                }}
                onScrollToIndexFailed={handleScrollToIndexFailed}
                ListEmptyComponent={
                  <EmptyState
                    icon="chatbubbles-outline"
                    title="No messages yet"
                    subtitle="Start the conversation!"
                  />
                }
              />
            )}

            {/* Attachment preview */}
            {attachedImage && (
              <View
                className="flex-row items-center px-4 py-2 border-t"
                style={{ borderColor: colors.border }}
              >
                <Image
                  source={{ uri: attachedImage.uri }}
                  className="w-12 h-12 rounded-lg"
                />
                <TouchableOpacity
                  onPress={() => setAttachedImage(null)}
                  className="w-9 h-9 items-center justify-center ml-2"
                  disabled={isTyping}
                >
                  <Ionicons
                    name="close-circle"
                    size={22}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Reply preview */}
            {replyTo && (
              <View
                className="flex-row items-center px-4 py-2 rounded-t-xl border-t"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View
                  style={{
                    width: 3,
                    height: 32,
                    borderRadius: 2,
                    backgroundColor: colors.tint,
                    marginRight: 10,
                  }}
                />
                <View className="flex-1">
                  <ThemedText
                    className="text-xs font-semibold"
                    style={{ color: colors.tint }}
                  >
                    Replying to
                  </ThemedText>
                  <ThemedText
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                    numberOfLines={1}
                  >
                    {buildReplySnippet(replyTo)}
                  </ThemedText>
                </View>
                <TouchableOpacity
                  onPress={() => setReplyTo(null)}
                  className="w-9 h-9 items-center justify-center"
                >
                  <Ionicons
                    name="close"
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Message Input */}
            <MessageInputBar
              value={messageText}
              onChangeText={setMessageText}
              onSend={handleSend}
              sending={isTyping}
              placeholder={attachedImage ? "Add a caption..." : undefined}
              showCamera
              onCameraPress={() => setShowImagePicker(true)}
              hasAttachment={!!attachedImage}
            />
          </ThemedView>
        </KeyboardAvoidingView>

        {/* Long-press menu overlay */}
        {menu && (
          <View style={StyleSheet.absoluteFill} className="z-50">
            <Pressable
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(0,0,0,0.2)" },
              ]}
              onPress={closeMenu}
            />
            <Animated.View
              style={{
                position: "absolute",
                left: menuLeft,
                top: menuTop,
                width: MENU_WIDTH,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
                elevation: 8,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
                opacity: menuAnim,
                transform: [{ scale: menuAnim }],
              }}
            >
              <TouchableOpacity
                className="flex-row items-center px-4 py-3"
                onPress={handleMenuReply}
                activeOpacity={0.6}
              >
                <Ionicons name="arrow-undo" size={18} color={colors.text} />
                <Text className="ml-3 text-sm" style={{ color: colors.text }}>
                  Reply
                </Text>
              </TouchableOpacity>
              <View style={{ height: 1, backgroundColor: colors.border }} />
              <TouchableOpacity
                className="flex-row items-center px-4 py-3"
                onPress={handleMenuCopy}
                activeOpacity={0.6}
              >
                <Ionicons name="copy-outline" size={18} color={colors.text} />
                <Text className="ml-3 text-sm" style={{ color: colors.text }}>
                  Copy
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        )}
      </GestureHandlerRootView>

      <ImagePickerSheet
        visible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onImageSelected={handleImageSelected}
        title="Send Image"
        allowsEditing={false}
      />

      <FullScreenImageViewer
        visible={!!viewerImage}
        imageUrl={viewerImage?.url ?? null}
        caption={viewerImage?.caption}
        onClose={() => setViewerImage(null)}
      />
    </SafeAreaView>
  );
}
