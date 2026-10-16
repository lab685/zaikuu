import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ListSkeleton, MediaListRowSkeleton } from "@/components/ui/Skeleton/ListSkeletons";
import { authClient } from "@/api/auth/AuthClient";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCurrentUser } from "@/hooks/useAuth";
import { Device } from "@/models/uiModels";
import { notificationService } from "@/utils/notificationService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DevicesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: currentUser } = useCurrentUser();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<Device | null>(null);
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    setCurrentDeviceId(notificationService.getCurrentDeviceIdentifier());
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      const userDevices = await notificationService.getUserDevices();
      setDevices(userDevices);
    } catch (error) {
      console.error("Error loading devices:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDevices();
  };

  const isCurrentDevice = (device: Device) =>
    !!currentDeviceId && device.device_identifier === currentDeviceId;

  // Current device always on top, then most recently active first
  const sortedDevices = [...devices].sort((a, b) => {
    const aCurrent = isCurrentDevice(a) ? 1 : 0;
    const bCurrent = isCurrentDevice(b) ? 1 : 0;
    if (aCurrent !== bCurrent) return bCurrent - aCurrent;
    return (
      new Date(b.last_active_at).getTime() -
      new Date(a.last_active_at).getTime()
    );
  });

  // A removed device can never be "active now" (foreground flag goes stale)
  const isDeviceActiveNow = (device: Device) =>
    device.is_active && device.is_app_in_foreground;

  const handleDeactivateDevice = (device: Device) => {
    if (isCurrentDevice(device)) {
      Alert.alert(
        "Not allowed",
        "You cannot remove the device you are currently using. Log out instead."
      );
      return;
    }
    setPassword("");
    setPendingRemove(device);
  };

  const confirmPasswordAndRemove = async () => {
    const device = pendingRemove;
    if (!device) return;

    const email = currentUser?.user?.email;
    if (!email) {
      Alert.alert("Error", "Could not verify your identity. Please try again.");
      return;
    }

    setVerifying(true);
    try {
      // Re-authenticate before allowing a security-sensitive action
      await authClient.signIn({ email, password });
    } catch {
      setVerifying(false);
      Alert.alert("Incorrect password", "Please try again.");
      return;
    }

    try {
      const success = await notificationService.deactivateDevice(device.id);
      if (success) {
        Alert.alert(
          "Success",
          "Device removed successfully. The user on that device will be signed out."
        );
        setPendingRemove(null);
        loadDevices();
      } else {
        Alert.alert("Error", "Failed to remove device");
      }
    } finally {
      setVerifying(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "ios":
        return "logo-apple";
      case "android":
        return "logo-android";
      case "web":
        return "globe-outline";
      default:
        return "phone-portrait-outline";
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1 px-4 pt-4">
          <ListSkeleton itemCount={4} renderItem={() => <MediaListRowSkeleton />} />
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 py-4 border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Logged In Devices</ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
        >
          <View className="p-4">
            {/* Info Card */}
            <ThemedView
              className="rounded-2xl p-4 mb-4 border"
              style={{
                backgroundColor: colors.primary + "10",
                borderColor: colors.primary + "30",
              }}
            >
              <View className="flex-row items-start">
                <Ionicons
                  name="information-circle"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8, marginTop: 2 }}
                />
                <View className="flex-1">
                  <ThemedText className="text-sm" style={{ opacity: 0.8 }}>
                    You&apos;re logged in on{" "}
                    {devices.filter((d) => d.is_active).length} device(s).
                    Remove devices you don&apos;t recognize for security.
                  </ThemedText>
                </View>
              </View>
            </ThemedView>

            {/* Devices List */}
            {devices.length === 0 ? (
              <View className="items-center justify-center py-12">
                <Ionicons
                  name="phone-portrait-outline"
                  size={64}
                  color={colors.text}
                  style={{ opacity: 0.3 }}
                />
                <ThemedText className="mt-4" style={{ opacity: 0.5 }}>
                  No devices found
                </ThemedText>
              </View>
            ) : (
              sortedDevices.map((device) => (
                <ThemedView
                  key={device.id}
                  className="rounded-2xl p-4 mb-3 border"
                  style={{
                    borderColor: colors.border,
                    opacity: device.is_active ? 1 : 0.5,
                  }}
                >
                  <View className="flex-row items-start justify-between">
                    <View className="flex-row items-start flex-1">
                      {/* Platform Icon */}
                      <View
                        className="w-12 h-12 rounded-full items-center justify-center mr-3"
                        style={{
                          backgroundColor: isDeviceActiveNow(device)
                            ? colors.primary + "20"
                            : colors.text + "10",
                        }}
                      >
                        <Ionicons
                          name={getPlatformIcon(device.platform) as any}
                          size={24}
                          color={
                            isDeviceActiveNow(device)
                              ? colors.primary
                              : colors.text
                          }
                          style={{
                            opacity: isDeviceActiveNow(device) ? 1 : 0.5,
                          }}
                        />
                      </View>

                      {/* Device Info */}
                      <View className="flex-1">
                        <View className="flex-row items-center mb-1 flex-wrap">
                          <ThemedText
                            type="defaultSemiBold"
                            numberOfLines={1}
                            style={{ flexShrink: 1 }}
                          >
                            {device.device_name || "Unknown Device"}
                          </ThemedText>
                          {isCurrentDevice(device) && (
                            <View
                              className="ml-2 mt-0.5 px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: colors.text + "15",
                              }}
                            >
                              <ThemedText
                                className="text-xs"
                                style={{ opacity: 0.7 }}
                              >
                                This device
                              </ThemedText>
                            </View>
                          )}
                          {isDeviceActiveNow(device) && (
                            <View
                              className="ml-2 px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: colors.primary + "20",
                              }}
                            >
                              <ThemedText
                                className="text-xs"
                                style={{ color: colors.primary }}
                              >
                                Active Now
                              </ThemedText>
                            </View>
                          )}
                        </View>

                        <ThemedText
                          className="text-sm mb-1"
                          style={{ opacity: 0.7 }}
                        >
                          {device.device_brand} {device.device_model}
                        </ThemedText>

                        <View className="flex-row items-center">
                          <Ionicons
                            name="time-outline"
                            size={14}
                            color={colors.text}
                            style={{ opacity: 0.5 }}
                          />
                          <ThemedText
                            className="text-xs ml-1"
                            style={{ opacity: 0.5 }}
                          >
                            Last active: {formatDate(device.last_active_at)}
                          </ThemedText>
                        </View>

                        <View className="flex-row items-center mt-1">
                          <Ionicons
                            name="calendar-outline"
                            size={14}
                            color={colors.text}
                            style={{ opacity: 0.5 }}
                          />
                          <ThemedText
                            className="text-xs ml-1"
                            style={{ opacity: 0.5 }}
                          >
                            Added: {formatDate(device.created_at)}
                          </ThemedText>
                        </View>
                      </View>
                    </View>

                    {/* Remove Button - not for the device in use */}
                    {device.is_active && !isCurrentDevice(device) && (
                      <TouchableOpacity
                        onPress={() => handleDeactivateDevice(device)}
                        className="p-2"
                      >
                        <Ionicons
                          name="trash-outline"
                          size={20}
                          color="#EF4444"
                        />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Status Badge */}
                  {!device.is_active && (
                    <View
                      className="mt-3 pt-3 border-t"
                      style={{ borderTopColor: colors.border }}
                    >
                      <View className="flex-row items-center">
                        <Ionicons
                          name="close-circle"
                          size={16}
                          color="#EF4444"
                        />
                        <ThemedText
                          className="text-sm ml-2"
                          style={{ color: "#EF4444" }}
                        >
                          Removed
                        </ThemedText>
                      </View>
                    </View>
                  )}
                </ThemedView>
              ))
            )}

            {/* Security Tips */}
            <ThemedView
              className="mt-4 rounded-2xl p-4 border"
              style={{
                backgroundColor: "#F59E0B" + "10",
                borderColor: "#F59E0B" + "30",
              }}
            >
              <View className="flex-row items-start mb-3">
                <Ionicons
                  name="shield-checkmark"
                  size={20}
                  color="#F59E0B"
                  style={{ marginRight: 8, marginTop: 2 }}
                />
                <ThemedText type="defaultSemiBold" style={{ color: "#F59E0B" }}>
                  Security Tips
                </ThemedText>
              </View>
              <View className="space-y-2">
                <View className="flex-row items-start mb-2">
                  <ThemedText className="mr-2" style={{ color: "#F59E0B" }}>
                    •
                  </ThemedText>
                  <ThemedText
                    className="text-sm flex-1"
                    style={{ color: "#F59E0B", opacity: 0.9 }}
                  >
                    Remove devices you don&apos;t recognize immediately
                  </ThemedText>
                </View>
                <View className="flex-row items-start mb-2">
                  <ThemedText className="mr-2" style={{ color: "#F59E0B" }}>
                    •
                  </ThemedText>
                  <ThemedText
                    className="text-sm flex-1"
                    style={{ color: "#F59E0B", opacity: 0.9 }}
                  >
                    Check this page regularly for unauthorized access
                  </ThemedText>
                </View>
                <View className="flex-row items-start">
                  <ThemedText className="mr-2" style={{ color: "#F59E0B" }}>
                    •
                  </ThemedText>
                  <ThemedText
                    className="text-sm flex-1"
                    style={{ color: "#F59E0B", opacity: 0.9 }}
                  >
                    Change your password if you see suspicious activity
                  </ThemedText>
                </View>
              </View>
            </ThemedView>
          </View>
        </ScrollView>

        {/* Password confirmation modal for removing a device */}
        <Modal
          visible={pendingRemove !== null}
          transparent
          animationType="fade"
          onRequestClose={() => !verifying && setPendingRemove(null)}
        >
          <KeyboardAvoidingView
            className="flex-1 items-center justify-center px-6"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            behavior="padding"
          >
            <ThemedView className="w-full rounded-2xl p-5">
              <View className="flex-row items-center mb-3">
                <Ionicons name="shield-checkmark" size={22} color="#EF4444" />
                <ThemedText type="defaultSemiBold" className="text-lg ml-2">
                  Confirm it&apos;s you
                </ThemedText>
              </View>
              <ThemedText className="text-sm mb-4" style={{ opacity: 0.7 }}>
                Enter your account password to remove
                {"\n"}
                {pendingRemove?.device_name ?? "this device"}. The user on that
                device will be signed out immediately.
              </ThemedText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Account password"
                placeholderTextColor={colors.text + "55"}
                editable={!verifying}
                className="rounded-xl px-4 py-3 mb-4 border"
                style={{ color: colors.text, borderColor: colors.border }}
              />
              <View className="flex-row justify-end">
                <TouchableOpacity
                  onPress={() => setPendingRemove(null)}
                  disabled={verifying}
                  className="px-4 py-2 mr-2"
                >
                  <ThemedText style={{ opacity: verifying ? 0.4 : 1 }}>
                    Cancel
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmPasswordAndRemove}
                  disabled={verifying || password.length === 0}
                  className="px-4 py-2 rounded-xl"
                  style={{
                    backgroundColor:
                      password.length === 0 && !verifying
                        ? "#EF444488"
                        : "#EF4444",
                  }}
                >
                  {verifying ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <ThemedText style={{ color: "#fff" }}>Remove</ThemedText>
                  )}
                </TouchableOpacity>
              </View>
            </ThemedView>
          </KeyboardAvoidingView>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}
