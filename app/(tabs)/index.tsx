import CartFloatingButton from "@/components/CartFloatingButton";
import ChatFloatingButton from "@/components/ChatFloatingButton";
import { HeroSection } from "@/components/HeroSection";
import { ProductCard } from "@/components/ProductCard";
import { SearchFilter } from "@/components/SearchFilter";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser, useProducts, useQuickAddToCart } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import { ProductCategoryEnum } from "@/models/enums";
import { Product, ProductWithStore } from "@/models/productsModels";
import { getProductCategoryLabel } from "@/utils/commonUtils";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlatGrid } from "react-native-super-grid";

const screenWidth = Dimensions.get("window").width;
// 2 columns on normal phones: screen width minus horizontal padding (32)
// minus one gap between columns (16)
const gridItemDimension = Math.floor((screenWidth - 32 - 16) / 2);

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = !!currentUser?.user;

  const {
    data: productsData,
    isLoading,
    refetch,
    isRefetching,
  } = useProducts();

  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategoryEnum | null>(null);

  useEffect(() => {
    if (productsData) {
      setProducts(productsData);
    }
  }, [productsData]);

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    let filtered = products;

    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          ((product as ProductWithStore).store?.name || "")
            .toLowerCase()
            .includes(query) ||
          getProductCategoryLabel(product.category)
            .toLowerCase()
            .includes(query)
      );
    }

    if (selectedCategory !== null) {
      filtered = filtered.filter(
        (product) => product.category === selectedCategory
      );
    }

    return filtered;
  }, [products, searchQuery, selectedCategory]);

  const handleProductPress = (product: Product) => {
    // Navigate to product details
    router.push(`/product/${product.id}`);
  };

  const { mutateAsync: quickAddToCart, isPending: isAddingToCart } =
    useQuickAddToCart();

  const handleAddToCart = async (product: Product) => {
    // Guard against double-taps firing duplicate requests
    if (isAddingToCart) return;

    if (!isAuthenticated || !currentUser?.user?.user_id) {
      // Show login prompt for non-authenticated users
      showInfoToast(
        "Login Required",
        "Please log in to add items to your cart"
      );
      setTimeout(() => router.push("/auth/login"), 1000);
      return;
    }

    try {
      const result = await quickAddToCart({
        userId: currentUser.user.user_id,
        request: {
          product_id: product.id,
          quantity: 1,
        },
      });

      showSuccessToast("Added to Cart", result.message);
    } catch (error) {
      console.error("Error adding to cart:", error);
      showInfoToast("Error", "Failed to add item to cart. Please try again.");
    }
  };

  const handleExplorePress = () => {
    // Scroll to products or navigate to explore tab
    router.push("/(tabs)/explore");
  };

  const onRefresh = async () => {
    try {
      await refetch();
    } catch (error) {
      console.error("Error refreshing products:", error);
    }
  };

  const refreshing = isRefetching;

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            className="flex-1"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Section */}
            <View className="pt-4">
              <HeroSection onExplorePress={handleExplorePress} />
            </View>

            {/* Search and Filter */}
            <SearchFilter
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            {/* Products Section */}
            <ThemedView className="px-4">
              <ThemedText type="title" className="mb-4">
                {selectedCategory === null ? "All Products" : selectedCategory}
              </ThemedText>

              {isLoading ? (
                <ThemedView className="py-16 items-center">
                  <ActivityIndicator size="large" color={colors.primary} />
                  <ThemedText className="mt-3 opacity-60">
                    Loading products...
                  </ThemedText>
                </ThemedView>
              ) : filteredProducts.length === 0 ? (
                <ThemedView className="py-12 items-center">
                  <ThemedText className="text-center opacity-60">
                    No products found matching your criteria
                  </ThemedText>
                </ThemedView>
              ) : (
                <View>
                  <FlatGrid
                    itemDimension={gridItemDimension}
                    data={filteredProducts}
                    style={{ flex: 1 }}
                    spacing={16}
                    renderItem={({ item, index }) => (
                      <ProductCard
                        product={item}
                        onPress={handleProductPress}
                        onAddToCart={handleAddToCart}
                        addToCartDisabled={isAddingToCart}
                        index={index}
                      />
                    )}
                    scrollEnabled={false}
                  />
                </View>
              )}
            </ThemedView>
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
      <CartFloatingButton />
      <ChatFloatingButton />
    </SafeAreaView>
  );
}
