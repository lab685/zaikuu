import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useStores } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { StoreCategory } from "@/models/enums";
import { VendorCategory } from "@/models/uiModels";
import { PopularVendor } from "@/models/vendorModels";
import { getStoreCategoryLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Category icon mapping
const categoryIcons: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]: "restaurant-outline",
  [StoreCategory.CAFE]: "cafe-outline",
  [StoreCategory.FAST_FOOD]: "fast-food-outline",
  [StoreCategory.GROCERY]: "cart-outline",
  [StoreCategory.BAKERY]: "pizza-outline",
  [StoreCategory.BEVERAGES]: "wine-outline",
  [StoreCategory.SNACKS]: "fast-food-outline",
  [StoreCategory.PHARMACY]: "medical-outline",
  [StoreCategory.STATIONERY]: "pencil-outline",
  [StoreCategory.CLOTHING]: "shirt-outline",
  [StoreCategory.ELECTRONICS]: "laptop-outline",
  [StoreCategory.BOOKS]: "book-outline",
  [StoreCategory.OTHER]: "grid-outline",
};

// Category images mapping
const categoryImages: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
  [StoreCategory.CAFE]:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=200&fit=crop",
  [StoreCategory.FAST_FOOD]:
    "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=300&h=200&fit=crop",
  [StoreCategory.GROCERY]:
    "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=300&h=200&fit=crop",
  [StoreCategory.BAKERY]:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&h=200&fit=crop",
  [StoreCategory.BEVERAGES]:
    "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=300&h=200&fit=crop",
  [StoreCategory.SNACKS]:
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200&fit=crop",
  [StoreCategory.PHARMACY]:
    "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=300&h=200&fit=crop",
  [StoreCategory.STATIONERY]:
    "https://images.unsplash.com/photo-1612968062487-0e5ac3f00d3b?w=300&h=200&fit=crop",
  [StoreCategory.CLOTHING]:
    "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=300&h=200&fit=crop",
  [StoreCategory.ELECTRONICS]:
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300&h=200&fit=crop",
  [StoreCategory.BOOKS]:
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=300&h=200&fit=crop",
  [StoreCategory.OTHER]:
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop",
};

// Category descriptions
const categoryDescriptions: Record<StoreCategory, string> = {
  [StoreCategory.RESTAURANT]: "Full-service dining options",
  [StoreCategory.CAFE]: "Coffee shops and casual eateries",
  [StoreCategory.FAST_FOOD]: "Quick bites and fast service",
  [StoreCategory.GROCERY]: "Daily essentials and groceries",
  [StoreCategory.BAKERY]: "Fresh baked goods and pastries",
  [StoreCategory.BEVERAGES]: "Drinks and refreshments",
  [StoreCategory.SNACKS]: "Quick snacks and munchies",
  [StoreCategory.PHARMACY]: "Medicines and health products",
  [StoreCategory.STATIONERY]: "Books, pens, and supplies",
  [StoreCategory.CLOTHING]: "Fashion and apparel",
  [StoreCategory.ELECTRONICS]: "Gadgets and devices",
  [StoreCategory.BOOKS]: "Books and reading materials",
  [StoreCategory.OTHER]: "Other services",
};

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all stores
  const { data: storesData, isLoading, error } = useStores();

  // Process stores data to create categories and popular vendors
  const { vendorCategories, popularVendors } = useMemo(() => {
    if (!storesData) {
      return { vendorCategories: [], popularVendors: [] };
    }

    // Group stores by category and count them
    const categoryCount = new Map<StoreCategory, number>();
    storesData.forEach((store) => {
      categoryCount.set(
        store.category,
        (categoryCount.get(store.category) || 0) + 1
      );
    });

    // Create vendor categories from actual data
    const categories: VendorCategory[] = Array.from(categoryCount.entries())
      .filter(([_, count]) => count > 0)
      .map(([category, count]) => ({
        id: category.toString(),
        name: getStoreCategoryLabel(category),
        icon: categoryIcons[category],
        color: colors.primary,
        count,
        description: categoryDescriptions[category],
        image: categoryImages[category],
      }))
      .sort((a, b) => b.count - a.count);

    // Create popular vendors from active stores with highest ratings
    const popular: PopularVendor[] = storesData
      .filter((store) => store.is_active)
      .sort((a, b) => b.average_rating - a.average_rating)
      .slice(0, 10)
      .map((store) => ({
        id: store.id,
        name: store.name,
        category: getStoreCategoryLabel(store.category),
        rating: store.average_rating,
        image:
          store.store_images && store.store_images.length > 0
            ? store.store_images[0]
            : categoryImages[store.category],
        distance: 0.5, // TODO: Calculate actual distance using coordinates
        deliveryTime: "15-20 mins", // TODO: Calculate based on distance
        estimatedDelivery: "15-20 mins",
        minimumOrder: 50, // TODO: Add minimum_order to store model
        isOpen: store.is_active, // TODO: Check against opening hours
      }));

    return { vendorCategories: categories, popularVendors: popular };
  }, [storesData, colors.primary]);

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

          {/* Loading State */}
          {isLoading && (
            <View className="py-20">
              <ActivityIndicator size="large" color={colors.primary} />
              <ThemedText className="text-center mt-4 opacity-70">
                Loading vendors...
              </ThemedText>
            </View>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <View className="px-4 py-20">
              <ThemedView className="bg-red-100 dark:bg-red-900/20 rounded-2xl p-6 items-center">
                <Ionicons
                  name="alert-circle-outline"
                  size={48}
                  color="#EF4444"
                />
                <ThemedText className="text-center mt-4 font-semibold">
                  Failed to load vendors
                </ThemedText>
                <ThemedText className="text-center mt-2 opacity-70">
                  Please check your connection and try again
                </ThemedText>
              </ThemedView>
            </View>
          )}

          {/* Content */}
          {!isLoading && !error && storesData && (
            <>
              {/* Stats Section */}
              <View className="px-4 mb-6">
                <ThemedView className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-4">
                  <View className="flex-row justify-between items-center">
                    <View className="items-center flex-1">
                      <ThemedText
                        type="title"
                        style={{ color: colors.primary }}
                      >
                        {storesData.length}
                      </ThemedText>
                      <ThemedText className="text-sm opacity-70">
                        Vendors
                      </ThemedText>
                    </View>
                    <View className="items-center flex-1">
                      <ThemedText
                        type="title"
                        style={{ color: colors.primary }}
                      >
                        {vendorCategories.length}
                      </ThemedText>
                      <ThemedText className="text-sm opacity-70">
                        Categories
                      </ThemedText>
                    </View>
                    <View className="items-center flex-1">
                      <ThemedText
                        type="title"
                        style={{ color: colors.primary }}
                      >
                        {storesData.length > 0
                          ? (
                              storesData.reduce(
                                (sum, store) => sum + store.average_rating,
                                0
                              ) / storesData.length
                            ).toFixed(1)
                          : "0.0"}
                        ★
                      </ThemedText>
                      <ThemedText className="text-sm opacity-70">
                        Rating
                      </ThemedText>
                    </View>
                  </View>
                </ThemedView>
              </View>

              {/* Categories */}
              {vendorCategories.length > 0 && (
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
              )}

              {/* Popular Vendors Section */}
              {popularVendors.length > 0 && (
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
              )}

              {/* No Data State */}
              {vendorCategories.length === 0 && popularVendors.length === 0 && (
                <View className="px-4 py-20">
                  <ThemedView className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-6 items-center">
                    <Ionicons
                      name="storefront-outline"
                      size={48}
                      color={colors.text}
                      style={{ opacity: 0.5 }}
                    />
                    <ThemedText className="text-center mt-4 font-semibold">
                      No vendors available yet
                    </ThemedText>
                    <ThemedText className="text-center mt-2 opacity-70">
                      Check back later for new vendors
                    </ThemedText>
                  </ThemedView>
                </View>
              )}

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
                    <ThemedText className="mt-2 font-medium">
                      View Cart
                    </ThemedText>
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
                    <ThemedText className="mt-2 font-medium">
                      My Orders
                    </ThemedText>
                    <ThemedText className="text-sm opacity-70">
                      Track orders
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          <View className="h-6" />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
