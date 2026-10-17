import ChatRoomItem from "@/components/chat/ChatRoomItem";
import EmptyState from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ListSkeleton, MediaListRowSkeleton } from "@/components/ui/Skeleton/ListSkeletons";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useChatRooms } from "@/hooks/useChat";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <View className="px-4 pt-4">
            <ListSkeleton itemCount={6} renderItem={() => <MediaListRowSkeleton />} />
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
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
            <EmptyState
              icon="chatbubbles-outline"
              title="No Conversations"
              subtitle="Your order conversations will appear here. Start by placing an order!"
              actionLabel="Contact Support"
              onAction={() => router.push("/support/chat")}
            />
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}
