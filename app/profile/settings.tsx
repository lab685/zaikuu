import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useLogout } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Switch,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { mutateAsync: logout } = useLogout();

  const [isSigningOut, setIsSigningOut] = useState(false);

  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: false,
    locationServices: true,
    autoLogout: false,
    biometricAuth: false,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "You will be redirected to our website to complete account deletion. This action has a 30-day grace period.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            Linking.openURL("https://zaikuu-landing.vercel.app/delete-account");
          },
        },
      ]
    );
  };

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
            router.replace("/auth/login");
          } finally {
            setIsSigningOut(false);
          }
        },
      },
    ]);
  };

  const settingsOptions = [
    {
      title: "Notifications",
      items: [
        {
          title: "Push Notifications",
          subtitle: "Receive push notifications",
          key: "pushNotifications" as const,
          type: "toggle" as const,
        },
        {
          title: "Email Notifications",
          subtitle: "Receive email updates",
          key: "emailNotifications" as const,
          type: "toggle" as const,
        },
        {
          title: "Notification Settings",
          subtitle: "Manage detailed notification preferences",
          type: "navigation" as const,
          onPress: () => router.push("/profile/notifications"),
        },
      ],
    },
    {
      title: "Privacy & Security",
      items: [
        {
          title: "Logged In Devices",
          subtitle: "Manage devices where you're logged in",
          type: "navigation" as const,
          onPress: () => router.push("/profile/devices"),
        },
        {
          title: "Location Services",
          subtitle: "Allow location access for delivery",
          key: "locationServices" as const,
          type: "toggle" as const,
        },
        {
          title: "Biometric Authentication",
          subtitle: "Use fingerprint or face ID",
          key: "biometricAuth" as const,
          type: "toggle" as const,
        },
        {
          title: "Auto Logout",
          subtitle: "Automatically sign out after inactivity",
          key: "autoLogout" as const,
          type: "toggle" as const,
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          title: "Edit Profile",
          subtitle: "Update your personal information",
          type: "navigation" as const,
          onPress: () => router.push("/profile/edit"),
        },
        {
          title: "Change Password",
          subtitle: "Update your account password",
          type: "navigation" as const,
          // TODO: Create this change-password screen
          onPress: () => router.push("/profile/change-password"),
        },
        {
          title: "Delivery Addresses",
          subtitle: "Manage your delivery locations",
          type: "navigation" as const,
          onPress: () => router.push("/profile/addresses"),
        },
        {
          title: "Send feedback",
          subtitle: "Share bugs, ideas, or general feedback",
          type: "navigation" as const,
          onPress: () => router.push("/feedback"),
        },
      ],
    },
  ];

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Settings</ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Theme Section */}
          <View className="px-4 py-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Appearance
            </ThemedText>
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View
                    className="p-3 rounded-xl mr-4"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <IconSymbol
                      name="brightness-6"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View className="flex-1">
                    <ThemedText type="defaultSemiBold" className="mb-1">
                      Theme
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Switch between light and dark mode
                    </ThemedText>
                  </View>
                </View>
                <ThemeToggle />
              </View>
            </ThemedView>
          </View>

          {/* Settings Sections */}
          {settingsOptions.map((section, sectionIndex) => (
            <View key={sectionIndex} className="px-4 pb-6">
              <ThemedText type="defaultSemiBold" className="mb-4">
                {section.title}
              </ThemedText>
              <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
                {section.items.map((item, itemIndex) => (
                  <View key={itemIndex}>
                    <TouchableOpacity
                      onPress={
                        item.type === "navigation" ? item.onPress : undefined
                      }
                      disabled={item.type === "toggle"}
                      className="p-4"
                      activeOpacity={item.type === "navigation" ? 0.7 : 1}
                    >
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <ThemedText type="defaultSemiBold" className="mb-1">
                            {item.title}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70">
                            {item.subtitle}
                          </ThemedText>
                        </View>
                        {item.type === "toggle" && item.key && (
                          <Switch
                            value={settings[item.key]}
                            onValueChange={() => handleToggle(item.key!)}
                            trackColor={{
                              false: colors.text + "20",
                              true: colors.primary + "60",
                            }}
                            thumbColor={
                              settings[item.key]
                                ? colors.primary
                                : colors.text + "40"
                            }
                          />
                        )}
                        {item.type === "navigation" && (
                          <IconSymbol
                            name="chevron-right"
                            size={20}
                            color={colors.text + "60"}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                    {itemIndex < section.items.length - 1 && (
                      <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
                    )}
                  </View>
                ))}
              </ThemedView>
            </View>
          ))}

          {/* Danger Zone */}
          <View className="px-4 pb-8">
            <ThemedText type="defaultSemiBold" className="mb-4 text-red-500">
              Danger Zone
            </ThemedText>
            <ThemedView className="rounded-2xl border border-red-200 dark:border-red-800">
              <TouchableOpacity
                onPress={handleLogout}
                disabled={isSigningOut}
                className="p-4 border-b border-red-200 dark:border-red-800"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <View className="p-3 rounded-xl mr-4 bg-red-100 dark:bg-red-900/30">
                    <IconSymbol
                      name="arrow-right-alt"
                      size={20}
                      color="#EF4444"
                    />
                  </View>
                  <View className="flex-1">
                    <ThemedText
                      type="defaultSemiBold"
                      className="mb-1 text-red-500"
                    >
                      {isSigningOut ? "Signing Out..." : "Sign Out"}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Sign out of your account
                    </ThemedText>
                  </View>
                  {isSigningOut && (
                    <ActivityIndicator size="small" color="#EF4444" />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDeleteAccount}
                className="p-4"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <View className="p-3 rounded-xl mr-4 bg-red-100 dark:bg-red-900/30">
                    <IconSymbol name="delete" size={20} color="#EF4444" />
                  </View>
                  <View className="flex-1">
                    <ThemedText
                      type="defaultSemiBold"
                      className="mb-1 text-red-500"
                    >
                      Delete Account
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Permanently delete your account and data
                    </ThemedText>
                  </View>
                </View>
              </TouchableOpacity>
            </ThemedView>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
