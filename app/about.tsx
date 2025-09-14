import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleWebsitePress = () => {
    Linking.openURL("https://zaikuu.com").catch(() => {
      // Handle error if URL can't be opened
    });
  };

  const handlePrivacyPress = () => {
    Linking.openURL("https://zaikuu.com/privacy").catch(() => {
      // Handle error if URL can't be opened
    });
  };

  const handleTermsPress = () => {
    Linking.openURL("https://zaikuu.com/terms").catch(() => {
      // Handle error if URL can't be opened
    });
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back to previous screen"
          >
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle" accessibilityRole="header">
            About ZaiKuu
          </ThemedText>
          <View className="w-12" />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* App Logo/Icon */}
          <View className="items-center py-8">
            <View
              className="w-24 h-24 rounded-3xl items-center justify-center mb-4"
              style={{ backgroundColor: colors.primary + "20" }}
            >
              <ThemedText
                className="text-4xl font-bold"
                style={{ color: colors.primary }}
              >
                Z
              </ThemedText>
            </View>
            <ThemedText type="title" className="mb-2">
              ZaiKuu
            </ThemedText>
            <ThemedText className="opacity-70">Version 1.0.0</ThemedText>
          </View>

          {/* Mission Statement */}
          <View className="px-4 mb-6">
            <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <ThemedText
                type="subtitle"
                className="mb-3"
                accessibilityRole="header"
              >
                Our Mission
              </ThemedText>
              <ThemedText className="text-sm opacity-70 leading-6">
                ZaiKuu connects students with local vendors, making it easy to
                discover, order, and enjoy food and services from businesses in
                your campus community. We're building a platform that supports
                local entrepreneurs while providing students with convenient
                access to everything they need.
              </ThemedText>
            </ThemedView>
          </View>

          {/* Features */}
          <View className="px-4 mb-6">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
              
            >
              What We Offer
            </ThemedText>

            <View className="space-y-3">
              <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                <View className="flex-row items-center mb-2">
                  <ThemedText className="text-lg mr-3">🛍️</ThemedText>
                  <ThemedText type="defaultSemiBold">Easy Ordering</ThemedText>
                </View>
                <ThemedText className="text-sm opacity-70">
                  Browse local vendors, add items to your cart, and place orders
                  with just a few taps.
                </ThemedText>
              </ThemedView>

              <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                <View className="flex-row items-center mb-2">
                  <ThemedText className="text-lg mr-3">📍</ThemedText>
                  <ThemedText type="defaultSemiBold">
                    Local Discovery
                  </ThemedText>
                </View>
                <ThemedText className="text-sm opacity-70">
                  Find vendors near your campus and discover new local
                  businesses in your area.
                </ThemedText>
              </ThemedView>

              <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                <View className="flex-row items-center mb-2">
                  <ThemedText className="text-lg mr-3">💬</ThemedText>
                  <ThemedText type="defaultSemiBold">
                    Direct Communication
                  </ThemedText>
                </View>
                <ThemedText className="text-sm opacity-70">
                  Chat directly with vendors for special requests or order
                  clarifications.
                </ThemedText>
              </ThemedView>

              <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                <View className="flex-row items-center mb-2">
                  <ThemedText className="text-lg mr-3">📊</ThemedText>
                  <ThemedText type="defaultSemiBold">Vendor Tools</ThemedText>
                </View>
                <ThemedText className="text-sm opacity-70">
                  Comprehensive dashboard for vendors to manage orders, menu,
                  and analytics.
                </ThemedText>
              </ThemedView>
            </View>
          </View>

          {/* Team */}
          <View className="px-4 mb-6">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
              
            >
              Built for Students, by Students
            </ThemedText>
            <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
              <ThemedText className="text-sm opacity-70 leading-6">
                ZaiKuu was created by students who understand the challenges of
                campus life. We know what it&apos;s like to want quick, convenient
                access to local food and services while supporting the
                businesses that make our campus communities vibrant.
              </ThemedText>
            </ThemedView>
          </View>

          {/* Links */}
          <View className="px-4 mb-6">
            <ThemedText
              type="subtitle"
              className="mb-4"
              accessibilityRole="header"
              
            >
              Learn More
            </ThemedText>

            <View className="space-y-3">
              <TouchableOpacity
                onPress={handleWebsitePress}
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="Visit ZaiKuu website"
                accessibilityHint="Opens the ZaiKuu website in your browser"
              >
                <ThemedView className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <ThemedText className="text-lg mr-3">🌐</ThemedText>
                    <ThemedText type="defaultSemiBold">
                      Visit Our Website
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handlePrivacyPress}
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="View Privacy Policy"
                accessibilityHint="Opens the privacy policy in your browser"
              >
                <ThemedView className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <ThemedText className="text-lg mr-3">🔒</ThemedText>
                    <ThemedText type="defaultSemiBold">
                      Privacy Policy
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleTermsPress}
                className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                accessibilityRole="button"
                accessibilityLabel="View Terms of Service"
                accessibilityHint="Opens the terms of service in your browser"
              >
                <ThemedView className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <ThemedText className="text-lg mr-3">📄</ThemedText>
                    <ThemedText type="defaultSemiBold">
                      Terms of Service
                    </ThemedText>
                  </View>
                  <ThemedText className="opacity-40">›</ThemedText>
                </ThemedView>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View className="px-4 pb-8 items-center">
            <ThemedText className="text-sm opacity-50 text-center mb-2">
              © 2024 ZaiKuu. All rights reserved.
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center">
              Made with ❤️ for the student community
            </ThemedText>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
