import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface VendorCategory {
  id: string;
  name: string;
  icon: string;
  count: number;
  description: string;
  image: string;
}

interface PopularVendor {
  id: string;
  name: string;
  category: string;
  rating: number;
  image: string;
  distance: number;
  estimatedDelivery: string;
  isOpen: boolean;
}

const vendorCategories: VendorCategory[] = [
  {
    id: "1",
    name: "Food Stalls",
    icon: "restaurant-outline",
    count: 25,
    description: "Local food vendors serving fresh meals",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
  },
  {
    id: "2",
    name: "Snack Corners",
    icon: "fast-food-outline",
    count: 18,
    description: "Quick bites and evening snacks",
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
  },
  {
    id: "3",
    name: "Juice Bars",
    icon: "wine-outline",
    count: 12,
    description: "Fresh fruit juices and smoothies",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=300&h=200&fit=crop",
  },
  {
    id: "4",
    name: "Tea Stalls",
    icon: "cafe-outline",
    count: 15,
    description: "Authentic chai and hot beverages",
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
  },
];

const popularVendors: PopularVendor[] = [
  {
    id: "1",
    name: "Sharma Snacks",
    category: "Snacks",
    rating: 4.5,
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=200&fit=crop",
    distance: 0.2,
    estimatedDelivery: "15-20 mins",
    isOpen: true,
  },
  {
    id: "2",
    name: "Chai Corner",
    category: "Beverages",
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop",
    distance: 0.1,
    estimatedDelivery: "10-15 mins",
    isOpen: true,
  },
  {
    id: "3",
    name: "Home Kitchen",
    category: "Meals",
    rating: 4.3,
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
    distance: 0.3,
    estimatedDelivery: "25-30 mins",
    isOpen: false,
  },
  {
    id: "4",
    name: "Street Delights",
    category: "Street Food",
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=200&fit=crop",
    distance: 0.4,
    estimatedDelivery: "20-25 mins",
    isOpen: true,
  },
];

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [searchQuery, setSearchQuery] = useState("");

  const handleCategoryPress = (category: VendorCategory) => {
    router.push({
      pathname: "/vendors",
      params: { category: category.name },
    });
  };

  const handleVendorPress = (vendor: PopularVendor) => {
    router.push(`/vendor/${vendor.id}`);
  };

  const handleViewAllVendors = () => {
    router.push("/vendors");
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/vendors",
        params: { search: searchQuery },
      });
    }
  };

  const renderCategoryItem = ({ item: category }: { item: VendorCategory }) => (
    <TouchableOpacity
      onPress={() => handleCategoryPress(category)}
      className="mb-4"
      activeOpacity={0.8}
    >
      <ThemedView className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <Image
          source={{ uri: category.image }}
          style={{ width: "100%", height: 120 }}
          contentFit="cover"
        />

        <View className="absolute inset-0 bg-black/40 rounded-2xl" />

        <View className="absolute inset-0 p-4 justify-end">
          <ThemedText type="defaultSemiBold" className="text-white mb-1">
            {category.name}
          </ThemedText>
          <ThemedText className="text-white/80 text-sm mb-2">
            {category.description}
          </ThemedText>
          <ThemedText className="text-white/90 text-xs font-medium">
            {category.count} vendors
          </ThemedText>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  const renderPopularVendor = ({ item: vendor }: { item: PopularVendor }) => (
    <TouchableOpacity
      onPress={() => handleVendorPress(vendor)}
      className="w-48 mr-4"
      activeOpacity={0.8}
    >
      <ThemedView className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <View className="relative">
          <Image
            source={{ uri: vendor.image }}
            style={{ width: "100%", height: 100 }}
            contentFit="cover"
          />

          <View
            className={`absolute top-2 left-2 px-2 py-1 rounded-full ${
              vendor.isOpen ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <ThemedText className="text-white text-xs font-medium">
              {vendor.isOpen ? "Open" : "Closed"}
            </ThemedText>
          </View>

          <View className="absolute top-2 right-2 bg-black/70 px-2 py-1 rounded-full">
            <ThemedText className="text-white text-xs">
              {vendor.distance} km
            </ThemedText>
          </View>
        </View>

        <View className="p-3">
          <ThemedText type="defaultSemiBold" className="mb-1">
            {vendor.name}
          </ThemedText>
          <ThemedText className="text-sm opacity-70 mb-2">
            {vendor.category}
          </ThemedText>

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="star" size={14} color="#FFC107" />
              <ThemedText className="text-sm font-medium ml-1">
                {vendor.rating}
              </ThemedText>
            </View>

            <ThemedText
              className="text-xs font-medium"
              style={{ color: colors.primary }}
            >
              {vendor.estimatedDelivery}
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="px-4 pt-6 pb-4">
            <ThemedText type="title" className="mb-2">
              Explore Vendors
            </ThemedText>
            <ThemedText className="opacity-70">
              Discover local vendors around your campus
            </ThemedText>
          </View>

          {/* Search Bar */}
          <View className="px-4 mb-6">
            <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
              <Ionicons name="search-outline" size={20} color={colors.text} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search vendors, food, categories..."
                placeholderTextColor={colors.text + "80"}
                className="flex-1 ml-3 text-base"
                style={{ color: colors.text }}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={handleSearch}>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Stats Section */}
          <View className="px-4 mb-6">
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
          </View>

          {/* Categories */}
          <View className="px-4 mb-6">
            <View className="flex-row justify-between items-center mb-4">
              <ThemedText type="subtitle">Vendor Categories</ThemedText>
              <TouchableOpacity onPress={handleViewAllVendors}>
                <ThemedText
                  className="font-medium"
                  style={{ color: colors.primary }}
                >
                  View All
                </ThemedText>
              </TouchableOpacity>
            </View>

            <FlatList
              data={vendorCategories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>

          {/* Popular Vendors Section */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center px-4 mb-4">
              <ThemedText type="subtitle">Popular This Week</ThemedText>
              <TouchableOpacity onPress={handleViewAllVendors}>
                <ThemedText
                  className="font-medium"
                  style={{ color: colors.primary }}
                >
                  See All
                </ThemedText>
              </TouchableOpacity>
            </View>

            <FlatList
              data={popularVendors}
              renderItem={renderPopularVendor}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16 }}
            />
          </View>

          {/* Quick Actions */}
          <View className="px-4 mb-6">
            <ThemedText type="subtitle" className="mb-4">
              Quick Actions
            </ThemedText>

            <View className="flex-row justify-between">
              <TouchableOpacity
                onPress={() => router.push("/cart")}
                className="flex-1 bg-primary-100 dark:bg-primary-900/30 rounded-2xl p-4 mr-2"
              >
                <Ionicons
                  name="cart-outline"
                  size={24}
                  color={colors.primary}
                />
                <ThemedText className="mt-2 font-medium">View Cart</ThemedText>
                <ThemedText className="text-sm opacity-70">
                  Check your items
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("/(tabs)/orders")}
                className="flex-1 bg-primary-100 dark:bg-primary-900/30 rounded-2xl p-4 ml-2"
              >
                <Ionicons
                  name="receipt-outline"
                  size={24}
                  color={colors.primary}
                />
                <ThemedText className="mt-2 font-medium">My Orders</ThemedText>
                <ThemedText className="text-sm opacity-70">
                  Track orders
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
