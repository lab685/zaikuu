import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { getUserInitials } from "@/helpers/profileHelpers";
import { useColorScheme } from "@/hooks/useColorScheme";
import { User } from "@/models/authModels";
import { UserStatsData } from "@/models/uiModels";
import { getUserTypeLabel } from "@/utils/commonUtils";
import { router } from "expo-router";
import React from "react";
import { Image, TouchableOpacity, View } from "react-native";

interface UserStatusCardProps {
  isAuthenticated: boolean;
  user?: User | null;
  userStats?: UserStatsData;
  onLogout: () => void;
  isSigningOut?: boolean;
}

export function UserStatusCard({
  isAuthenticated,
  user,
  userStats,
  onLogout,
  isSigningOut,
}: UserStatusCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 mb-6">
      <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <View className="items-center">
          {isAuthenticated && user ? (
            <>
              {/* Profile Image */}
              {user.profile_image ? (
                <Image
                  source={{ uri: user.profile_image }}
                  className="w-20 h-20 rounded-full mb-4"
                />
              ) : (
                <View
                  className="w-20 h-20 rounded-full items-center justify-center mb-4"
                  style={{ backgroundColor: colors.primary + "20" }}
                >
                  <ThemedText
                    className="text-2xl font-bold"
                    style={{ color: colors.primary }}
                  >
                    {getUserInitials(user.first_name)}
                  </ThemedText>
                </View>
              )}

              <ThemedText type="subtitle" className="mb-2">
                Welcome, {user.first_name}!
              </ThemedText>
              <ThemedText className="text-center opacity-70 mb-2">
                {user.email}
              </ThemedText>
              {user.phone_no && (
                <ThemedText className="text-center opacity-70 mb-2">
                  {user.phone_no}
                </ThemedText>
              )}
              <ThemedText className="text-center opacity-60 text-sm mb-4 capitalize">
                {getUserTypeLabel(user.user_type)} Account
              </ThemedText>

              {/* User Stats */}
              {userStats && (
                <View className="flex-row justify-between w-full mb-4 px-4">
                  <View className="items-center">
                    <ThemedText type="defaultSemiBold">
                      {userStats.total_orders}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Orders
                    </ThemedText>
                  </View>
                  <View className="items-center">
                    <ThemedText type="defaultSemiBold">
                      ₹{userStats.total_spent.toFixed(2)}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Spent
                    </ThemedText>
                  </View>
                  <View className="items-center">
                    <ThemedText type="defaultSemiBold">
                      {userStats.total_favorites}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Favorites
                    </ThemedText>
                  </View>
                </View>
              )}

              <TouchableOpacity
                onPress={onLogout}
                className="bg-red-500 px-8 py-3 rounded-2xl"
                activeOpacity={0.8}
              >
                <ThemedText className="text-white font-semibold">
                  {isSigningOut ? "Signing Out..." : "Sign Out"}
                </ThemedText>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View
                className="w-20 h-20 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: colors.primary + "20" }}
              >
                <IconSymbol name="person" size={32} color={colors.primary} />
              </View>

              <ThemedText type="subtitle" className="mb-2">
                Welcome to Zaikuu!
              </ThemedText>
              <ThemedText className="text-center opacity-70 mb-4">
                Sign in to access personalized features, track orders, and save
                your favorites
              </ThemedText>

              <TouchableOpacity
                onPress={() => router.push("/auth/login")}
                className="px-8 py-3 rounded-2xl"
                style={{ backgroundColor: colors.primary }}
                activeOpacity={0.8}
              >
                <ThemedText className="text-white font-semibold">
                  Sign In / Register
                </ThemedText>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ThemedView>
    </View>
  );
}
