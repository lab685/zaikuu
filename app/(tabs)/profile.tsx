import {
  AppInfo,
  MenuOptionsList,
  ProfileHeader,
  UserStatusCard,
} from "@/components/StudentSide/StudentProfile";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useCurrentSession, useCurrentUser, useLogout } from "@/hooks";
import { useUserStats } from "@/hooks/useUsers";
import { showSuccessToast } from "@/utils/toastUtils";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { data: session } = useCurrentSession();
  const router = useRouter();
  const isAuthenticated = !!session;
  const { data } = useCurrentUser();
  const user = data?.user;
  const { mutateAsync: logout } = useLogout();

  const { data: userStats } = useUserStats(user?.user_id || "");

  const handleLogout = async () => {
    await logout();
    showSuccessToast("Success", "Logged out successfully!");
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          <ProfileHeader />

          <UserStatusCard
            isAuthenticated={isAuthenticated}
            user={user as any}
            userStats={userStats as any}
            onLogout={handleLogout}
          />

          <MenuOptionsList isAuthenticated={isAuthenticated} />

          <AppInfo />

          <TouchableOpacity
            onPress={() => router.push("/test-notifications")}
            className="bg-red-500 px-8 py-3 rounded-2xl"
            activeOpacity={0.8}
          >
            <ThemedText className="text-white font-semibold">
              Test Notifications
            </ThemedText>
          </TouchableOpacity>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
