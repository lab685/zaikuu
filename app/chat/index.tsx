import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useChatRooms } from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { MessageType, UserType } from "@/models/enums";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "";
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 168) {
      // Less than a week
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

export default function ChatListScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: chatRooms, isLoading } = useChatRooms(
    user?.user_id || "",
    user?.user_type || UserType.STUDENT
  );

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
        {/* Header */}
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
          <TouchableOpacity
            onPress={() => router.push("/support/chat")}
            className="flex-row items-center px-3 py-2 rounded-full"
            style={{ backgroundColor: "#6366F1" }}
          >
            <Ionicons name="headset-outline" size={16} color="white" />
            <Text className="text-white text-xs font-semibold ml-1.5">
              Support
            </Text>
          </TouchableOpacity>
        </View>

        {/* Chat Rooms List */}
        <FlatList
          data={chatRooms || []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatRoomItem
              room={item}
              colors={colors}
              userType={user?.user_type || UserType.STUDENT}
            />
          )}
          showsVerticalScrollIndicator={false}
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
                className="px-6 py-3 rounded-lg flex-row items-center"
                style={{ backgroundColor: "#6366F1" }}
              >
                <Ionicons name="headset-outline" size={18} color="white" />
                <Text className="text-white font-medium ml-2">
                  Contact Support
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}
