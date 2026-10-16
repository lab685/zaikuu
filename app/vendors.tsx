import { SearchBar } from "@/components/SearchBar";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { VendorListItemCard } from "@/components/VendorListItemCard";
import { Colors } from "@/constants/Colors";
import { VendorCardSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import { useStores } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { StoreListItem } from "@/models/storesModels";
import { StoreCategory, StoreCategoryLabels } from "@/models/enums";
import { getStoreCategoryLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

type SortOption = "distance" | "rating" | "name";

const SORT_OPTIONS: SortOption[] = ["distance", "rating", "name"];

// All app categories as chips (not just ones with existing stores)
const ALL_CATEGORY_CHIPS = [
  "All",
  ...(
    Object.values(StoreCategory).filter(
      (value) => typeof value === "number"
    ) as StoreCategory[]
  )
    .map((category) => StoreCategoryLabels[category])
    .sort(),
];

export default function VendorsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const params = useLocalSearchParams<{ category?: string; search?: string }>();

  const [searchQuery, setSearchQuery] = useState(params.search || "");
  const [selectedCategory, setSelectedCategory] = useState(
    params.category || "All"
  );
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Debounce the search input so filtering doesn't run on every keystroke
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  // Fetch stores from database
  const { data: storesData, isLoading, error, refetch } = useStores();

  // All categories as chips; selection filters stores by label
  const categories = ALL_CATEGORY_CHIPS;

  // Filter and sort stores
  const filteredStores = useMemo(() => {
    if (!storesData) return [];

    let filtered = storesData;

    // Filter by search query
    if (debouncedSearch) {
      filtered = filtered.filter(
        (store) =>
          store.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          (store.address &&
            store.address
              .toLowerCase()
              .includes(debouncedSearch.toLowerCase())) ||
          getStoreCategoryLabel(store.category)
            .toLowerCase()
            .includes(debouncedSearch.toLowerCase())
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
  }, [storesData, debouncedSearch, selectedCategory, sortBy]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleVendorPress = (store: StoreListItem) => {
    router.push(`/vendor/${store.id}`);
  };

  const handleSelectSort = (option: SortOption) => {
    setSortBy(option);
    setSortMenuOpen(false);
  };

  // Loading state
  if (isLoading && !storesData) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <KeyboardAvoidingView className="flex-1" behavior="padding">
            <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
              <TouchableOpacity onPress={() => router.back()} className="mr-4">
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <ThemedText type="title">All Vendors</ThemedText>
            </View>
            {/* Search Bar */}
            <View className="px-4 pt-4">
              <SearchBar
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search vendors..."
                debounceMs={300}
              />
            </View>

            {/* Filters */}
            <View className="px-4 pb-4 pt-4">
              <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => setSelectedCategory(item)}
                    className={`px-4 py-2 rounded-full border ${
                      selectedCategory === item
                        ? "bg-primary-500 border-primary-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`text-sm font-medium ${
                        selectedCategory === item ? "text-white" : "opacity-70"
                      }`}
                    >
                      {item}
                    </ThemedText>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item}
              />

              <View className="flex-row items-center justify-between mt-4">
                <ThemedText className="opacity-70">
                  Loading vendors...
                </ThemedText>

                <View>
                  <TouchableOpacity
                    onPress={() => setSortMenuOpen(!sortMenuOpen)}
                    className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg"
                  >
                    <ThemedText className="text-sm opacity-70 mr-1">
                      Sort:
                    </ThemedText>
                    <ThemedText className="text-sm font-medium capitalize">
                      {sortBy}
                    </ThemedText>
                    <Ionicons
                      name={sortMenuOpen ? "chevron-up" : "chevron-down"}
                      size={16}
                      color={colors.text}
                    />
                  </TouchableOpacity>

                  {sortMenuOpen && (
                    <ThemedView className="absolute right-0 top-9 z-10 rounded-lg border border-gray-200 dark:border-gray-700 shadow-md min-w-[140px]">
                      {SORT_OPTIONS.map((option) => (
                        <TouchableOpacity
                          key={option}
                          onPress={() => handleSelectSort(option)}
                          className={`px-4 py-3 flex-row items-center justify-between ${
                            option === sortBy
                              ? "bg-primary-50 dark:bg-primary-900/20"
                              : ""
                          }`}
                        >
                          <ThemedText className="text-sm capitalize">
                            {option}
                          </ThemedText>
                          {option === sortBy && (
                            <Ionicons
                              name="checkmark"
                              size={16}
                              color={colors.primary}
                            />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ThemedView>
                  )}
                </View>
              </View>
            </View>

            {/* Vendors List Skeleton */}
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 16 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <VendorCardSkeleton key={i} />
              ))}
            </ScrollView>
          </KeyboardAvoidingView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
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
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          {/* Header */}
          <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">All Vendors</ThemedText>
          </View>

          {/* Search Bar */}
          <View className="px-4 pt-4">
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search vendors..."
              debounceMs={300}
            />
          </View>

          {/* Filters */}
          <View className="px-4 pb-4 pt-4">
            {/* Categories */}
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSelectedCategory(item)}
                  className={`px-4 py-2 rounded-full border ${
                    selectedCategory === item
                      ? "bg-primary-500 border-primary-500"
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                >
                  <ThemedText
                    className={`text-sm font-medium ${
                      selectedCategory === item ? "text-white" : "opacity-70"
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

              <View>
                <TouchableOpacity
                  onPress={() => setSortMenuOpen(!sortMenuOpen)}
                  className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg"
                >
                  <ThemedText className="text-sm opacity-70 mr-1">
                    Sort:
                  </ThemedText>
                  <ThemedText className="text-sm font-medium capitalize">
                    {sortBy}
                  </ThemedText>
                  <Ionicons
                    name={sortMenuOpen ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={colors.text}
                  />
                </TouchableOpacity>

                {/* Dropdown menu */}
                {sortMenuOpen && (
                  <ThemedView className="absolute right-0 top-9 z-10 rounded-lg border border-gray-200 dark:border-gray-700 shadow-md min-w-[140px]">
                    {SORT_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option}
                        onPress={() => handleSelectSort(option)}
                        className={`px-4 py-3 flex-row items-center justify-between ${
                          option === sortBy
                            ? "bg-primary-50 dark:bg-primary-900/20"
                            : ""
                        }`}
                      >
                        <ThemedText className="text-sm capitalize">
                          {option}
                        </ThemedText>
                        {option === sortBy && (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={colors.primary}
                          />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ThemedView>
                )}
              </View>
            </View>
          </View>

          {/* Vendors List */}
          <FlatList
            data={filteredStores}
            renderItem={({ item }) => (
              <VendorListItemCard store={item} onPress={handleVendorPress} />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingTop: 0 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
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
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}
