import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { Colors } from "@/constants/Colors";
import {
  useCurrentUser,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { UserType } from "@/models/enums";
import { notificationService } from "@/utils/notificationService";
import { showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [quietHoursStart, setQuietHoursStart] = useState("22:00");
  const [quietHoursEnd, setQuietHoursEnd] = useState("08:00");

  const {
    data: preferences,
    isLoading,
    refetch,
  } = useNotificationPreferences(user?.user_id || "");

  const updatePreferences = useUpdateNotificationPreferences();

  useEffect(() => {
    if (preferences) {
      setQuietHoursStart(preferences.quiet_hours_start || "22:00");
      setQuietHoursEnd(preferences.quiet_hours_end || "08:00");
    }
  }, [preferences]);

  const handleToggle = async (key: string, value?: boolean) => {
    if (!user?.user_id || !preferences) return;

    const newValue = value !== undefined ? value : !preferences[key];

    try {
      const updatedPreferences = await updatePreferences.mutateAsync({
        userId: user.user_id,
        preferences: {
          [key]: newValue,
        },
      });

      // Update notification service preferences
      await notificationService.updatePreferences(updatedPreferences);

      showSuccessToast("Success", "Notification preferences updated!");
    } catch (error) {
      console.error("Failed to update preferences:", error);
      Alert.alert("Error", "Failed to update notification preferences");
    }
  };

  const handleQuietHoursToggle = async () => {
    if (!user?.user_id || !preferences) return;

    try {
      const updatedPreferences = await updatePreferences.mutateAsync({
        userId: user.user_id,
        preferences: {
          quiet_hours_enabled: !preferences.quiet_hours_enabled,
          quiet_hours_start: quietHoursStart,
          quiet_hours_end: quietHoursEnd,
        },
      });

      await notificationService.updatePreferences(updatedPreferences);
      showSuccessToast("Success", "Quiet hours updated!");
    } catch (error) {
      console.error("Failed to update quiet hours:", error);
      Alert.alert("Error", "Failed to update quiet hours");
    }
  };

  const renderSettingItem = (
    title: string,
    subtitle: string,
    key: string,
    disabled = false,
    onPress?: () => void
  ) => {
    if (disabled) return null;

    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || !onPress}
        className="flex-row items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700"
      >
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
          value={
            Boolean(preferences?.[key as keyof typeof preferences]) || false
          }
          onValueChange={(value) => handleToggle(key, value)}
          disabled={disabled || updatePreferences.isPending}
          trackColor={{ false: colors.text + "20", true: colors.tint + "60" }}
          thumbColor={
            preferences?.[key as keyof typeof preferences]
              ? colors.tint
              : colors.text + "40"
          }
        />
      </TouchableOpacity>
    );
  };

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

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {[3, 9, 2].map((count, sectionIndex) => (
              <View key={sectionIndex} className="px-4 pt-6">
                <Shimmer width={140} height={18} style={{ marginBottom: 16 }} />
                {Array.from({ length: count }).map((_, i) => (
                  <View
                    key={i}
                    className="flex-row items-center justify-between py-3 border-b"
                    style={{ borderColor: colors.border }}
                  >
                    <View className="flex-1 gap-1">
                      <Shimmer width="50%" height={14} />
                      <Shimmer width="75%" height={12} />
                    </View>
                    <Shimmer width={44} height={24} borderRadius={12} />
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Notifications</ThemedText>
          {/* <TouchableOpacity
            onPress={() => router.push("/notifications")}
          >
            <Ionicons name="list" size={24} color={colors.text} />
          </TouchableOpacity> */}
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
              "push_notifications"
            )}

            {renderSettingItem(
              "Email Notifications",
              "Receive notifications via email",
              "email_notifications"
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
              "order_updates",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "New Orders",
              "Get notified about new incoming orders (vendors only)",
              "new_orders",
              !preferences?.push_notifications ||
                user.user_type !== UserType.VENDOR
            )}

            {renderSettingItem(
              "Review Updates",
              "When your products or store get reviewed",
              "review_updates",
              !preferences?.push_notifications ||
                user.user_type !== UserType.VENDOR
            )}

            {renderSettingItem(
              "Support Updates",
              "Replies to your support tickets",
              "support_updates",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "Chat Messages",
              "Notifications for new chat messages",
              "chat_messages",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "Store Updates",
              "Get notified about store-related changes",
              "store_updates",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "Payment Updates",
              "Get notified about payment status changes",
              "payment_updates",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "System Announcements",
              "Important updates from ZaiKuu",
              "system_announcements",
              !preferences?.push_notifications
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
              "sound_enabled",
              !preferences?.push_notifications
            )}

            {renderSettingItem(
              "Vibration",
              "Vibrate for notifications",
              "vibration_enabled",
              !preferences?.push_notifications
            )}
          </View>

          {/* Quiet Hours */}
          <View className="px-4 pt-6">
            <ThemedText type="subtitle" className="mb-4">
              Quiet Hours
            </ThemedText>

            {renderSettingItem(
              "Enable Quiet Hours",
              "Disable notifications during specified hours",
              "quiet_hours_enabled",
              !preferences?.push_notifications,
              handleQuietHoursToggle
            )}

            {preferences?.quiet_hours_enabled && (
              <View className="px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg mt-3">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="font-medium" style={{ color: colors.text }}>
                    From: {quietHoursStart}
                  </Text>
                  <Text className="font-medium" style={{ color: colors.text }}>
                    To: {quietHoursEnd}
                  </Text>
                </View>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Notifications will be silenced during these hours
                </Text>
              </View>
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
                enabled. Tap the list icon in the header to view your
                notification history.
              </ThemedText>
            </ThemedView>
          </View>

          {/* Quick Actions */}
          <View className="px-4 pb-8">
            <TouchableOpacity
              onPress={async () => {
                if (!user?.user_id) return;
                try {
                  const updatedPreferences =
                    await updatePreferences.mutateAsync({
                      userId: user.user_id,
                      preferences: {
                        push_notifications: true,
                        email_notifications: false,
                        order_updates: true,
                        new_orders: user.user_type === UserType.VENDOR,
                        chat_messages: true,
                        system_announcements: true,
                        store_updates: false,
                        payment_updates: true,
                        review_updates: true,
                        support_updates: true,
                        sound_enabled: false,
                        vibration_enabled: true,
                        quiet_hours_enabled: false,
                      },
                    });
                  await notificationService.updatePreferences(
                    updatedPreferences
                  );
                  showSuccessToast(
                    "Success",
                    "Essential notifications enabled!"
                  );
                } catch (error) {
                  Alert.alert("Error", "Failed to update preferences");
                }
              }}
              disabled={updatePreferences.isPending}
              className="bg-blue-500 rounded-2xl p-4 mb-3"
            >
              <ThemedText className="text-white font-semibold text-center">
                Enable Essential Only
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={async () => {
                if (!user?.user_id) return;
                try {
                  const updatedPreferences =
                    await updatePreferences.mutateAsync({
                      userId: user.user_id,
                      preferences: {
                        push_notifications: false,
                        email_notifications: false,
                        order_updates: false,
                        new_orders: false,
                        chat_messages: false,
                        system_announcements: false,
                        store_updates: false,
                        payment_updates: false,
                        review_updates: false,
                        support_updates: false,
                        sound_enabled: false,
                        vibration_enabled: false,
                        quiet_hours_enabled: false,
                      },
                    });
                  await notificationService.updatePreferences(
                    updatedPreferences
                  );
                  showSuccessToast("Success", "All notifications disabled!");
                } catch (error) {
                  Alert.alert("Error", "Failed to update preferences");
                }
              }}
              disabled={updatePreferences.isPending}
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
