import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AboutScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const features = [
    {
      icon: "clock.fill",
      title: "Real-time Tracking",
      description: "Track your orders from preparation to delivery",
    },
    {
      icon: "location.fill",
      title: "Campus Delivery",
      description: "Delivery right to your hostel or classroom",
    },
    {
      icon: "creditcard.fill",
      title: "Multiple Payments",
      description: "UPI, cards, net banking, and cash on delivery",
    },
    {
      icon: "star.fill",
      title: "Quality Assured",
      description: "Verified vendors with quality ratings",
    },
    {
      icon: "message.fill",
      title: "Direct Communication",
      description: "Chat directly with vendors and support",
    },
    {
      icon: "heart.fill",
      title: "Favorites",
      description: "Save your favorite vendors and dishes",
    },
  ];

  const socialLinks = [
    {
      name: "Website",
      icon: "globe",
      url: "https://zaikuu.com",
    },
    {
      name: "Instagram",
      icon: "logo-instagram",
      url: "https://instagram.com/zaikuu",
    },
    {
      name: "Twitter",
      icon: "logo-twitter",
      url: "https://twitter.com/zaikuu",
    },
    {
      name: "LinkedIn",
      icon: "logo-linkedin",
      url: "https://linkedin.com/company/zaikuu",
    },
  ];

  const teamMembers = [
    {
      name: "Development Team",
      role: "Building the future of campus food delivery",
    },
    {
      name: "Support Team",
      role: "Ensuring the best user experience",
    },
    {
      name: "Vendor Relations",
      role: "Connecting with local food vendors",
    },
  ];

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">About Zaikuu</ThemedText>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* App Logo & Info */}
          <View className="px-4 py-8 items-center">
            <View
              className="w-24 h-24 rounded-3xl items-center justify-center mb-6"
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
              Zaikuu
            </ThemedText>
            <ThemedText className="text-center opacity-70 mb-2">
              Connecting Students with Local Vendors
            </ThemedText>
            <ThemedText className="text-sm opacity-60">
              Version 1.0.0
            </ThemedText>
          </View>

          {/* Mission Statement */}
          <View className="px-4 pb-6">
            <ThemedView className="rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <ThemedText type="defaultSemiBold" className="mb-3">
                Our Mission
              </ThemedText>
              <ThemedText className="opacity-70 leading-6">
                Zaikuu bridges the gap between hungry students and local food
                vendors, creating a seamless ecosystem for campus food delivery.
                We empower local businesses while providing students with
                convenient access to delicious, affordable meals right at their
                doorstep.
              </ThemedText>
            </ThemedView>
          </View>

          {/* Features */}
          <View className="px-4 pb-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Key Features
            </ThemedText>
            <View className="space-y-3">
              {features.map((feature, index) => (
                <ThemedView
                  key={index}
                  className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  <View className="flex-row items-center">
                    <View
                      className="p-3 rounded-xl mr-4"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <IconSymbol
                        name={feature.icon as any}
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <View className="flex-1">
                      <ThemedText type="defaultSemiBold" className="mb-1">
                        {feature.title}
                      </ThemedText>
                      <ThemedText className="text-sm opacity-70">
                        {feature.description}
                      </ThemedText>
                    </View>
                  </View>
                </ThemedView>
              ))}
            </View>
          </View>

          {/* Team */}
          <View className="px-4 pb-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Our Team
            </ThemedText>
            <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
              {teamMembers.map((member, index) => (
                <View key={index}>
                  <View className="p-4">
                    <ThemedText type="defaultSemiBold" className="mb-1">
                      {member.name}
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      {member.role}
                    </ThemedText>
                  </View>
                  {index < teamMembers.length - 1 && (
                    <View className="h-px bg-gray-200 dark:bg-gray-700 mx-4" />
                  )}
                </View>
              ))}
            </ThemedView>
          </View>

          {/* Social Links */}
          <View className="px-4 pb-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Connect With Us
            </ThemedText>
            <View className="flex-row flex-wrap gap-3">
              {socialLinks.map((link, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => Linking.openURL(link.url)}
                  className="flex-1 min-w-[45%]"
                  activeOpacity={0.7}
                >
                  <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700 items-center">
                    <Ionicons
                      name={link.icon as any}
                      size={24}
                      color={colors.primary}
                      style={{ marginBottom: 8 }}
                    />
                    <ThemedText className="text-sm font-medium">
                      {link.name}
                    </ThemedText>
                  </ThemedView>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Legal & Privacy */}
          <View className="px-4 pb-6">
            <ThemedText type="defaultSemiBold" className="mb-4">
              Legal & Privacy
            </ThemedText>
            <ThemedView className="rounded-2xl border border-gray-200 dark:border-gray-700">
              <TouchableOpacity
                onPress={() => Linking.openURL("https://zaikuu.com/privacy")}
                className="p-4 border-b border-gray-200 dark:border-gray-700"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center justify-between">
                  <ThemedText type="defaultSemiBold">Privacy Policy</ThemedText>
                  <IconSymbol
                    name="chevron.right"
                    size={20}
                    color={colors.text + "60"}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL("https://zaikuu.com/terms")}
                className="p-4 border-b border-gray-200 dark:border-gray-700"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center justify-between">
                  <ThemedText type="defaultSemiBold">
                    Terms of Service
                  </ThemedText>
                  <IconSymbol
                    name="chevron.right"
                    size={20}
                    color={colors.text + "60"}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL("https://zaikuu.com/licenses")}
                className="p-4"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center justify-between">
                  <ThemedText type="defaultSemiBold">
                    Open Source Licenses
                  </ThemedText>
                  <IconSymbol
                    name="chevron.right"
                    size={20}
                    color={colors.text + "60"}
                  />
                </View>
              </TouchableOpacity>
            </ThemedView>
          </View>

          {/* Copyright */}
          <View className="px-4 py-6 items-center">
            <ThemedText className="text-sm opacity-50 text-center mb-2">
              © 2024 Zaikuu. All rights reserved.
            </ThemedText>
            <ThemedText className="text-xs opacity-40 text-center">
              Made with ❤️ for students and local vendors
            </ThemedText>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
