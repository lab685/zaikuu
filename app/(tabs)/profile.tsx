import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useCurrentSession, useCurrentUser, useLogout } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useUserStats } from "@/hooks/useUsers";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React from "react";
import { Image, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MenuOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  requiresAuth?: boolean;
}

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: session } = useCurrentSession();
  const isAuthenticated = !!session;
  const { data } = useCurrentUser();
  const user = data?.user;
  console.log('user is: ', user);
  const { mutateAsync: logout } = useLogout();

  const { data: userStats } = useUserStats(user?.user_id || "");

  const handleAuthAction = (actionName: string) => {
    showInfoToast("Login Required", `Please log in to access ${actionName}`);
    setTimeout(() => router.push("/auth/login"), 1000);
  };

  const menuOptions: MenuOption[] = [
    {
      id: "1",
      title: "Edit Profile",
      subtitle: "Update your personal information",
      icon: "person",
      action: () =>
        isAuthenticated
          ? router.push("/profile/edit")
          : handleAuthAction("profile editing"),
      requiresAuth: true,
    },
    {
      id: "2",
      title: "Delivery Addresses",
      subtitle: "Manage your delivery locations",
      icon: "location-on",
      action: () =>
        isAuthenticated
          ? router.push("/profile/addresses")
          : handleAuthAction("address management"),
      requiresAuth: true,
    },
    {
      id: "3",
      title: "Order History",
      subtitle: "View your past orders",
      icon: "history",
      action: () => router.push("/(tabs)/orders"),
      requiresAuth: true,
    },
    {
      id: "4",
      title: "Favorites",
      subtitle: "Your favorite vendors and items",
      icon: "favorite",
      action: () =>
        isAuthenticated
          ? router.push("/profile/favorites")
          : handleAuthAction("favorites"),
      requiresAuth: true,
    },
    {
      id: "5",
      title: "Notifications",
      subtitle: "Manage notification preferences",
      icon: "notifications",
      action: () =>
        isAuthenticated
          ? router.push("/profile/notifications")
          : handleAuthAction("notifications"),
      requiresAuth: true,
    },
    {
      id: "6",
      title: "Messages",
      subtitle: "Chat with vendors and support",
      icon: "message",
      action: () =>
        isAuthenticated ? router.push("/chat") : handleAuthAction("messages"),
      requiresAuth: true,
    },
    {
      id: "7",
      title: "Settings",
      subtitle: "Account settings and preferences",
      icon: "settings",
      action: () =>
        isAuthenticated
          ? router.push("/profile/settings")
          : handleAuthAction("settings"),
      requiresAuth: true,
    },
    {
      id: "8",
      title: "Help & Support",
      subtitle: "Get help and contact support",
      icon: "help",
      action: () => router.push("/help"),
      requiresAuth: false,
    },
    {
      id: "9",
      title: "About",
      subtitle: "Learn more about Zaikuu",
      icon: "info",
      action: () => router.push("/about"),
      requiresAuth: false,
    },
  ];

  console.log('isauthenticated, user: ', isAuthenticated, user, Boolean(isAuthenticated))

  const handleLogout = async () => {
    await logout();
    showSuccessToast("Success", "Logged out successfully!");
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Theme Toggle Button */}
        <View className="absolute top-4 right-4 z-10">
          <ThemeToggle size={28} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="px-4 pt-6 pb-6">
            <ThemedText type="title" className="mb-2">
              Profile
            </ThemedText>
            <ThemedText className="opacity-70">
              Manage your account and preferences
            </ThemedText>
          </View>

          {/* User Status Card */}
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
                          {user.first_name?.charAt(0).toUpperCase() ?? 'U'}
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
                      {user.user_type} Account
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
                            ${userStats.total_spent.toFixed(2)}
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
                      onPress={handleLogout}
                      className="bg-red-500 px-8 py-3 rounded-2xl"
                      activeOpacity={0.8}
                    >
                      <ThemedText className="text-white font-semibold">
                        Sign Out
                      </ThemedText>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View
                      className="w-20 h-20 rounded-full items-center justify-center mb-4"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <IconSymbol
                        name="person"
                        size={32}
                        color={colors.primary}
                      />
                    </View>

                    <ThemedText type="subtitle" className="mb-2">
                      Welcome to Zaikuu!
                    </ThemedText>
                    <ThemedText className="text-center opacity-70 mb-4">
                      Sign in to access personalized features, track orders, and
                      save your favorites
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

          {/* Menu Options */}
          <View className="px-4">
            {menuOptions.map((option) => (
              <View key={option.id} className="mb-3">
                <TouchableOpacity onPress={option.action} activeOpacity={0.8}>
                  <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center" style={{ gap: 16 }}>
                      <View
                        className="p-3 rounded-xl"
                        style={{ backgroundColor: colors.primary + "20" }}
                      >
                        <IconSymbol
                          name={option.icon as any}
                          size={20}
                          color={colors.primary}
                        />
                      </View>

                      <View className="flex-1">
                        <ThemedText type="defaultSemiBold" className="mb-1">
                          {option.title}
                          {option.requiresAuth && !isAuthenticated && (
                            <ThemedText className="text-xs opacity-50">
                              {" "}
                              (Login Required)
                            </ThemedText>
                          )}
                        </ThemedText>
                        {option.subtitle && (
                          <ThemedText className="text-sm opacity-70">
                            {option.subtitle}
                          </ThemedText>
                        )}
                      </View>

                      <IconSymbol
                        name="chevron-right"
                        size={20}
                        color={colors.text + "60"}
                      />
                    </View>
                  </ThemedView>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* App Info */}
          <View className="px-4 py-6 items-center">
            <ThemedText className="text-sm opacity-50 text-center mb-2">
              Zaikuu - Connecting Students with Local Vendors
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center">
              Version 1.0.0
            </ThemedText>
          </View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
