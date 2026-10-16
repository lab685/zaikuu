import { ThemedText } from "@/components/ThemedText";
import { CategoryTileSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import { ThemedView } from "@/components/ThemedView";
import { VendorCategoryTile } from "@/components/VendorCategoryTile";
import { Colors } from "@/constants/Colors";
import { useStores } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { StoreCategory, StoreCategoryLabels } from "@/models/enums";
import { VendorCategory } from "@/models/uiModels";
import {
  categoryDescriptions,
  categoryImages,
  categoryIcons,
} from "@/utils/categoryAssets";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ALL_STORE_CATEGORIES = Object.values(StoreCategory).filter(
  (value) => typeof value === "number"
) as StoreCategory[];

// Responsive grid: more columns on larger screens
function getCategoryColumns(width: number) {
  if (width >= 1024) return 4;
  if (width >= 768) return 3;
  return 2;
}

export default function VendorCategoriesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { width: windowWidth } = useWindowDimensions();
  const categoryColumns = getCategoryColumns(windowWidth);

  const { data: storesData, isLoading, error } = useStores();

  const vendorCategories = useMemo(() => {
    if (!storesData) return [];

    const categoryCount = new Map<StoreCategory, number>();
    storesData.forEach((store) => {
      categoryCount.set(
        store.category,
        (categoryCount.get(store.category) || 0) + 1
      );
    });

    // Show every app category, sorted by vendor count (max -> min)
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

    return categories;
  }, [storesData, colors.primary]);

  const handleCategoryPress = (category: VendorCategory) => {
    router.push({
      pathname: "/vendors",
      params: { category: category.name },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">Vendor Categories</ThemedText>
          </View>
          <View className="flex-1 p-4" style={{ gap: 12 }}>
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
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <ThemedText type="title">Vendor Categories</ThemedText>
          </View>
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
            <ThemedText type="subtitle" className="mt-4 mb-2 text-center">
              Failed to load categories
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.replace("/vendor-categories")}
              className="bg-primary-500 px-6 py-3 rounded-full mt-2"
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
        {/* Header */}
        <View className="flex-row items-center px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title">Vendor Categories</ThemedText>
        </View>

        <FlatList
          data={vendorCategories}
          renderItem={({ item }) => (
            <VendorCategoryTile category={item} onPress={handleCategoryPress} />
          )}
          keyExtractor={(item) => item.id}
          numColumns={categoryColumns}
          key={categoryColumns}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{
            gap: 12,
            padding: 16,
          }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Ionicons
                name="grid-outline"
                size={48}
                color={colors.textSecondary}
              />
              <ThemedText className="text-center mt-4 opacity-70">
                No categories available
              </ThemedText>
            </View>
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}
