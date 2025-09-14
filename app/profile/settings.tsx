import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useUserStats } from "@/hooks/useUsers";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SettingsOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  showArrow?: boolean;
  destructive?: boolean;
}

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { user, logout } = useAuth();

  const { data: userStats } = useUserStats(user?.id || "");

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            showSuccessToast("Success", "Signed out successfully!");
            router.replace("/");
          } catch (error) {
            showErrorToast("Error", "Failed to sign out");
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. All your data will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: () => {
            // In a real app, this would call an API to delete the account
            showErrorToast(
              "Not Implemented",
              "Account deletion is not yet implemented"
            );
          },
        },
      ]
    );
  };

  const handleContactSupport = () => {
    const email = "support@zaikuu.com";
    const subject = "Support Request";
    const body = `Hi ZaiKuu Support,\n\nI need help with:\n\n[Please describe your issue here]\n\nUser ID: ${user?.id}\nEmail: ${user?.email}`;

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailtoUrl).catch(() => {
      showErrorToast("Error", "Could not open email app");
    });
  };

  const handleRateApp = () => {
    // In a real app, this would open the app store
    showSuccessToast("Thank You!", "App store rating is not yet implemented");
  };

  const handleShareApp = () => {
    // In a real app, this would use the Share API
    showSuccessToast(
      "Coming Soon",
      "App sharing feature is not yet implemented"
    );
  };

  const accountOptions: SettingsOption[] = [
    {
      id: "edit-profile",
      title: "Edit Profile",
      subtitle: "Update your personal information",
      icon: "👤",
      action: () => router.push("/profile/edit"),
      showArrow: true,
    },
    {
      id: "addresses",
      title: "Delivery Addresses",
      subtitle: "Manage your delivery locations",
      icon: "📍",
      action: () => router.push("/profile/addresses"),
      showArrow: true,
    },
    {
      id: "notifications",
      title: "Notifications",
      subtitle: "Manage notification preferences",
      icon: "🔔",
      action: () => router.push("/profile/notifications"),
      showArrow: true,
    },
    {
      id: "favorites",
      title: "Favorites",
      subtitle: "Your favorite stores and products",
      icon: "❤️",
      action: () => router.push("/profile/favorites"),
      showArrow: true,
    },
  ];

  const appOptions: SettingsOption[] = [
    {
      id: "rate-app",
      title: "Rate ZaiKuu",
      subtitle: "Help us improve by rating the app",
      icon: "⭐",
      action: handleRateApp,
      showArrow: true,
    },
    {
      id: "share-app",
      title: "Share ZaiKuu",
      subtitle: "Tell your friends about ZaiKuu",
      icon: "📤",
      action: handleShareApp,
      showArrow: true,
    },
    {
      id: "contact-support",
      title: "Contact Support",
      subtitle: "Get help with your account or orders",
      icon: "💬",
      action: handleContactSupport,
      showArrow: true,
    },
  ];

  const dangerOptions: SettingsOption[] = [
    {
      id: "logout",
      title: "Sign Out",
      subtitle: "Sign out of your account",
      icon: "🚪",
      action: handleLogout,
      destructive: true,
    },
    {
      id: "delete-account",
      title: "Delete Account",
      subtitle: "Permanently delete your account and data",
      icon: "🗑️",
      action: handleDeleteAccount,
      destructive: true,
    },
  ];

  const renderOption = (option: SettingsOption) => (
    <TouchableOpacity
      key={option.id}
      onPress={option.action}
      className="flex-row items-center py-4 border-b border-gray-200 dark:border-gray-700"
    >
      <View className="w-8 h-8 items-center justify-center mr-3">
        <ThemedText className="text-lg">{option.icon}</ThemedText>
      </View>

      <View className="flex-1">
        <ThemedText
          type="defaultSemiBold"
          className={option.destructive ? "text-red-500" : ""}
        >
          {option.title}
        </ThemedText>
        {option.subtitle && (
          <ThemedText className="text-sm opacity-70 mt-1">
            {option.subtitle}
          </ThemedText>
        )}
      </View>

      {option.showArrow && <ThemedText className="opacity-40">›</ThemedText>}
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to access settings</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Settings</ThemedText>
          <View className="w-12" />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* User Info Card */}
          <View className="px-4 pt-6">
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 mb-6">
              <View className="flex-row items-center mb-3">
                {user.profile_image ? (
                  <View className="w-12 h-12 rounded-full bg-gray-300" />
                ) : (
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <ThemedText
                      className="text-lg font-bold"
                      style={{ color: colors.primary }}
                    >
                      {user.first_name.charAt(0).toUpperCase()}
                    </ThemedText>
                  </View>
                )}

                <View className="ml-3 flex-1">
                  <ThemedText type="defaultSemiBold">
                    {user.first_name} {user.last_name}
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70">
                    {user.email}
                  </ThemedText>
                  <ThemedText className="text-xs opacity-60 capitalize">
                    {user.user_type} Account
                  </ThemedText>
                </View>
              </View>

              {userStats && (
                <View className="flex-row justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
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
                      {userStats.favorite_stores}
                    </ThemedText>
                    <ThemedText className="text-xs opacity-60">
                      Favorites
                    </ThemedText>
                  </View>
                </View>
              )}
            </ThemedView>
          </View>

          {/* Theme Toggle */}
          <View className="px-4 mb-6">
            <View className="flex-row items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
              <View className="flex-row items-center">
                <View className="w-8 h-8 items-center justify-center mr-3">
                  <ThemedText className="text-lg">🎨</ThemedText>
                </View>
                <View>
                  <ThemedText type="defaultSemiBold">Theme</ThemedText>
                  <ThemedText className="text-sm opacity-70 mt-1">
                    Switch between light and dark mode
                  </ThemedText>
                </View>
              </View>
              <ThemeToggle size={24} />
            </View>
          </View>

          {/* Account Settings */}
          <View className="px-4">
            <ThemedText type="subtitle" className="mb-4">
              Account
            </ThemedText>
            {accountOptions.map(renderOption)}
          </View>

          {/* App Settings */}
          <View className="px-4 pt-6">
            <ThemedText type="subtitle" className="mb-4">
              App
            </ThemedText>
            {appOptions.map(renderOption)}
          </View>

          {/* Danger Zone */}
          <View className="px-4 pt-6 pb-8">
            <ThemedText type="subtitle" className="mb-4 text-red-500">
              Danger Zone
            </ThemedText>
            {dangerOptions.map(renderOption)}
          </View>

          {/* App Version */}
          <View className="px-4 pb-8 items-center">
            <ThemedText className="text-sm opacity-50 text-center">
              ZaiKuu v1.0.0
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center mt-1">
              Built with ❤️ for students
            </ThemedText>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
