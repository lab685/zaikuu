import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useUserPublicProfile } from "@/hooks/useUsers";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UserPublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: profile, isLoading, error } = useUserPublicProfile(id);

  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Anonymous";
  const initials = (
    `${profile?.first_name?.[0] ?? ""}${profile?.last_name?.[0] ?? ""}` || "?"
  ).toUpperCase();
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : null;

  const backButton = (
    <View className="absolute top-4 left-4 z-10">
      <TouchableOpacity
        onPress={() => router.back()}
        className="bg-black/50 p-3 rounded-full"
      >
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          {backButton}
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText className="mt-4 opacity-70">Loading profile...</ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          {backButton}
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="person-circle-outline" size={48} color="#EF4444" />
            <ThemedText type="subtitle" className="mt-4 mb-2 text-center">
              Profile unavailable
            </ThemedText>
            <ThemedText className="text-center opacity-70">
              {error?.message || "User not found"}
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {backButton}
        <View className="flex-1 justify-center items-center px-6">
          {profile.profile_image ? (
            <Image
              source={{ uri: profile.profile_image }}
              style={{ width: 128, height: 128 }}
              className="rounded-full"
              contentFit="cover"
            />
          ) : (
            <View className="w-32 h-32 rounded-full bg-primary-100 dark:bg-primary-900/30 items-center justify-center">
              <Text
                className="text-primary-600 dark:text-primary-400"
                style={{ fontSize: 44, fontWeight: "600" }}
              >
                {initials}
              </Text>
            </View>
          )}
          <ThemedText type="title" className="mt-6 text-center">
            {fullName}
          </ThemedText>
          {memberSince && (
            <ThemedText className="mt-2 text-sm opacity-60">
              Member since {memberSince}
            </ThemedText>
          )}
        </View>
      </ThemedView>
    </SafeAreaView>
  );
}
