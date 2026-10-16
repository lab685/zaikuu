import { PopularVendorCard } from "@/components/PopularVendorCard";
import { SearchBar } from "@/components/SearchBar";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { VendorCategoryTile } from "@/components/VendorCategoryTile";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import {
  CategoryTileSkeleton,
  VendorCardSkeleton,
} from "@/components/ui/Skeleton/LayoutSkeletons";
import { Colors } from "@/constants/Colors";
import { useStores } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { StoreCategory, StoreCategoryLabels } from "@/models/enums";
import { VendorCategory } from "@/models/uiModels";
import { PopularVendor } from "@/models/vendorModels";
import {
  categoryDescriptions,
  categoryImages,
  categoryIcons,
} from "@/utils/categoryAssets";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

const ALL_STORE_CATEGORIES = Object.values(StoreCategory).filter(
  (value) => typeof value === "number"
) as StoreCategory[];

// Responsive grid: more columns on larger screens, always 2 rows
function getCategoryColumns(width: number) {
  if (width >= 1024) return 4;
  if (width >= 768) return 3;
  return 2;
}

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [searchQuery, setSearchQuery] = useState("");
  const { width: windowWidth } = useWindowDimensions();
  const categoryColumns = getCategoryColumns(windowWidth);

  // Fetch all stores
  const { data: storesData, isLoading, error } = useStores();

  // Process stores data to create categories and popular vendors
  const { vendorCategories, popularVendors } = useMemo(() => {
    if (!storesData) {
      return { vendorCategories: [], popularVendors: [] };
    }

    // Count stores per category
    const categoryCount = new Map<StoreCategory, number>();
    storesData.forEach((store) => {
      categoryCount.set(
        store.category,
        (categoryCount.get(store.category) || 0) + 1
      );
    });

    // Show every app category, even ones without stores yet, so vendors
    // know the marketplace supports them
    const categories: VendorCategory[] = ALL_STORE_CATEGORIES.map(
      (category) => ({
        id: category.toString(),
        name: StoreCategoryLabels[category],
        icon: categoryIcons[category],
        color: colors.primary,
        count: categoryCount.get(category) || 0,
        description: categoryDescriptions[category],
        image: categoryImages[category],
      })
    ).sort((a, b) => b.count - a.count);

    // Create popular vendors from active stores with highest ratings
    const popular: PopularVendor[] = storesData
      .filter((store) => store.is_active)
      .sort((a, b) => b.average_rating - a.average_rating)
      .slice(0, 10)
      .map((store) => ({
        id: store.id,
        name: store.name,
        category: StoreCategoryLabels[store.category],
        rating: store.average_rating,
        image:
          store.store_images && store.store_images.length > 0
            ? store.store_images[0]
            : categoryImages[store.category],
        distance: 0.5, // TODO: Calculate actual distance using coordinates
        deliveryTime: "15-20 mins", // TODO: Calculate based on distance
        estimatedDelivery: "15-20 mins",
        minimumOrder: 50, // TODO: Add minimum_order to store model
        isOpen: store.is_open,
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

  const handleViewAllCategories = () => {
    router.push("/vendor-categories");
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/vendors",
        params: { search: searchQuery },
      });
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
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
              <SearchBar
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search vendors, food, categories..."
                onSubmit={handleSearch}
              />
            </View>

            {/* Loading State */}
            {isLoading && (
              <>
                {/* Stats banner skeleton */}
                <View className="px-4 mb-6">
                  <ThemedView className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-4">
                    <View className="flex-row justify-between items-center">
                      {[0, 1, 2].map((i) => (
                        <View key={i} className="items-center flex-1 gap-2">
                          <Shimmer width={40} height={24} />
                          <Shimmer width={60} height={12} />
                        </View>
                      ))}
                    </View>
                  </ThemedView>
                </View>

                {/* Category tile grid skeleton */}
                <View className="px-4 mb-6">
                  <View className="flex-row justify-between items-center mb-4">
                    <Shimmer width={140} height={18} />
                    <Shimmer width={60} height={14} />
                  </View>
                  <View style={{ gap: 12 }}>
                    {Array.from({ length: 2 }, (_, row) => (
                      <View key={row} className="flex-row" style={{ gap: 12 }}>
                        {Array.from({ length: categoryColumns }, (_, col) => (
                          <View key={col} className="flex-1">
                            <CategoryTileSkeleton />
                          </View>
                        ))}
                      </View>
                    ))}
                  </View>
                </View>

                {/* Popular vendors rail skeleton */}
                <View className="mb-6">
                  <View className="flex-row justify-between items-center px-4 mb-4">
                    <Shimmer width={150} height={18} />
                    <Shimmer width={60} height={14} />
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 16 }}
                  >
                    {[0, 1, 2, 3].map((i) => (
                      <VendorCardSkeleton key={i} compact />
                    ))}
                  </ScrollView>
                </View>

                {/* Quick actions skeleton */}
                <View className="px-4 mb-6">
                  <Shimmer
                    width={120}
                    height={18}
                    style={{ marginBottom: 16 }}
                  />
                  <View className="flex-row justify-between">
                    <ThemedView className="flex-1 bg-primary-100 dark:bg-primary-900/30 rounded-2xl p-4 mr-2 gap-2">
                      <Shimmer width={24} height={24} circle />
                      <Shimmer width="60%" height={14} />
                      <Shimmer width="80%" height={12} />
                    </ThemedView>
                    <ThemedView className="flex-1 bg-primary-100 dark:bg-primary-900/30 rounded-2xl p-4 ml-2 gap-2">
                      <Shimmer width={24} height={24} circle />
                      <Shimmer width="60%" height={14} />
                      <Shimmer width="80%" height={12} />
                    </ThemedView>
                  </View>
                </View>
              </>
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
                          {
                            vendorCategories.filter((c) => (c.count ?? 0) > 0)
                              .length
                          }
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
                <View className="px-4 mb-6">
                  <View className="flex-row justify-between items-center mb-4">
                    <ThemedText type="subtitle">Vendor Categories</ThemedText>
                    <TouchableOpacity onPress={handleViewAllCategories}>
                      <ThemedText
                        className="font-medium"
                        style={{ color: colors.primary }}
                      >
                        View All
                      </ThemedText>
                    </TouchableOpacity>
                  </View>

                  <FlatList
                    data={vendorCategories.slice(0, categoryColumns * 2)}
                    renderItem={({ item }) => (
                      <VendorCategoryTile
                        category={item}
                        onPress={handleCategoryPress}
                      />
                    )}
                    keyExtractor={(item) => item.id}
                    numColumns={categoryColumns}
                    scrollEnabled={false}
                    columnWrapperStyle={{ gap: 12 }}
                    contentContainerStyle={{ gap: 12 }}
                    key={categoryColumns}
                  />
                </View>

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
                      renderItem={({ item }) => (
                        <PopularVendorCard
                          vendor={item}
                          onPress={handleVendorPress}
                        />
                      )}
                      keyExtractor={(item) => item.id}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingHorizontal: 16 }}
                    />
                  </View>
                )}

                {/* No Data State */}
                {popularVendors.length === 0 && (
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
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
