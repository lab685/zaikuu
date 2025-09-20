import { HeroSection } from "@/components/home/HeroSection";
import { ProductCard } from "@/components/home/ProductCard";
import { SearchFilter } from "@/components/home/SearchFilter";
import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { useGetAllProducts } from "@/hooks/useProduct";
import { categoryDisplayNames } from "@/lib/enumMapping";
import { Product, ProductCategoryEnum } from "@/models/productModel";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlatGrid } from "react-native-super-grid";

const categories = Object.values(ProductCategoryEnum)
  .filter((value): value is ProductCategoryEnum => typeof value === "number")
  .map((category) => categoryDisplayNames[category]);

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const {
    data: apiProducts,
    isLoading: isLoadingProducts,
    refetch: refetchProducts,
  } = useGetAllProducts();

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!apiProducts) {
      setFilteredProducts([]);
      return;
    }

    let filtered = apiProducts.filter(
      (product: Product) => product.is_active && product.is_available
    );

    if (searchQuery) {
      filtered = filtered.filter(
        (product: Product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          categoryDisplayNames[product.category]
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (product: Product) =>
          categoryDisplayNames[product.category] === selectedCategory
      );
    }

    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory, apiProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchProducts();
    } catch (error) {
      console.error("Error refreshing products:", error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        >
          <View className="pt-4">
            <HeroSection
              onExplorePress={() => router.push("/(protected)/(tabs)/explore")}
            />
          </View>

          {/* Search and Filter */}
          <SearchFilter
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            categories={["All", ...categories]}
          />

          {/* Products Section */}
          <ThemedView className="px-4">
            <ThemedView className="flex-row justify-between items-center mb-4">
              <ThemedText type="title">
                {selectedCategory === "All" ? "All Products" : selectedCategory}
              </ThemedText>
              {isLoadingProducts && (
                <ActivityIndicator size="small" color={colors.primary} />
              )}
            </ThemedView>

            {isLoadingProducts && !refreshing ? (
              <ThemedView className="py-12 items-center">
                <ActivityIndicator size="large" color={colors.primary} />
                <ThemedText className="mt-4 text-center opacity-60">
                  Loading products...
                </ThemedText>
              </ThemedView>
            ) : filteredProducts.length === 0 ? (
              <ThemedView className="py-12 items-center">
                <ThemedText className="text-center opacity-60">
                  {searchQuery || selectedCategory !== "All"
                    ? "No products found matching your criteria"
                    : "No products available at the moment"}
                </ThemedText>
              </ThemedView>
            ) : (
              <View>
                <FlatGrid
                  itemDimension={150}
                  data={filteredProducts}
                  style={{ flex: 1 }}
                  spacing={16}
                  renderItem={({ item, index }) => (
                    <ProductCard product={item} />
                  )}
                  scrollEnabled={false}
                />
              </View>
            )}
          </ThemedView>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
