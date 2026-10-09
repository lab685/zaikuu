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
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { data: session } = useCurrentSession();
  const router = useRouter();
  const isAuthenticated = !!session;
  const { data } = useCurrentUser();
  const user = data?.user;
  const { mutateAsync: logout } = useLogout();

  const { data: userStats } = useUserStats(user?.user_id || "");
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = () => {
    if (isSigningOut) return;
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          setIsSigningOut(true);
          try {
            await logout();
            showSuccessToast("Success", "Logged out successfully!");
          } finally {
            setIsSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          <ProfileHeader />

          <UserStatusCard
            isAuthenticated={isAuthenticated}
            user={user}
            userStats={userStats}
            onLogout={handleLogout}
          />

          <TouchableOpacity
            onPress={handleLogout}
            disabled={isSigningOut}
            className="bg-red-500 px-8 py-3 rounded-2xl"
            activeOpacity={0.8}
          >
            <ThemedText className="text-white font-semibold">
              {isSigningOut ? "Signing Out..." : "Sign Out"}
            </ThemedText>
          </TouchableOpacity>

          <MenuOptionsList isAuthenticated={isAuthenticated} />

          <AppInfo />

          {/* <TouchableOpacity
            onPress={() => router.push("/test-notifications")}
            className="bg-red-500 px-8 py-3 rounded-2xl"
            activeOpacity={0.8}
          >
            <ThemedText className="text-white font-semibold">
              Test Notifications
            </ThemedText>
          </TouchableOpacity> */}

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
