import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Switch, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface NotificationSettings {
  orderUpdates: boolean;
  newOffers: boolean;
  chatMessages: boolean;
  systemAnnouncements: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export default function NotificationsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { user } = useAuth();

  const [settings, setSettings] = useState<NotificationSettings>({
    orderUpdates: true,
    newOffers: true,
    chatMessages: true,
    systemAnnouncements: true,
    emailNotifications: true,
    pushNotifications: true,
    soundEnabled: true,
    vibrationEnabled: true,
  });

  const handleToggle = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));

    // In a real app, you would save this to the backend
    showSuccessToast("Success", "Notification preferences updated!");
  };

  const renderSettingItem = (
    title: string,
    subtitle: string,
    key: keyof NotificationSettings,
    disabled = false
  ) => (
    <View className="flex-row items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700">
      <View className="flex-1 mr-4">
        <ThemedText
          type="defaultSemiBold"
          className={disabled ? "opacity-50" : ""}
        >
          {title}
        </ThemedText>
        <ThemedText
          className={`text-sm mt-1 ${disabled ? "opacity-30" : "opacity-70"}`}
        >
          {subtitle}
        </ThemedText>
      </View>
      <Switch
        value={settings[key]}
        onValueChange={() => handleToggle(key)}
        disabled={disabled}
        trackColor={{ false: colors.text + "20", true: colors.primary + "60" }}
        thumbColor={settings[key] ? colors.primary : colors.text + "40"}
      />
    </View>
  );

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>
            Please log in to manage notification preferences
          </ThemedText>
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
          <ThemedText type="subtitle">Notifications</ThemedText>
          <View className="w-12" />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* General Notifications */}
          <View className="px-4 pt-6">
            <ThemedText type="subtitle" className="mb-4">
              General Notifications
            </ThemedText>

            {renderSettingItem(
              "Push Notifications",
              "Receive notifications on your device",
              "pushNotifications"
            )}

            {renderSettingItem(
              "Email Notifications",
              "Receive notifications via email",
              "emailNotifications"
            )}
          </View>

          {/* Content Notifications */}
          <View className="px-4 pt-6">
            <ThemedText type="subtitle" className="mb-4">
              Content Notifications
            </ThemedText>

            {renderSettingItem(
              "Order Updates",
              "Get notified about order status changes",
              "orderUpdates",
              !settings.pushNotifications
            )}

            {renderSettingItem(
              "Chat Messages",
              "Notifications for new chat messages",
              "chatMessages",
              !settings.pushNotifications
            )}

            {renderSettingItem(
              "New Offers & Promotions",
              "Get notified about special deals and offers",
              "newOffers",
              !settings.pushNotifications
            )}

            {renderSettingItem(
              "System Announcements",
              "Important updates from ZaiKuu",
              "systemAnnouncements",
              !settings.pushNotifications
            )}
          </View>

          {/* Sound & Vibration */}
          <View className="px-4 pt-6">
            <ThemedText type="subtitle" className="mb-4">
              Sound & Vibration
            </ThemedText>

            {renderSettingItem(
              "Sound",
              "Play sound for notifications",
              "soundEnabled",
              !settings.pushNotifications
            )}

            {renderSettingItem(
              "Vibration",
              "Vibrate for notifications",
              "vibrationEnabled",
              !settings.pushNotifications
            )}
          </View>

          {/* Information */}
          <View className="px-4 pt-6 pb-8">
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
              <ThemedText type="defaultSemiBold" className="mb-2">
                About Notifications
              </ThemedText>
              <ThemedText className="text-sm opacity-70 leading-5">
                You can manage your notification preferences here. Some
                notifications like order updates are important for your
                experience and cannot be disabled when push notifications are
                enabled.
              </ThemedText>
            </ThemedView>
          </View>

          {/* Quick Actions */}
          <View className="px-4 pb-8">
            <TouchableOpacity
              onPress={() => {
                setSettings({
                  orderUpdates: true,
                  newOffers: false,
                  chatMessages: true,
                  systemAnnouncements: true,
                  emailNotifications: false,
                  pushNotifications: true,
                  soundEnabled: false,
                  vibrationEnabled: true,
                });
                showSuccessToast("Success", "Essential notifications enabled!");
              }}
              className="bg-blue-500 rounded-2xl p-4 mb-3"
            >
              <ThemedText className="text-white font-semibold text-center">
                Enable Essential Only
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setSettings({
                  orderUpdates: false,
                  newOffers: false,
                  chatMessages: false,
                  systemAnnouncements: false,
                  emailNotifications: false,
                  pushNotifications: false,
                  soundEnabled: false,
                  vibrationEnabled: false,
                });
                showSuccessToast("Success", "All notifications disabled!");
              }}
              className="border border-gray-300 dark:border-gray-600 rounded-2xl p-4"
            >
              <ThemedText className="text-center font-semibold">
                Disable All Notifications
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
