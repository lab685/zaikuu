import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { AnimatedIcons } from "@/components/ui/AnimatedIcon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useState } from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import { SafeAreaView } from "react-native-safe-area-context";

interface VendorCategory {
  id: string;
  name: string;
  icon: string;
  count: number;
  description: string;
}

const vendorCategories: VendorCategory[] = [
  {
    id: "1",
    name: "Food Stalls",
    icon: "house.fill",
    count: 25,
    description: "Local food vendors serving fresh meals",
  },
  {
    id: "2",
    name: "Snack Corners",
    icon: "paperplane.fill",
    count: 18,
    description: "Quick bites and evening snacks",
  },
  {
    id: "3",
    name: "Juice Bars",
    icon: "chevron.left.forwardslash.chevron.right",
    count: 12,
    description: "Fresh fruit juices and smoothies",
  },
  {
    id: "4",
    name: "Tea Stalls",
    icon: "chevron.right",
    count: 15,
    description: "Authentic chai and hot beverages",
  },
];

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <Animatable.View animation="fadeInDown" className="px-4 pt-6 pb-4">
            <ThemedText type="title" className="mb-2">
              Explore Vendors
            </ThemedText>
            <ThemedText className="opacity-70">
              Discover local vendors around your campus
            </ThemedText>
          </Animatable.View>

          {/* Stats Section */}
          <Animatable.View
            animation="slideInUp"
            delay={200}
            className="px-4 mb-6"
          >
            <ThemedView className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-4">
              <View className="flex-row justify-between items-center">
                <View className="items-center flex-1">
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    70+
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70">
                    Vendors
                  </ThemedText>
                </View>
                <View className="items-center flex-1">
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    500+
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70">
                    Products
                  </ThemedText>
                </View>
                <View className="items-center flex-1">
                  <ThemedText type="title" style={{ color: colors.primary }}>
                    4.8★
                  </ThemedText>
                  <ThemedText className="text-sm opacity-70">Rating</ThemedText>
                </View>
              </View>
            </ThemedView>
          </Animatable.View>

          {/* Categories */}
          <View className="px-4">
            <ThemedText type="subtitle" className="mb-4">
              Vendor Categories
            </ThemedText>

            {vendorCategories.map((category, index) => (
              <Animatable.View
                key={category.id}
                animation="fadeInUp"
                delay={index * 100 + 300}
              >
                <TouchableOpacity
                  onPress={() =>
                    setSelectedCategory(
                      selectedCategory === category.id ? null : category.id,
                    )
                  }
                  className="mb-4"
                  activeOpacity={0.8}
                >
                  <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                    <View className="flex-row items-center justify-between">
                      <View
                        className="flex-row items-center flex-1"
                        style={{ gap: 16 }}
                      >
                        <View className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-xl">
                          <AnimatedIcons.Bounce
                            name={category.icon as any}
                            size={24}
                            color={colors.primary}
                          />
                        </View>

                        <View className="flex-1">
                          <ThemedText type="defaultSemiBold" className="mb-1">
                            {category.name}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-70 mb-1">
                            {category.description}
                          </ThemedText>
                          <ThemedText
                            className="text-xs font-medium"
                            style={{ color: colors.primary }}
                          >
                            {category.count} vendors
                          </ThemedText>
                        </View>
                      </View>

                      <AnimatedIcons.ZoomIn
                        name="chevron.right"
                        size={20}
                        color={colors.icon}
                        style={{
                          transform: [
                            {
                              rotate:
                                selectedCategory === category.id
                                  ? "90deg"
                                  : "0deg",
                            },
                          ],
                        }}
                      />
                    </View>

                    {selectedCategory === category.id && (
                      <Animatable.View
                        animation="slideInDown"
                        className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                      >
                        <ThemedText className="text-sm opacity-70">
                          Explore {category.count} vendors in this category.
                          Find the best {category.name.toLowerCase()} near your
                          location.
                        </ThemedText>

                        <TouchableOpacity
                          className="bg-primary-500 px-4 py-2 rounded-lg mt-3 self-start"
                          activeOpacity={0.8}
                        >
                          <ThemedText className="text-white font-medium">
                            View All
                          </ThemedText>
                        </TouchableOpacity>
                      </Animatable.View>
                    )}
                  </ThemedView>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>

          {/* Popular Vendors Section */}
          <View className="px-4 mt-6">
            <ThemedText type="subtitle" className="mb-4">
              Popular This Week
            </ThemedText>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 16 }}
            >
              {[1, 2, 3, 4].map((item, index) => (
                <Animatable.View
                  key={item}
                  animation="fadeInRight"
                  delay={index * 100 + 600}
                >
                  <TouchableOpacity className="w-40" activeOpacity={0.8}>
                    <ThemedView className="rounded-2xl p-4 border border-gray-200 dark:border-gray-700">
                      <View className="bg-primary-100 dark:bg-primary-900/30 w-12 h-12 rounded-xl items-center justify-center mb-3">
                        <AnimatedIcons.Pulse
                          name="house.fill"
                          size={24}
                          color={colors.primary}
                        />
                      </View>

                      <ThemedText type="defaultSemiBold" className="mb-1">
                        Vendor {item}
                      </ThemedText>
                      <ThemedText className="text-xs opacity-70 mb-2">
                        Fast Food • 4.{item + 3}★
                      </ThemedText>
                      <ThemedText
                        className="text-xs font-medium"
                        style={{ color: colors.primary }}
                      >
                        {20 + item * 5} items
                      </ThemedText>
                    </ThemedView>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </ScrollView>
          </View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
