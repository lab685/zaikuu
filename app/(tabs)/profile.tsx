import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AnimatedIcons } from "@/components/ui/AnimatedIcon";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React from "react";
import { Alert, ScrollView, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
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
  const { user, isAuthenticated, logout } = useAuth();

  const handleAuthAction = (actionName: string) => {
    Alert.alert("Login Required", `Please log in to access ${actionName}`, [
      { text: "Cancel", style: "cancel" },
      { text: "Login", onPress: () => router.push("/auth/login") },
    ]);
  };

  const menuOptions: MenuOption[] = [
    {
      id: "1",
      title: "My Account",
      subtitle: "Manage your profile and preferences",
      icon: "house.fill",
      action: () => handleAuthAction("your account"),
      requiresAuth: true,
    },
    {
      id: "2",
      title: "Order History",
      subtitle: "View your past orders",
      icon: "chevron.left.forwardslash.chevron.right",
      action: () => router.push("/orders/history"),
      requiresAuth: true,
    },
    {
      id: "3",
      title: "Favorites",
      subtitle: "Your favorite vendors and items",
      icon: "paperplane.fill",
      action: () => handleAuthAction("favorites"),
      requiresAuth: true,
    },
    {
      id: "4",
      title: "Notifications",
      subtitle: "Manage notification preferences",
      icon: "chevron.right",
      action: () => handleAuthAction("notifications"),
      requiresAuth: true,
    },
    {
      id: "5",
      title: "Help & Support",
      subtitle: "Get help and contact support",
      icon: "house.fill",
      action: () => router.push("/support"),
      requiresAuth: false,
    },
    {
      id: "6",
      title: "About",
      subtitle: "Learn more about Zaikuu",
      icon: "paperplane.fill",
      action: () => router.push("/about"),
      requiresAuth: false,
    },
  ];

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: async () => {
          await logout();
          Alert.alert("Success", "Logged out successfully!");
        },
      },
    ]);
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
          <Animatable.View animation="fadeInDown" className="px-4 pt-6 pb-6">
            <ThemedText type="title" className="mb-2">
              Profile
            </ThemedText>
            <ThemedText className="opacity-70">
              Manage your account and preferences
            </ThemedText>
          </Animatable.View>

          {/* User Status Card */}
          <Animatable.View
            animation="slideInUp"
            delay={200}
            className="px-4 mb-6"
          >
            <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <View className="items-center">
                <View className="bg-primary-100 dark:bg-primary-900/30 w-20 h-20 rounded-full items-center justify-center mb-4">
                  <AnimatedIcons.Pulse
                    name="house.fill"
                    size={32}
                    color={colors.primary}
                  />
                </View>

                {isAuthenticated && user ? (
                  <>
                    <ThemedText type="subtitle" className="mb-2">
                      Welcome, {user.name}!
                    </ThemedText>
                    <ThemedText className="text-center opacity-70 mb-2">
                      {user.email}
                    </ThemedText>
                    <ThemedText className="text-center opacity-70 mb-4">
                      {user.phone}
                    </ThemedText>

                    <TouchableOpacity
                      onPress={handleLogout}
                      className="bg-red-500 px-8 py-3 rounded-2xl"
                      activeOpacity={0.8}
                    >
                      <ThemedText className="text-white font-semibold">
                        Logout
                      </ThemedText>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <ThemedText type="subtitle" className="mb-2">
                      Welcome to Zaikuu!
                    </ThemedText>
                    <ThemedText className="text-center opacity-70 mb-4">
                      Sign in to access personalized features, track orders, and
                      save your favorites
                    </ThemedText>

                    <TouchableOpacity
                      onPress={() => router.push("/auth/login")}
                      className="bg-primary-500 px-8 py-3 rounded-2xl"
                      activeOpacity={0.8}
                    >
                      <ThemedText className="text-white font-semibent">
                        Sign In / Register
                      </ThemedText>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </ThemedView>
          </Animatable.View>

          {/* Menu Options */}
          <View className="px-4">
            {menuOptions.map((option, index) => (
              <Animatable.View
                key={option.id}
                animation="fadeInUp"
                delay={index * 50 + 400}
                className="mb-3"
              >
                <TouchableOpacity onPress={option.action} activeOpacity={0.8}>
                  <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center" style={{ gap: 16 }}>
                      <View className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-xl">
                        <AnimatedIcons.FadeIn
                          name={option.icon as any}
                          size={20}
                          color={colors.primary}
                        />
                      </View>

                      <View className="flex-1">
                        <ThemedText type="defaultSemiBold" className="mb-1">
                          {option.title}
                          {option.requiresAuth && (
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

                      <AnimatedIcons.FadeIn
                        name="chevron.right"
                        size={20}
                        color={colors.icon}
                      />
                    </View>
                  </ThemedView>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>

          {/* App Info */}
          <Animatable.View
            animation="fadeIn"
            delay={800}
            className="px-4 py-6 items-center"
          >
            <ThemedText className="text-sm opacity-50 text-center mb-2">
              Zaikuu - Connecting Students with Local Vendors
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center">
              Version 1.0.0
            </ThemedText>
          </Animatable.View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
