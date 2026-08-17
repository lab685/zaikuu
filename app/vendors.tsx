import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useStores } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { StoreListItem } from "@/models/storesModels";
import { getStoreCategoryLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const params = useLocalSearchParams<{ category?: string; search?: string }>();

  const [searchQuery, setSearchQuery] = useState(params.search || "");
  const [selectedCategory, setSelectedCategory] = useState(
    params.category || "All"
  );
  const [sortBy, setSortBy] = useState<"distance" | "rating" | "name">(
    "rating"
  );

  // Fetch stores from database
  const { data: storesData, isLoading, error, refetch } = useStores();

  // Get unique categories from stores
  const categories = useMemo(() => {
    if (!storesData) return ["All"];
    const uniqueCategories = Array.from(
      new Set(storesData.map((store) => getStoreCategoryLabel(store.category)))
    );
    return ["All", ...uniqueCategories.sort()];
  }, [storesData]);

  // Filter and sort stores
  const filteredStores = useMemo(() => {
    if (!storesData) return [];

    let filtered = storesData;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (store) =>
          store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (store.address &&
            store.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
          getStoreCategoryLabel(store.category)
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (store) => getStoreCategoryLabel(store.category) === selectedCategory
      );
    }

    // Sort stores
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "distance":
          return (a.distance || 0) - (b.distance || 0);
        case "rating":
          return b.average_rating - a.average_rating;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return sorted;
  }, [storesData, searchQuery, selectedCategory, sortBy]);

  const onRefresh = async () => {
    await refetch();
  };

  const handleVendorPress = (store: StoreListItem) => {
    router.push(`/vendor/${store.id}`);
  };

  const renderVendorItem = ({ item: store }: { item: StoreListItem }) => (
    <TouchableOpacity
      onPress={() => handleVendorPress(store)}
      className="mb-4"
      activeOpacity={0.8}
    >
      <ThemedView className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        {/* Vendor Image */}
        <View className="relative">
          <Image
            source={{
              uri:
                store.store_images && store.store_images.length > 0
                  ? store.store_images[0]
                  : "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop",
            }}
            style={{ width: "100%", height: 160 }}
            contentFit="cover"
          />

          {/* Status Badge */}
          <View
            className={`absolute top-3 left-3 px-2 py-1 rounded-full ${store.is_open ? "bg-green-500" : "bg-red-500"
              }`}
          >
            <ThemedText className="text-white text-xs font-medium">
              {store.is_open ? "Open" : "Closed"}
            </ThemedText>
          </View>

          {/* Distance Badge */}
          {store.distance !== undefined && (
            <View className="absolute bottom-3 right-3 bg-black/70 px-2 py-1 rounded-full">
              <ThemedText className="text-white text-xs">
                {store.distance.toFixed(1)} km
              </ThemedText>
            </View>
          )}
        </View>

        {/* Vendor Info */}
        <View className="p-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {store.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1">
                {store.address}
              </ThemedText>
              <ThemedText className="text-xs opacity-60">
                {getStoreCategoryLabel(store.category)}
              </ThemedText>
            </View>

            <View className="items-end">
              <View className="flex-row items-center mb-1">
                <Ionicons name="star" size={14} color="#FFC107" />
                <ThemedText className="text-sm font-medium ml-1">
                  {store.average_rating.toFixed(1)}
                </ThemedText>
                <ThemedText className="text-xs opacity-60 ml-1">
                  ({store.total_reviews})
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Timing and Delivery */}
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={14} color={colors.text} />
              <ThemedText className="text-xs opacity-70 ml-1">
                {store.opening_time} - {store.closing_time}
              </ThemedText>
            </View>

            {store.estimated_delivery_time && (
              <View className="flex-row items-center">
                <Ionicons
                  name="bicycle-outline"
                  size={14}
                  color={colors.primary}
                />
                <ThemedText
                  className="text-xs font-medium ml-1"
                  style={{ color: colors.primary }}
                >
                  {store.estimated_delivery_time} mins
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">All Vendors</ThemedText>
          </View>
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText className="mt-4 opacity-70">
              Loading vendors...
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">All Vendors</ThemedText>
          </View>
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
            <ThemedText type="subtitle" className="mt-4 mb-2 text-center">
              Failed to load vendors
            </ThemedText>
            <ThemedText className="text-center opacity-70 mb-4">
              {error.message}
            </ThemedText>
            <TouchableOpacity
              onPress={() => refetch()}
              className="bg-primary-500 px-6 py-3 rounded-full"
            >
              <ThemedText className="text-white font-medium">
                Try Again
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title">All Vendors</ThemedText>
        </View>

        {/* Search Bar */}
        <View className="px-4 py-4">
          <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3">
            <Ionicons name="search-outline" size={20} color={colors.text} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search vendors..."
              placeholderTextColor={colors.text + "80"}
              className="flex-1 ml-3 text-base"
              style={{ color: colors.text }}
            />
          </View>
        </View>

        {/* Filters */}
        <View className="px-4 pb-4">
          {/* Categories */}
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item)}
                className={`px-4 py-2 rounded-full border ${selectedCategory === item
                    ? "bg-primary-500 border-primary-500"
                    : "border-gray-300 dark:border-gray-600"
                  }`}
              >
                <ThemedText
                  className={`text-sm font-medium ${selectedCategory === item ? "text-white" : "opacity-70"
                    }`}
                >
                  {item}
                </ThemedText>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item}
          />

          {/* Sort Options */}
          <View className="flex-row items-center justify-between mt-4">
            <ThemedText className="opacity-70">
              {filteredStores.length} vendors found
            </ThemedText>

            <View className="flex-row items-center">
              <ThemedText className="text-sm opacity-70 mr-2">
                Sort by:
              </ThemedText>
              <TouchableOpacity
                onPress={() => {
                  const options = ["distance", "rating", "name"] as const;
                  const currentIndex = options.indexOf(sortBy);
                  const nextIndex = (currentIndex + 1) % options.length;
                  setSortBy(options[nextIndex]);
                }}
                className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg"
              >
                <ThemedText className="text-sm font-medium capitalize">
                  {sortBy}
                </ThemedText>
                <Ionicons name="chevron-down" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Vendors List */}
        <FlatList
          data={filteredStores}
          renderItem={renderVendorItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-12">
              <Ionicons
                name="storefront-outline"
                size={64}
                color={colors.text}
              />
              <ThemedText type="title" className="mt-4 mb-2 text-center">
                No vendors found
              </ThemedText>
              <ThemedText className="text-center opacity-70">
                Try adjusting your search or filters
              </ThemedText>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}
