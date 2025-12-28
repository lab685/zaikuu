import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { getProductCategoryText } from "@/helpers/product";
import { PRODUCT_CATEGORIES } from "@/helpers/productCategories";
import { useCurrentUser } from "@/hooks";
import {
  useBulkDeleteProducts,
  useBulkUpdateAvailability,
  useBulkUpdatePromotion,
  useDeleteProduct,
  useProductsByStore,
  useToggleProductAvailability,
} from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { Product, ProductCategoryEnum } from "@/models";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorMenu() {
  const router = useRouter();
  const { data } = useCurrentUser();
  const user = data?.user;
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [filterCategory, setFilterCategory] =
    useState<ProductCategoryEnum | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Get vendor's store
  const { data: store } = useStoreByUser(user?.user_id || "");

  // Get products for the store
  const {
    data: products = [],
    isLoading,
    refetch,
  } = useProductsByStore(store?.id || "");

  // Mutations
  const { mutateAsync: deleteProductMutation } = useDeleteProduct();
  const { mutateAsync: toggleAvailabilityMutation } =
    useToggleProductAvailability();

  // Bulk mutations
  const { mutateAsync: bulkUpdateAvailabilityMutation } =
    useBulkUpdateAvailability();
  const { mutateAsync: bulkDeleteMutation } = useBulkDeleteProducts();
  const { mutateAsync: bulkUpdatePromotionMutation } = useBulkUpdatePromotion();

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === null || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Group products by category
  const productsByCategory = filteredProducts.reduce(
    (acc, product) => {
      const category = product.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(product);
      return acc;
    },
    {} as Record<ProductCategoryEnum, Product[]>
  );

  const selectAllProducts = () => {
    setSelectedProducts(filteredProducts.map((p) => p.id));
  };

  const deselectAllProducts = () => {
    setSelectedProducts([]);
  };

  const handleEdit = (product: Product) => {
    router.push({
      pathname: "/vendor/add-product",
      params: { productData: JSON.stringify(product) },
    });
  };

  const handleDelete = (productId: string) => {
    Alert.alert(
      "Delete Product",
      "Are you sure you want to delete this product?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProductMutation(productId);
              showSuccessToast("Success", "Product deleted successfully");
            } catch {
              showErrorToast("Error", "Failed to delete product");
            }
          },
        },
      ]
    );
  };

  const handleToggleAvailability = async (productId: string) => {
    try {
      await toggleAvailabilityMutation(productId);
      showSuccessToast("Success", "Product availability updated");
    } catch {
      showErrorToast("Error", "Failed to update availability");
    }
  };

  const handleBulkToggleAvailability = async (available: boolean) => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    try {
      await bulkUpdateAvailabilityMutation({
        productIds: selectedProducts,
        isAvailable: available,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products updated`
      );
      setSelectedProducts([]);
      setBulkMode(false);
    } catch {
      showErrorToast("Error", "Failed to update products");
    }
  };

  const handleBulkDelete = () => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    Alert.alert(
      "Delete Products",
      `Are you sure you want to delete ${selectedProducts.length} products?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await bulkDeleteMutation(selectedProducts);
              showSuccessToast(
                "Success",
                `${selectedProducts.length} products deleted`
              );
              setSelectedProducts([]);
              setBulkMode(false);
            } catch {
              showErrorToast("Error", "Failed to delete products");
            }
          },
        },
      ]
    );
  };

  const handleBulkUpdatePromotion = async (isPromoted: boolean) => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    try {
      await bulkUpdatePromotionMutation({
        productIds: selectedProducts,
        isPromoted,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products ${isPromoted ? "promoted" : "unpromoted"}`
      );
      setSelectedProducts([]);
    } catch {
      showErrorToast("Error", "Failed to update promotion status");
    }
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const renderProductItem = ({ item: product }: { item: Product }) => (
    <ThemedView className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-3 border border-gray-200 dark:border-gray-700">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <View className="flex-row items-center mb-2">
            {bulkMode && (
              <Pressable
                onPress={() => toggleProductSelection(product.id)}
                className="mr-3"
              >
                <Ionicons
                  name={
                    selectedProducts.includes(product.id)
                      ? "checkbox"
                      : "checkbox-outline"
                  }
                  size={24}
                  color={
                    selectedProducts.includes(product.id) ? "#E65100" : "#666"
                  }
                />
              </Pressable>
            )}
            {product.product_images && product.product_images.length > 0 && (
              <View className="w-16 h-16 rounded-lg overflow-hidden mr-3">
                <Image
                  source={{ uri: product.product_images[0] }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              </View>
            )}
            <View className="flex-1">
              <View className="flex-row items-center">
                <ThemedText className="text-lg font-semibold flex-1">
                  {product.name}
                </ThemedText>
                {product.is_promoted && (
                  <View className="bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full ml-2">
                    <ThemedText className="text-xs font-medium text-purple-600 dark:text-purple-400">
                      PROMOTED
                    </ThemedText>
                  </View>
                )}
              </View>
              <View className="flex-row items-center mt-1">
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                  {getProductCategoryText(product.category)}
                </ThemedText>
                {product.discount_percentage > 0 && (
                  <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full ml-2">
                    <ThemedText className="text-xs font-medium text-red-600 dark:text-red-400">
                      {product.discount_percentage}% OFF
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
            <View className="items-end">
              <ThemedText className="text-lg font-bold text-green-600">
                ₹{product.discounted_price || product.price}
              </ThemedText>
              {product.discount_percentage > 0 && (
                <ThemedText className="text-sm text-gray-500 line-through">
                  ₹{product.price}
                </ThemedText>
              )}
            </View>
          </View>

          {product.description && (
            <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {product.description}
            </ThemedText>
          )}

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Switch
                value={product.is_available}
                onValueChange={() => handleToggleAvailability(product.id)}
                trackColor={{ false: "#767577", true: "#FFB74D" }}
                thumbColor={product.is_available ? "#E65100" : "#f4f3f4"}
              />
              <ThemedText className="ml-2 text-sm">
                {product.is_available ? "Available" : "Unavailable"}
              </ThemedText>
            </View>

            {!bulkMode && (
              <View className="flex-row">
                <TouchableOpacity
                  onPress={() => handleEdit(product)}
                  className="p-2 mr-2"
                >
                  <Ionicons name="pencil" size={20} color="#E65100" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(product.id)}
                  className="p-2"
                >
                  <Ionicons name="trash" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </ThemedView>
  );

  const renderCategorySection = (
    category: ProductCategoryEnum,
    categoryProducts: Product[]
  ) => (
    <View key={category} className="mb-6">
      <ThemedText className="text-xl font-bold mb-3">
        {getProductCategoryText(category)} ({categoryProducts.length})
      </ThemedText>
      <FlatList
        data={categoryProducts}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
      />
    </View>
  );

  if (!store) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons name="storefront-outline" size={64} color="#666" />
        <ThemedText className="text-xl font-semibold mt-4 mb-2">
          No Store Found
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 text-center">
          You need to set up your store profile before managing products.
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="p-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center justify-between mb-4">
            <View>
              <ThemedText className="text-2xl font-bold">
                Menu Management
              </ThemedText>
              <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                {products.length} total products •{" "}
                {products.filter((p) => p.is_available).length} available
              </ThemedText>
            </View>
            <View className="flex-row">
              <TouchableOpacity
                onPress={() => setBulkMode(!bulkMode)}
                className={`px-3 py-2 rounded-lg mr-2 ${
                  bulkMode ? "bg-orange-500" : "bg-gray-200 dark:bg-gray-700"
                }`}
              >
                <ThemedText
                  className={`text-sm font-medium ${
                    bulkMode ? "text-white" : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  Bulk
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push("/vendor/add-product")}
                className="bg-orange-500 px-4 py-2 rounded-lg flex-row items-center"
              >
                <Ionicons name="add" size={20} color="white" />
                <Text className="text-white font-medium ml-1">Add Product</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="flex-row items-center mb-4">
            <View className="flex-1 flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2">
              <Ionicons name="search-outline" size={20} color={"white"} />
              <TextInput
                className="flex-1 ml-2 text-base"
                // style={{ color: textColor }}
                placeholder="Search orders, customers, products..."
                // placeholderTextColor={textColor + "80"}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-shrink-0"
          >
            <View className="flex-row">
              <TouchableOpacity
                onPress={() => setFilterCategory(null)}
                className={`px-3 py-2 rounded-lg mr-2 ${
                  filterCategory === null
                    ? "bg-orange-500"
                    : "bg-gray-100 dark:bg-gray-700"
                }`}
              >
                <ThemedText
                  className={`text-sm ${
                    filterCategory === null
                      ? "text-white"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  All
                </ThemedText>
              </TouchableOpacity>
              {PRODUCT_CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category.key}
                  onPress={() => setFilterCategory(category.key)}
                  className={`px-3 py-2 rounded-lg mr-2 ${
                    filterCategory === category.key
                      ? "bg-orange-500"
                      : "bg-gray-100 dark:bg-gray-700"
                  }`}
                >
                  <ThemedText
                    className={`text-sm ${
                      filterCategory === category.key
                        ? "text-white"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {category.label}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          {/* </View> */}

          {/* Bulk Actions */}
          {bulkMode && (
            <View className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mt-3">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={selectAllProducts}
                    className="mr-4"
                  >
                    <ThemedText className="text-orange-600 font-medium">
                      Select All
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={deselectAllProducts}
                    className="mr-4"
                  >
                    <ThemedText className="text-gray-600 dark:text-gray-400 font-medium">
                      Deselect All
                    </ThemedText>
                  </TouchableOpacity>
                  <ThemedText className="text-sm">
                    {selectedProducts.length} selected
                  </ThemedText>
                </View>
              </View>

              {selectedProducts.length > 0 && (
                <View className="border-t border-gray-200 dark:border-gray-700 pt-3">
                  <ThemedText className="text-xs font-medium mb-2 text-gray-500 dark:text-gray-400">
                    BULK ACTIONS
                  </ThemedText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row">
                      <TouchableOpacity
                        onPress={() => handleBulkToggleAvailability(true)}
                        className="bg-green-500 px-4 py-2 rounded-lg mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Make Available
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkToggleAvailability(false)}
                        className="bg-orange-500 px-4 py-2 rounded-lg mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Make Unavailable
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkUpdatePromotion(true)}
                        className="bg-gray-700 dark:bg-gray-600 px-4 py-2 rounded-lg mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Promote
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkUpdatePromotion(false)}
                        className="bg-gray-500 px-4 py-2 rounded-lg mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Unpromote
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleBulkDelete}
                        className="bg-red-500 px-4 py-2 rounded-lg"
                      >
                        <Text className="text-white text-sm font-medium">
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </ScrollView>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Products List */}
        <ScrollView
          className="flex-1 p-4"
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
        >
          {filteredProducts.length === 0 ? (
            <View className="flex-1 justify-center items-center py-20">
              <Ionicons name="restaurant-outline" size={64} color="#666" />
              <ThemedText className="text-xl font-semibold mt-4 mb-2">
                No Products Found
              </ThemedText>
              <ThemedText className="text-gray-600 dark:text-gray-400 text-center">
                {searchQuery || filterCategory !== null
                  ? "Try adjusting your search or filter"
                  : "Start by adding your first product"}
              </ThemedText>
            </View>
          ) : (
            Object.entries(productsByCategory).map(
              ([category, categoryProducts]) =>
                renderCategorySection(
                  category as unknown as ProductCategoryEnum,
                  categoryProducts
                )
            )
          )}
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}
