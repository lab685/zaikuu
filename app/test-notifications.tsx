// ==================================================================
// TEST NOTIFICATIONS SCREEN
// ==================================================================

import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks/useAuth";
import { useColorScheme } from "@/hooks/useColorScheme";
import { NotificationType } from "@/models/enums";
import { notificationService } from "@/utils/notificationService";
import { testNotifications } from "@/utils/testNotifications";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TestNotificationsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: currentUser } = useCurrentUser();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>("unknown");

  useEffect(() => {
    checkPermissions();
    getPushToken();
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionStatus(status);
  };

  const getPushToken = async () => {
    const token = await notificationService.registerDeviceSession();
    setPushToken(token);
  };

  const requestPermissions = async () => {
    setLoading(true);
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setPermissionStatus(status);
      if (status === "granted") {
        await getPushToken();
        Alert.alert("Success", "Push notification permissions granted!");
      } else {
        Alert.alert("Denied", "Push notification permissions were denied.");
      }
    } catch (error) {
      Alert.alert("Error", `Failed to request permissions: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testInAppNotification = () => {
    testNotifications.showTestInAppNotification();
  };

  const testOrderNotification = () => {
    testNotifications.showTestOrderNotification();
  };

  const testChatNotification = () => {
    testNotifications.showTestChatNotification();
  };

  const testLocalPushNotification = async () => {
    setLoading(true);
    try {
      await testNotifications.showTestLocalNotification();
      Alert.alert("Success", "Local push notification sent!");
    } catch (error) {
      Alert.alert("Error", `Failed to send notification: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testCustomNotification = async () => {
    setLoading(true);
    try {
      await notificationService.sendLocalNotification({
        title: "Custom Test",
        body: "This is a custom test notification with data",
        data: {
          type: NotificationType.PROMOTION,
          custom_field: "test_value",
        },
        sound: true,
      });
      Alert.alert("Success", "Custom notification sent!");
    } catch (error) {
      Alert.alert("Error", `Failed to send notification: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testSupabaseFunction = async () => {
    if (!pushToken) {
      Alert.alert("Error", "No push token available");
      return;
    }

    setLoading(true);
    try {
      const result =
        await testNotifications.testSupabasePushFunction(pushToken);
      if (result.success) {
        Alert.alert(
          "Success",
          `Supabase function sent ${result.sent_count} notifications!`
        );
      } else {
        Alert.alert(
          "Error",
          result.error || "Failed to send via Supabase function"
        );
      }
    } catch (error) {
      Alert.alert("Error", `Supabase function failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const testSystemAnnouncement = async () => {
    setLoading(true);
    try {
      const result = await testNotifications.testSystemAnnouncement();
      if (result.success) {
        Alert.alert(
          "Success",
          `System announcement sent to ${result.sent_count} users!`
        );
      } else {
        Alert.alert(
          "Error",
          result.error || "Failed to send system announcement"
        );
      }
    } catch (error) {
      Alert.alert("Error", `System announcement failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const copyTokenToClipboard = () => {
    if (pushToken) {
      Alert.alert("Push Token", pushToken, [
        {
          text: "OK",
          style: "default",
        },
      ]);
    }
  };

  const TestButton = ({
    title,
    onPress,
    icon,
    color,
  }: {
    title: string;
    onPress: () => void;
    icon: any;
    color?: string;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      style={{
        backgroundColor: color || colors.tint,
        padding: 16,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
        opacity: loading ? 0.6 : 1,
      }}
    >
      <Ionicons name={icon} size={24} color="#fff" style={{ marginRight: 8 }} />
      <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top", "bottom"]}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginLeft: 16,
          }}
        >
          Test Notifications
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* Status Section */}
        <View
          style={{
            backgroundColor: colors.card,
            padding: 16,
            borderRadius: 12,
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 12,
            }}
          >
            Status
          </Text>

          <View style={{ marginBottom: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              User ID:
            </Text>
            <Text style={{ color: colors.text, fontSize: 16, marginTop: 4 }}>
              {currentUser?.user?.user_id || "Not logged in"}
            </Text>
          </View>

          <View style={{ marginBottom: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              Permission Status:
            </Text>
            <Text
              style={{
                color: permissionStatus === "granted" ? "#10B981" : colors.text,
                fontSize: 16,
                marginTop: 4,
                fontWeight: "600",
              }}
            >
              {permissionStatus}
            </Text>
          </View>

          {pushToken && (
            <View style={{ marginBottom: 8 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                Push Token:
              </Text>
              <TouchableOpacity onPress={copyTokenToClipboard}>
                <Text
                  style={{
                    color: colors.tint,
                    fontSize: 12,
                    marginTop: 4,
                  }}
                  numberOfLines={2}
                >
                  {pushToken}
                </Text>
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  Tap to view full token
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Permission Section */}
        {permissionStatus !== "granted" && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
                marginBottom: 12,
              }}
            >
              Setup
            </Text>
            <TestButton
              title="Request Permissions"
              onPress={requestPermissions}
              icon="notifications"
              color="#F59E0B"
            />
          </View>
        )}

        {/* In-App Notifications */}
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 12,
            }}
          >
            In-App Notifications
          </Text>
          <TestButton
            title="Test System Notification"
            onPress={testInAppNotification}
            icon="information-circle"
            color="#3B82F6"
          />
          <TestButton
            title="Test Order Notification"
            onPress={testOrderNotification}
            icon="cart"
            color="#10B981"
          />
          <TestButton
            title="Test Chat Notification"
            onPress={testChatNotification}
            icon="chatbubble"
            color="#8B5CF6"
          />
        </View>

        {/* Local Push Notifications */}
        {permissionStatus === "granted" && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
                marginBottom: 12,
              }}
            >
              Local Push Notifications
            </Text>
            <TestButton
              title="Test Local Push"
              onPress={testLocalPushNotification}
              icon="notifications-outline"
              color="#EC4899"
            />
            <TestButton
              title="Test Custom Notification"
              onPress={testCustomNotification}
              icon="sparkles"
              color="#F97316"
            />
          </View>
        )}

        {/* Supabase Push Function Tests */}
        {permissionStatus === "granted" && pushToken && (
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
                marginBottom: 12,
              }}
            >
              Supabase Push Function
            </Text>
            <TestButton
              title="Test Supabase Function"
              onPress={testSupabaseFunction}
              icon="cloud"
              color="#6366F1"
            />
            <TestButton
              title="Test System Announcement"
              onPress={testSystemAnnouncement}
              icon="megaphone"
              color="#DC2626"
            />
          </View>
        )}

        {/* Instructions */}
        <View
          style={{
            backgroundColor: colors.card,
            padding: 16,
            borderRadius: 12,
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Testing Instructions
          </Text>
          <Text
            style={{
              color: colors.textSecondary,
              fontSize: 14,
              lineHeight: 20,
            }}
          >
            1. Request permissions if not granted{"\n"}
            2. Test in-app notifications (work without permissions){"\n"}
            3. Test local push notifications (require permissions){"\n"}
            4. Copy your push token to test remote notifications{"\n"}
            5. Use Expo&apos;s push notification tool or your backend to send
            remote notifications
          </Text>
        </View>

        {loading && (
          <View style={{ alignItems: "center", marginTop: 20 }}>
            <ActivityIndicator size="large" color={colors.tint} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
