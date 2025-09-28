import { Product } from "@/api";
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
import { ProductCategoryEnum } from "@/models";
import { showInfoToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlatGrid } from "react-native-super-grid";

// Mock data - replace with actual API calls
// const mockProducts: Product[] = [
//   {
//     id: "1",
//     name: "Fresh Samosa",
//     price: 15,
//     image: "https://picsum.photos/300/200?random=1",
//     vendor: "Sharma Snacks",
//     category: "Snacks",
//     rating: 4.5,
//     inStock: true,
//     description: "Crispy and delicious samosas made fresh daily",
//   },
//   {
//     id: "2",
//     name: "Masala Chai",
//     price: 10,
//     image: "https://picsum.photos/300/200?random=2",
//     vendor: "Chai Corner",
//     category: "Beverages",
//     rating: 4.8,
//     inStock: true,
//     description: "Authentic Indian tea with perfect spice blend",
//   },
//   {
//     id: "3",
//     name: "Veg Thali",
//     price: 80,
//     image: "https://picsum.photos/300/200?random=3",
//     vendor: "Home Kitchen",
//     category: "Meals",
//     rating: 4.3,
//     inStock: false,
//     description: "Complete vegetarian meal with rice, dal, and vegetables",
//   },
//   {
//     id: "4",
//     name: "Pani Puri",
//     price: 25,
//     image: "https://picsum.photos/300/200?random=4",
//     vendor: "Street Delights",
//     category: "Street Food",
//     rating: 4.6,
//     inStock: true,
//     description: "Crispy puris with tangy flavored water",
//   },
//   {
//     id: "5",
//     name: "Fresh Fruit Juice",
//     price: 30,
//     image: "https://picsum.photos/300/200?random=5",
//     vendor: "Juice Junction",
//     category: "Beverages",
//     rating: 4.4,
//     inStock: true,
//     description: "Fresh seasonal fruit juices without preservatives",
//   },
//   {
//     id: "6",
//     name: "Chicken Biryani",
//     price: 120,
//     image: "https://picsum.photos/300/200?random=6",
//     vendor: "Biryani House",
//     category: "Meals",
//     rating: 4.7,
//     inStock: true,
//     description: "Aromatic basmati rice with tender chicken pieces",
//   },
// ];

// const categories = ["Snacks", "Beverages", "Meals", "Street Food", "Desserts"];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = !!currentUser?.user;

  const { data: productsData, isLoading } = useProducts();
  console.log("products are: ", productsData);

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategoryEnum | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (productsData) {
      setProducts(productsData);
    }
  }, [productsData]);

  // Filter products based on search and category
  useEffect(() => {
    let filtered = products;

    if (searchQuery) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase())
        // product.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        // product.category.toLowerCase().includes(searchQuery.toLowerCase())

        //TODO: make above search filters working
      );
    }

    if (selectedCategory !== null) {
      filtered = filtered.filter(
        (product) => product.category === selectedCategory
      );
    }

    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory, products]);

  const handleProductPress = (product: Product) => {
    // Navigate to product details
    router.push(`/product/${product.id}`);
  };

  const { mutateAsync: quickAddToCart, isPending: isAddingToCart } =
    useQuickAddToCart();

  const handleAddToCart = async (product: Product) => {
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
    setRefreshing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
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
            // categories={categories}
          />

          {/* Products Section */}
          <ThemedView className="px-4">
            <ThemedText type="title" className="mb-4">
              {selectedCategory === null ? "All Products" : selectedCategory}
            </ThemedText>

            {filteredProducts.length === 0 ? (
              <ThemedView className="py-12 items-center">
                <ThemedText className="text-center opacity-60">
                  No products found matching your criteria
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
                    <ProductCard
                      product={item}
                      onPress={handleProductPress}
                      onAddToCart={handleAddToCart}
                      index={index}
                    />
                  )}
                  scrollEnabled={false}
                />
              </View>
            )}
          </ThemedView>
        </ScrollView>
      </ThemedView>
      <CartFloatingButton />
      <ChatFloatingButton />
    </SafeAreaView>
  );
}
