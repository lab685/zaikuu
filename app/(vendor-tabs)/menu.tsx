import { ProductForm } from "@/components/ProductForm";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useCurrentUser } from "@/hooks";
import {
  useBulkDeleteProducts,
  useBulkUpdateAvailability,
  useBulkUpdateCategory,
  useBulkUpdatePromotion,
  useCreateProduct,
  useDeleteProduct,
  useProductsByStore,
  useToggleProductAvailability,
  useUpdateProduct,
} from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { ProductCategory } from "@/models/common";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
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

interface ProductFormData {
  name: string;
  description: string;
  category: ProductCategory;
  price: string;
  discount_percentage: string;
  is_promoted: boolean;
}

const PRODUCT_CATEGORIES = [
  { key: ProductCategory.FOOD, label: "Food" },
  { key: ProductCategory.BEVERAGES, label: "Beverages" },
  { key: ProductCategory.SNACKS, label: "Snacks" },
  { key: ProductCategory.DESSERTS, label: "Desserts" },
  { key: ProductCategory.GROCERIES, label: "Groceries" },
  { key: ProductCategory.MEDICINES, label: "Medicines" },
  { key: ProductCategory.STATIONERY, label: "Stationery" },
  { key: ProductCategory.CLOTHING, label: "Clothing" },
  { key: ProductCategory.ELECTRONICS, label: "Electronics" },
  { key: ProductCategory.BOOKS, label: "Books" },
  { key: ProductCategory.ACCESSORIES, label: "Accessories" },
  { key: ProductCategory.OTHER, label: "Other" },
];

export default function VendorMenu() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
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
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const toggleAvailabilityMutation = useToggleProductAvailability();

  // Bulk mutations
  const bulkUpdateAvailabilityMutation = useBulkUpdateAvailability();
  const bulkDeleteMutation = useBulkDeleteProducts();
  const bulkUpdatePromotionMutation = useBulkUpdatePromotion();
  const bulkUpdateCategoryMutation = useBulkUpdateCategory();

  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    category: ProductCategory.FOOD,
    price: "",
    discount_percentage: "0",
    is_promoted: false,
  });

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || product.category === filterCategory;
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
    {} as Record<string, any[]>
  );

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: ProductCategory.FOOD,
      price: "",
      discount_percentage: "0",
      is_promoted: false,
    });
    setEditingProduct(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.price.trim()) {
      showErrorToast("Error", "Please fill in all required fields");
      return;
    }

    if (!store) {
      showErrorToast("Error", "Store not found");
      return;
    }

    const price = parseFloat(formData.price);
    const discountPercentage = parseFloat(formData.discount_percentage) || 0;

    if (isNaN(price) || price <= 0) {
      showErrorToast("Error", "Please enter a valid price");
      return;
    }

    try {
      if (editingProduct) {
        await updateProductMutation.mutateAsync({
          productId: editingProduct.id,
          data: {
            name: formData.name.trim(),
            description: formData.description.trim() || undefined,
            category: formData.category,
            price,
            discount_percentage: discountPercentage,
            is_promoted: formData.is_promoted,
          },
        });
        showSuccessToast("Success", "Product updated successfully");
      } else {
        await createProductMutation.mutateAsync({
          storeId: store.id,
          userId: user?.user_id || "",
          data: {
            name: formData.name.trim(),
            description: formData.description.trim() || undefined,
            category: formData.category,
            price,
            discount_percentage: discountPercentage,
            is_promoted: formData.is_promoted,
          },
        });
        showSuccessToast("Success", "Product added successfully");
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      showErrorToast(
        "Error",
        editingProduct ? "Failed to update product" : "Failed to add product"
      );
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      category: product.category,
      price: product.price.toString(),
      discount_percentage: product.discount_percentage.toString(),
      is_promoted: product.is_promoted,
    });
    setShowAddModal(true);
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
              await deleteProductMutation.mutateAsync(productId);
              showSuccessToast("Success", "Product deleted successfully");
            } catch (error) {
              showErrorToast("Error", "Failed to delete product");
            }
          },
        },
      ]
    );
  };

  const handleToggleAvailability = async (productId: string) => {
    try {
      await toggleAvailabilityMutation.mutateAsync(productId);
      showSuccessToast("Success", "Product availability updated");
    } catch (error) {
      showErrorToast("Error", "Failed to update availability");
    }
  };

  const handleBulkToggleAvailability = async (available: boolean) => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    try {
      await bulkUpdateAvailabilityMutation.mutateAsync({
        productIds: selectedProducts,
        isAvailable: available,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products updated`
      );
      setSelectedProducts([]);
      setBulkMode(false);
    } catch (error) {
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
              await bulkDeleteMutation.mutateAsync(selectedProducts);
              showSuccessToast(
                "Success",
                `${selectedProducts.length} products deleted`
              );
              setSelectedProducts([]);
              setBulkMode(false);
            } catch (error) {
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
      await bulkUpdatePromotionMutation.mutateAsync({
        productIds: selectedProducts,
        isPromoted,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products ${isPromoted ? "promoted" : "unpromoted"}`
      );
      setSelectedProducts([]);
    } catch (error) {
      showErrorToast("Error", "Failed to update promotion status");
    }
  };

  const handleBulkUpdateCategory = async (category: ProductCategory) => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    try {
      await bulkUpdateCategoryMutation.mutateAsync({
        productIds: selectedProducts,
        category,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products moved to ${category}`
      );
      setSelectedProducts([]);
    } catch (error) {
      showErrorToast("Error", "Failed to update category");
    }
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const selectAllProducts = () => {
    setSelectedProducts(filteredProducts.map((p) => p.id));
  };

  const deselectAllProducts = () => {
    setSelectedProducts([]);
  };

  const renderProductItem = ({ item: product }: { item: any }) => (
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
                    selectedProducts.includes(product.id) ? "#007AFF" : "#666"
                  }
                />
              </Pressable>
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
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {product.category.replace("_", " ")}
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
                trackColor={{ false: "#767577", true: "#81b0ff" }}
                thumbColor={product.is_available ? "#007AFF" : "#f4f3f4"}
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
                  <Ionicons name="pencil" size={20} color="#007AFF" />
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

  const renderCategorySection = (category: string, categoryProducts: any[]) => (
    <View key={category} className="mb-6">
      <ThemedText className="text-xl font-bold mb-3 capitalize">
        {category.replace("_", " ")} ({categoryProducts.length})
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
                  bulkMode ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"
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
                onPress={() => setShowAddModal(true)}
                className="bg-blue-500 px-4 py-2 rounded-lg flex-row items-center"
              >
                <Ionicons name="add" size={20} color="white" />
                <Text className="text-white font-medium ml-1">Add Product</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search and Filter */}
          <View className="flex-row mb-4">
            <View className="flex-1 mr-2">
              <TextInput
                placeholder="Search products..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg text-gray-900 dark:text-white"
                placeholderTextColor="#666"
              />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-shrink-0"
            >
              <View className="flex-row">
                <TouchableOpacity
                  onPress={() => setFilterCategory("all")}
                  className={`px-3 py-2 rounded-lg mr-2 ${
                    filterCategory === "all"
                      ? "bg-blue-500"
                      : "bg-gray-100 dark:bg-gray-700"
                  }`}
                >
                  <ThemedText
                    className={`text-sm ${
                      filterCategory === "all"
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
                        ? "bg-blue-500"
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
          </View>

          {/* Bulk Actions */}
          {bulkMode && (
            <View className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={selectAllProducts}
                    className="mr-4"
                  >
                    <ThemedText className="text-blue-600 font-medium">
                      Select All
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={deselectAllProducts}>
                    <ThemedText className="text-blue-600 font-medium">
                      Deselect All
                    </ThemedText>
                  </TouchableOpacity>
                  <ThemedText className="ml-4 text-sm">
                    {selectedProducts.length} selected
                  </ThemedText>
                </View>
              </View>

              {selectedProducts.length > 0 && (
                <View>
                  <ThemedText className="text-sm font-medium mb-2">
                    Bulk Actions:
                  </ThemedText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row">
                      <TouchableOpacity
                        onPress={() => handleBulkToggleAvailability(true)}
                        className="bg-green-500 px-3 py-2 rounded mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Make Available
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkToggleAvailability(false)}
                        className="bg-orange-500 px-3 py-2 rounded mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Make Unavailable
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkUpdatePromotion(true)}
                        className="bg-purple-500 px-3 py-2 rounded mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Promote
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleBulkUpdatePromotion(false)}
                        className="bg-gray-500 px-3 py-2 rounded mr-2"
                      >
                        <Text className="text-white text-sm font-medium">
                          Unpromote
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleBulkDelete}
                        className="bg-red-500 px-3 py-2 rounded"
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
                {searchQuery || filterCategory !== "all"
                  ? "Try adjusting your search or filter"
                  : "Start by adding your first product"}
              </ThemedText>
            </View>
          ) : (
            Object.entries(productsByCategory).map(
              ([category, categoryProducts]) =>
                renderCategorySection(category, categoryProducts)
            )
          )}
        </ScrollView>

        {/* Add/Edit Product Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          presentationStyle="pageSheet"
        >
          <ProductForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowAddModal(false);
              resetForm();
            }}
            isLoading={
              createProductMutation.isPending || updateProductMutation.isPending
            }
            isEditing={!!editingProduct}
          />
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}
