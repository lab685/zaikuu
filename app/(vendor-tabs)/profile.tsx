import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { MenuOption } from "@/helpers/profileHelpers";
import { useCurrentUser, useLogout } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useStoreByUser } from "@/hooks/useStores";
import { getStoreCategoryLabel } from "@/utils/commonUtils";
import { OptimizedImage } from "@/utils/imageOptimizer";
import { showSuccessToast } from "@/utils/toastUtils";
import Constants from "expo-constants";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorProfile() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { mutateAsync: logout } = useLogout();
  const { data: store, isLoading } = useStoreByUser(user?.user_id || "");
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleLogout = async () => {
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
            showSuccessToast("Success", "Logged out successfully!");
            router.replace("/auth/login");
          } finally {
            setIsSigningOut(false);
          }
        },
      },
    ]);
  };

  const menuOptions: MenuOption[] = [
    {
      id: "0",
      title: "Edit Profile",
      subtitle: "Update your personal information",
      icon: "person",
      action: () => router.push("/profile/edit"),
    },
    {
      id: "1",
      title: "Store Information",
      subtitle: "Manage store details, images, and contact information",
      icon: "store",
      action: () => router.push("/vendor/store-info"),
    },
    {
      id: "2",
      title: "Operating Hours",
      subtitle:
        "Set and update daily operating hours for accurate availability",
      icon: "history",
      action: () => router.push("/vendor/operating-hours"),
    },
    {
      id: "3",
      title: "Menu Management",
      subtitle: "Add, edit, and manage your food items",
      icon: "menu-book",
      action: () => router.push("/(vendor-tabs)/menu"),
    },
    {
      id: "4",
      title: "Order Management",
      subtitle: "View and manage incoming orders",
      icon: "shopping-bag",
      action: () => router.push("/(vendor-tabs)/orders"),
    },
    {
      id: "5",
      title: "Analytics & Earnings",
      subtitle: "View transparent earnings breakdown and sales analytics",
      icon: "show-chart",
      action: () => router.push("/analytics/earnings"),
    },
    {
      id: "6",
      title: "Promotions & Deals",
      subtitle: "Create student-only specials and promotional offers",
      icon: "discount",
      action: () => router.push("/vendor/promotions"),
    },
    {
      id: "7",
      title: "Messages",
      subtitle: "Chat with customers and support team",
      icon: "message",
      action: () => router.push("/chat"),
    },
    {
      id: "8",
      title: "Notifications",
      subtitle: "Manage notification preferences",
      icon: "notifications",
      action: () => router.push("/profile/notification-preferences"),
    },
    {
      id: "9",
      title: "Settings",
      subtitle: "Account settings and preferences",
      icon: "settings",
      action: () => router.push("/profile/settings"),
    },
    {
      id: "10",
      title: "Help & Support",
      subtitle: "Get help and contact support",
      icon: "help",
      action: () => router.push("/help"),
    },
    {
      id: "11",
      title: "About",
      subtitle: "Learn more about Zaikuu",
      icon: "info",
      action: () => router.push("/about"),
    },
  ];

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="px-4 pt-6 pb-6">
              <Shimmer width="40%" height={24} style={{ marginBottom: 8 }} />
              <Shimmer width="60%" height={14} />
            </View>

            <View className="px-4 mb-6">
              <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                <View className="items-center mb-6 gap-2">
                  <Shimmer width={80} height={80} circle />
                  <Shimmer width={120} height={18} />
                  <Shimmer width={160} height={14} />
                  <Shimmer width={120} height={14} />
                </View>

                <View className="flex-row items-center mb-6 px-2 gap-3">
                  <Shimmer width={40} height={40} borderRadius={8} />
                  <View className="flex-1 gap-1">
                    <Shimmer width="60%" height={14} />
                    <Shimmer width="40%" height={12} />
                  </View>
                  <Shimmer width={44} height={20} borderRadius={999} />
                </View>
              </ThemedView>
            </View>

            <View className="px-4">
              {Array.from({ length: 12 }, (_, index) => (
                <View key={index} className="mb-3">
                  <View className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center" style={{ gap: 16 }}>
                      <Shimmer width={44} height={44} borderRadius={12} />
                      <View className="flex-1 gap-1">
                        <Shimmer width="55%" height={14} />
                        <Shimmer width="75%" height={12} />
                      </View>
                      <Shimmer width={20} height={20} circle />
                    </View>
                  </View>
                </View>
              ))}
            </View>

            <View className="px-4 py-6 items-center">
              <Shimmer width={200} height={12} style={{ marginBottom: 8 }} />
              <Shimmer width={120} height={10} />
            </View>

            <View className="h-6" />
          </ScrollView>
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
              Vendor Profile
            </ThemedText>
            <ThemedText className="opacity-70">
              Manage your store and account settings
            </ThemedText>
          </View>

          {/* User & Store Status Card */}
          <View className="px-4 mb-6">
            <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <View className="items-center">
                {/* Profile Image */}
                {user?.profile_image ? (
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
                      {user?.first_name?.charAt(0).toUpperCase() || "V"}
                    </ThemedText>
                  </View>
                )}

                <ThemedText type="subtitle" className="mb-2">
                  Welcome, {user?.first_name}!
                </ThemedText>
                <ThemedText className="text-center opacity-70 mb-2">
                  {user?.email}
                </ThemedText>
                {user?.phone_no && (
                  <ThemedText className="text-center opacity-70 mb-2">
                    {user.phone_no}
                  </ThemedText>
                )}
                <ThemedText className="text-center opacity-60 text-sm mb-4">
                  Vendor Account
                </ThemedText>

                {/* Store Info */}
                {store ? (
                  <View className="w-full mb-4">
                    <View className="flex-row items-center justify-center mb-3">
                      {store.store_images.length !== 0 && (
                        <OptimizedImage
                          source={{ uri: store.store_images[0] }}
                          style={{ width: 40, height: 40, borderRadius: 8 }}
                          contentFit="cover"
                          optimization={{
                            width: 80,
                            height: 80,
                            quality: 0.8,
                            format: "jpeg",
                          }}
                        />
                      )}
                      <View className="ml-3 flex-1">
                        <ThemedText type="defaultSemiBold" className="mb-1">
                          {store.name}
                        </ThemedText>
                        <ThemedText className="text-sm opacity-70">
                          {getStoreCategoryLabel(store.category)}
                        </ThemedText>
                      </View>
                      <View className="items-end">
                        <View className="flex-row items-center">
                          <IconSymbol name="star" size={16} color="#FFD700" />
                          <ThemedText className="text-sm ml-1 font-medium">
                            {store.average_rating?.toFixed(1) || "0.0"}
                          </ThemedText>
                        </View>
                        <View
                          className="px-2 py-1 rounded-full mt-1"
                          style={{
                            backgroundColor: store.is_active
                              ? "#10B981" + "20"
                              : "#EF4444" + "20",
                          }}
                        >
                          <ThemedText
                            className="text-xs font-medium"
                            style={{
                              color: store.is_active ? "#10B981" : "#EF4444",
                            }}
                          >
                            {store.is_active ? "Active" : "Inactive"}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View className="w-full mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                    <ThemedText className="text-yellow-800 dark:text-yellow-200 font-semibold mb-2 text-center">
                      Store Setup Required
                    </ThemedText>
                    <ThemedText className="text-yellow-600 dark:text-yellow-300 text-sm text-center mb-3">
                      Complete your store setup to start receiving orders
                    </ThemedText>
                    <TouchableOpacity
                      onPress={() => router.push("/vendor/store-info")}
                      className="bg-yellow-600 dark:bg-yellow-500 px-4 py-2 rounded-lg"
                    >
                      <ThemedText className="text-white font-semibold text-center">
                        Setup Store Now
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  onPress={handleLogout}
                  disabled={isSigningOut}
                  className="bg-red-500 px-8 py-3 rounded-2xl"
                  activeOpacity={0.8}
                >
                  <ThemedText className="text-white font-semibold">
                    {isSigningOut ? "Signing Out..." : "Sign Out"}
                  </ThemedText>
                </TouchableOpacity>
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
              Zaikuu Vendor - Connecting You with Students
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center">
              Version {Constants.expoConfig?.version ?? "unknown"}
            </ThemedText>
          </View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
