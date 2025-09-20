import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Colors } from "@/constants/Colors";
import { useLogout } from "@/hooks/useAuth";
import { useUserById } from "@/hooks/useUser";
import { Role } from "@/models/userModel";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MenuOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  visible?: boolean;
}

function StudentProfile() {
  const { mutateAsync: logout } = useLogout();
  const { data: user, isLoading } = useUserById();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const menuOptions: MenuOption[] = [
    {
      id: "1",
      title: "My Cart",
      subtitle: "View your cart",
      icon: "shopping-cart",
      action: () => router.push("/(protected)/(student)/cart"),
      visible: user?.role === Role.STUDENT, // only for students
    },
    {
      id: "2",
      title: "Liked Products",
      subtitle: "View your favorite products",
      icon: "favorite",
      action: () => router.push("/(protected)/(student)/favorites"),
      visible: user?.role === Role.STUDENT, // only for students
    },
    {
      id: "3",
      title: "Help & Support",
      subtitle: "Get help and contact support",
      icon: "help",
      action: () => router.push("/(protected)/(other)/help"),
      visible: true, // for both
    },
    {
      id: "4",
      title: "About",
      subtitle: "Learn more about Zaikuu",
      icon: "info",
      action: () => router.push("/(protected)/(other)/about"),
      visible: true, // for both
    },
    // {
    //   id: "5",
    //   title: "Vendor Dashboard",
    //   subtitle: "Manage your products and sales",
    //   icon: "dashboard",
    //   action: () => router.push("/(protected)/(vendor)/dashboard"),
    //   visible: user?.role === Role.VENDOR, // only for vendors
    // },
  ];

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <ThemedText className="mt-4">Loading profile...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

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
              Your Profile
            </ThemedText>
            <ThemedText className="opacity-70">
              Manage your account settings
            </ThemedText>
          </View>

          <View className="px-4 mb-6">
            <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <View className="items-center">
                {user?.image ? (
                  <Image
                    source={{ uri: user.image }}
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
                      {user?.name?.charAt(0).toUpperCase() || "V"}
                    </ThemedText>
                  </View>
                )}

                <ThemedText type="subtitle" className="mb-2">
                  Welcome, {user?.name}!
                </ThemedText>
                <ThemedText className="text-center opacity-70 mb-2">
                  {user?.email}
                </ThemedText>
                {user?.phone && (
                  <ThemedText className="text-center opacity-70 mb-2">
                    {user.phone}
                  </ThemedText>
                )}
                <ThemedText className="text-center opacity-60 text-sm mb-4">
                  {user?.role === Role.STUDENT ? "Student" : "Vendor"} Account
                </ThemedText>

                <TouchableOpacity
                  onPress={handleLogout}
                  className="bg-red-500 px-8 py-3 rounded-2xl"
                  activeOpacity={0.8}
                >
                  <ThemedText className="text-white font-semibold">
                    Sign Out
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </ThemedView>
          </View>

          <View className="px-4">
            {menuOptions
              .filter((option) => option.visible) // ✅ show only visible ones
              .map((option) => (
                <View key={option.id} className="mb-3">
                  <TouchableOpacity onPress={option.action} activeOpacity={0.8}>
                    <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                      <View
                        className="flex-row items-center"
                        style={{ gap: 16 }}
                      >
                        <View
                          className="p-3 rounded-xl"
                          style={{ backgroundColor: colors.primary + "20" }}
                        >
                          <MaterialIcons
                            name={option.icon as any}
                            size={20}
                            color={colors.text}
                          />
                        </View>

                        <View className="flex-1">
                          <ThemedText type="defaultSemiBold" className="mb-1">
                            {option.title}
                          </ThemedText>
                          {option.subtitle && (
                            <ThemedText className="text-sm opacity-70">
                              {option.subtitle}
                            </ThemedText>
                          )}
                        </View>

                        <MaterialIcons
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

          <View className="px-4 py-6 items-center">
            <ThemedText className="text-sm opacity-50 text-center mb-2">
              Zaikuu Vendor - Connecting You with Students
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

export default StudentProfile;
