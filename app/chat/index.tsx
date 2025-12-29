import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useChatRooms } from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType, UserType } from "@/models";
import { ChatRoomWithDetails } from "@/models/chatModels";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ChatRoomItemProps {
  room: ChatRoomWithDetails;
  colors: typeof Colors.light;
  userType: "student" | "vendor";
}

const ChatRoomItem: React.FC<ChatRoomItemProps> = ({
  room,
  colors,
  userType,
}) => {
  const otherUser = userType === "student" ? room.vendor : room.student;
  const lastMessage = room.last_message;

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 168) {
      return date.toLocaleDateString([], { weekday: "short" });
    } else {
      return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
    }
  };

  const getLastMessagePreview = () => {
    if (!lastMessage) return "No messages yet";
    if (lastMessage.message_type === MessageType.IMAGE) return "📷 Image";
    if (!lastMessage.message || !lastMessage.message.trim())
      return "No messages yet";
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
        {(room.unread_count ?? 0) > 0 && (
          <View
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.tint }}
          >
            <Text className="text-white text-xs font-bold">
              {(room.unread_count ?? 0) > 9 ? "9+" : room.unread_count}
            </Text>
          </View>
        )}
      </View>

      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <ThemedText className="font-semibold text-base">
            {otherUser?.first_name} {otherUser?.last_name}
          </ThemedText>
          {lastMessage && (
            <ThemedText className="text-xs text-gray-500 dark:text-gray-500">
              {formatTime(lastMessage.created_at)}
            </ThemedText>
          )}
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-1">
              Order #{room.order_id.slice(-6)}
              {room.store && ` • ${room.store.name}`}
            </ThemedText>
            <ThemedText
              className={`text-sm ${
                (room.unread_count ?? 0) > 0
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

export default function ChatListScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [refreshing, setRefreshing] = useState(false);

  const userTypeStr =
    user?.user_type === UserType.VENDOR ? "vendor" : "student";

  const {
    data: chatRooms,
    isLoading,
    refetch,
  } = useChatRooms(user?.user_id || "", userTypeStr);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.tint} />
          <ThemedText className="mt-4">Loading conversations...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText className="text-xl font-bold">Messages</ThemedText>
          </View>
          <TouchableOpacity onPress={() => router.push("/support/chat")}>
            <Ionicons
              name="help-circle-outline"
              size={24}
              color={colors.tint}
            />
          </TouchableOpacity>
        </View>

        <FlatList
          data={chatRooms || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatRoomItem room={item} colors={colors} userType={userTypeStr} />
          )}
          showsVerticalScrollIndicator={false}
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
                size={64}
                color={colors.textSecondary}
              />
              <ThemedText className="text-xl font-semibold mt-4 mb-2">
                No Conversations
              </ThemedText>
              <ThemedText className="text-center text-gray-600 dark:text-gray-400 mb-6">
                Your order conversations will appear here. Start by placing an
                order!
              </ThemedText>
              <TouchableOpacity
                onPress={() => router.push("/support/chat")}
                className="px-6 py-3 rounded-lg"
                style={{ backgroundColor: colors.tint }}
              >
                <Text className="text-white font-medium">Contact Support</Text>
              </TouchableOpacity>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}
