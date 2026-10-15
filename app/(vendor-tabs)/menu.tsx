import { ProductForm } from "@/components/ProductForm";
import { SearchBar } from "@/components/SearchBar";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { ProductRowSkeleton } from "@/components/ui/Skeleton/ListSkeletons";
import { useCurrentUser } from "@/hooks";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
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
import { ProductCategoryEnum, ProductCategoryLabels } from "@/models/enums";
import { ProductFormData } from "@/models/vendorModels";
import { compressAndUploadImage } from "@/utils/imageHandler";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

const PRODUCT_CATEGORIES = [
  { key: ProductCategoryEnum.FOOD, label: "Food" },
  { key: ProductCategoryEnum.BEVERAGES, label: "Beverages" },
  { key: ProductCategoryEnum.SNACKS, label: "Snacks" },
  { key: ProductCategoryEnum.DESSERTS, label: "Desserts" },
  { key: ProductCategoryEnum.GROCERIES, label: "Groceries" },
  { key: ProductCategoryEnum.MEDICINES, label: "Medicines" },
  { key: ProductCategoryEnum.STATIONERY, label: "Stationery" },
  { key: ProductCategoryEnum.CLOTHING, label: "Clothing" },
  { key: ProductCategoryEnum.ELECTRONICS, label: "Electronics" },
  { key: ProductCategoryEnum.BOOKS, label: "Books" },
  { key: ProductCategoryEnum.ACCESSORIES, label: "Accessories" },
  { key: ProductCategoryEnum.OTHER, label: "Other" },
];

export default function VendorMenu() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [filterCategory, setFilterCategory] =
    useState<ProductCategoryEnum | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  // Get vendor's store
  const { data: store, isLoading: isLoadingStore } = useStoreByUser(user?.user_id || "");

  // Get products for the store
  const {
    data: products = [],
    isRefetching,
    refetch,
    isLoading: isLoadingProducts
  } = useProductsByStore(store?.id || "");

  // Mutations
  const { mutateAsync: createProductMutation, isPending: isCreatingProduct } =
    useCreateProduct();
  const { mutateAsync: updateProductMutation, isPending: isUpdatingProduct } =
    useUpdateProduct();
  const { mutateAsync: deleteProductMutation } = useDeleteProduct();
  const { mutateAsync: toggleAvailabilityMutation } =
    useToggleProductAvailability();

  // Bulk mutations
  const { mutateAsync: bulkUpdateAvailabilityMutation } =
    useBulkUpdateAvailability();
  const { mutateAsync: bulkDeleteMutation } = useBulkDeleteProducts();
  const { mutateAsync: bulkUpdatePromotionMutation } = useBulkUpdatePromotion();
  const { mutateAsync: bulkUpdateCategoryMutation } = useBulkUpdateCategory();

  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    category: ProductCategoryEnum.FOOD,
    price: "",
    discount_percentage: "0",
    is_promoted: false,
    product_images: [],
    ingredients: "",
    allergens: "",
    preparation_time: "",
    nutritional_info: { calories: "", protein: "", carbs: "", fat: "" },
    customizations: [],
  });

  // Debounce the search input so filtering doesn't run on every keystroke
  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(debouncedSearch.toLowerCase());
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
    {} as Record<string, any[]>
  );

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: ProductCategoryEnum.FOOD,
      price: "",
      discount_percentage: "0",
      is_promoted: false,
      product_images: [],
      ingredients: "",
      allergens: "",
      preparation_time: "",
      nutritional_info: { calories: "", protein: "", carbs: "", fat: "" },
      customizations: [],
    });
    setEditingProduct(null);
  };

  // Map form strings into the DB shapes (empty values become undefined so
  // existing data isn't wiped on edit)
  const buildDetailFields = () => {
    const ingredients = formData.ingredients
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const allergens = formData.allergens
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const customizations = formData.customizations
      .filter((c) => c.name.trim())
      .map((c) => ({
        name: c.name.trim(),
        ...(c.price && !isNaN(parseFloat(c.price))
          ? { price: parseFloat(c.price) }
          : {}),
      }));

    const nutrition = {
      ...(formData.nutritional_info.calories
        ? { calories: parseInt(formData.nutritional_info.calories, 10) }
        : {}),
      protein: formData.nutritional_info.protein || undefined,
      carbs: formData.nutritional_info.carbs || undefined,
      fat: formData.nutritional_info.fat || undefined,
    };
    const hasNutrition = Object.values(nutrition).some((v) => v !== undefined);

    return {
      ...(ingredients.length > 0 ? { ingredients } : { ingredients: [] }),
      ...(allergens.length > 0 ? { allergens } : { allergens: [] }),
      ...(customizations.length > 0
        ? { customizations }
        : { customizations: [] }),
      ...(hasNutrition ? { nutritional_info: nutrition } : {}),
      ...(formData.preparation_time.trim()
        ? { preparation_time: formData.preparation_time.trim() }
        : {}),
    };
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

    if (/\.\d{3,}$/.test(formData.discount_percentage.trim())) {
      showErrorToast("Error", "Discount supports up to 2 decimal places");
      return;
    }

    if (discountPercentage < 0 || discountPercentage > 100) {
      showErrorToast("Error", "Discount must be between 0 and 100");
      return;
    }

    try {
      if (editingProduct) {
        // Editing existing product
        let uploadedImages: string[] = [];

        if (formData.product_images.length > 0) {
          const uploadPromises = formData.product_images.map(async (uri) => {
            // Only upload if it's a local URI (starts with file://)
            if (uri.startsWith("file://")) {
              return await compressAndUploadImage(
                user,
                "product-images",
                uri,
                editingProduct.id
              );
            }
            return uri; // Return existing URL if it's already uploaded
          });
          uploadedImages = await Promise.all(uploadPromises);
        }

        await updateProductMutation({
          productId: editingProduct.id,
          data: {
            name: formData.name.trim(),
            description: formData.description.trim() || undefined,
            category: formData.category,
            price,
            discount_percentage: discountPercentage,
            is_promoted: formData.is_promoted,
            product_images: uploadedImages,
            ...buildDetailFields(),
          },
        });
        showSuccessToast("Success", "Product updated successfully");
      } else {
        // Creating new product
        const productData = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          category: formData.category,
          price,
          discount_percentage: discountPercentage,
          is_promoted: formData.is_promoted,
        };

        // Create product first
        const newProduct = await createProductMutation({
          storeId: store.id,
          data: {
            ...productData,
            ...buildDetailFields(),
          },
        });

        // If there are images, upload them and update the product
        if (formData.product_images.length > 0) {
          const uploadPromises = formData.product_images.map(async (uri) => {
            return await compressAndUploadImage(
              user,
              "product-images",
              uri,
              newProduct.id
            );
          });

          const uploadedImages = await Promise.all(uploadPromises);

          // Update the product with images
          await updateProductMutation({
            productId: newProduct.id,
            data: {
              product_images: uploadedImages,
            },
          });
        }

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
      product_images: product.product_images || [],
      ingredients: (product.ingredients || []).join(", "),
      allergens: (product.allergens || []).join(", "),
      preparation_time: product.preparation_time || "",
      nutritional_info: {
        calories:
          product.nutritional_info?.calories !== undefined &&
          product.nutritional_info?.calories !== null
            ? String(product.nutritional_info.calories)
            : "",
        protein: product.nutritional_info?.protein || "",
        carbs: product.nutritional_info?.carbs || "",
        fat: product.nutritional_info?.fat || "",
      },
      customizations: (product.customizations || []).map((c: any) => ({
        name: c.name || "",
        price: c.price !== undefined && c.price !== null ? String(c.price) : "",
      })),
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
              await deleteProductMutation(productId);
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
      await toggleAvailabilityMutation(productId);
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
              await bulkDeleteMutation(selectedProducts);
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
      await bulkUpdatePromotionMutation({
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

  const handleBulkUpdateCategory = async (category: ProductCategoryEnum) => {
    if (selectedProducts.length === 0) {
      showErrorToast("Error", "No products selected");
      return;
    }

    try {
      await bulkUpdateCategoryMutation({
        productIds: selectedProducts,
        category,
      });
      showSuccessToast(
        "Success",
        `${selectedProducts.length} products moved to ${ProductCategoryLabels[category]}`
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

  const handleImageSelected = (uri: string, type: string, name: string) => {
    if (formData.product_images.length >= 3) {
      showErrorToast("Image Limit", "You can add up to 3 images per product.");
      return;
    }

    const updatedImages = [...formData.product_images, uri];
    setFormData((prev) => ({ ...prev, product_images: updatedImages }));
  };

  const handleDeleteImage = (imageUrl: string) => {
    const updatedImages = formData.product_images.filter(
      (img) => img !== imageUrl
    );
    setFormData((prev) => ({ ...prev, product_images: updatedImages }));
  };

  const renderProductItem = ({ item: product }: { item: any }) => (
    <Pressable
      onPress={() => router.push(`/vendor/product-detail/${product.id}`)}
      className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-3 border border-gray-200 dark:border-gray-700"
    >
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
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {ProductCategoryLabels[
                    product.category as ProductCategoryEnum
                  ] ?? "Other"}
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
    </Pressable>
  );

  const renderCategorySection = (category: string, categoryProducts: any[]) => (
    <View key={category} className="mb-6">
      <ThemedText className="text-xl font-bold mb-3">
        {ProductCategoryLabels[Number(category) as ProductCategoryEnum] ??
          category}{" "}
        ({categoryProducts.length})
      </ThemedText>
      <FlatList
        data={categoryProducts}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
      />
    </View>
  );

  if (store === undefined || isLoadingStore || isLoadingProducts) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView className="flex-1">
          <View className="p-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1 mr-2 gap-2">
                <Shimmer width="40%" height={24} />
                <Shimmer width="60%" height={12} />
              </View>
              <View className="flex-row gap-2">
                <Shimmer width={64} height={32} borderRadius={8} />
                <Shimmer width={32} height={32} borderRadius={8} />
              </View>
            </View>
            <View className="flex-row items-center mb-4">
              <View className="flex-1 mr-2">
                <Shimmer width="100%" height={40} borderRadius={8} />
              </View>
              <Shimmer width={36} height={36} borderRadius={8} />
            </View>
          </View>
          <ScrollView className="flex-1 p-4">
            {[0, 1].map((section) => (
              <View key={section} className="mb-6">
                <Shimmer width={120} height={20} style={{ marginBottom: 12 }} />
                <View className="gap-3">
                  {[0, 1, 2].map((i) => (
                    <ProductRowSkeleton key={i} />
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (store === null) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons
          name="storefront-outline"
          size={64}
          className="text-gray-400 dark:text-gray-500 mb-4"
        />
        <ThemedText className="text-xl font-semibold mb-2 text-center">
          No Store Found
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-6">
          You need to set up your store profile before managing products.
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/vendor/store-info")}
          className="bg-orange-500 px-6 py-3 rounded-lg"
          activeOpacity={0.8}
        >
          <ThemedText className="text-white font-semibold text-center">
            Setup Store Now
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior="padding">
          {/* Header */}
          <View className="p-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1 mr-2">
                <ThemedText className="text-2xl font-bold" numberOfLines={1}>
                  Menu Management
                </ThemedText>
                <ThemedText
                  className="text-sm text-gray-600 dark:text-gray-400"
                  numberOfLines={1}
                >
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
                      bulkMode
                        ? "text-white"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    Bulk
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowAddModal(true)}
                  accessibilityLabel="Add Product"
                  className="bg-orange-500 px-3 py-2 rounded-lg"
                >
                  <Ionicons name="add" size={20} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Search and Filter */}
            {/* <View className="flex-col mb-4"> */}
            {/* <View className="flex-1 mr-2">
              <TextInput
                placeholder="Search products..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg text-gray-900 dark:text-white"
                placeholderTextColor="#666"
              />
            </View> */}

            <View className="flex-row items-center mb-4">
              <View className="flex-1">
                <SearchBar
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search products..."
                  debounceMs={300}
                  className="py-2 rounded-lg"
                />
              </View>
              <TouchableOpacity
                className="ml-2 p-2 bg-gray-200 dark:bg-gray-700 rounded-lg"
                onPress={() => setShowFilters(!showFilters)}
              >
                <Ionicons name="filter-outline" size={20} color={"orange"} />
              </TouchableOpacity>
            </View>
            {showFilters && (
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
            )}
            {/* </View> */}

            {/* Bulk Actions */}
            {bulkMode && (
              <View className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <TouchableOpacity
                      onPress={selectAllProducts}
                      className="mr-4"
                    >
                      <ThemedText className="text-orange-600 font-medium">
                        Select All
                      </ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={deselectAllProducts}>
                      <ThemedText className="text-orange-600 font-medium">
                        Deselect All
                      </ThemedText>
                    </TouchableOpacity>
                  </View>
                  <ThemedText className="text-sm">
                    {selectedProducts.length} selected
                  </ThemedText>
                </View>

                {selectedProducts.length > 0 && (
                  <View className="mt-3">
                    <ThemedText className="text-sm font-medium mb-2">
                      Bulk Actions:
                    </ThemedText>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerClassName="pr-2"
                    >
                      <View className="flex-row">
                        <TouchableOpacity
                          onPress={() => handleBulkToggleAvailability(true)}
                          className="bg-green-500 px-3 py-2 rounded-lg mr-2"
                        >
                          <Text className="text-white text-sm font-medium">
                            Make Available
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleBulkToggleAvailability(false)}
                          className="bg-orange-500 px-3 py-2 rounded-lg mr-2"
                        >
                          <Text className="text-white text-sm font-medium">
                            Make Unavailable
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleBulkUpdatePromotion(true)}
                          className="bg-purple-500 px-3 py-2 rounded-lg mr-2"
                        >
                          <Text className="text-white text-sm font-medium">
                            Promote
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleBulkUpdatePromotion(false)}
                          className="bg-gray-500 px-3 py-2 rounded-lg mr-2"
                        >
                          <Text className="text-white text-sm font-medium">
                            Unpromote
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={handleBulkDelete}
                          className="bg-red-500 px-3 py-2 rounded-lg mr-2"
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
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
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
                  renderCategorySection(category, categoryProducts)
              )
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Add/Edit Product Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          presentationStyle="pageSheet"
          statusBarTranslucent
        >
          <ProductForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowAddModal(false);
              resetForm();
            }}
            isLoading={isCreatingProduct || isUpdatingProduct}
            isEditing={!!editingProduct}
            onImageSelected={handleImageSelected}
            onDeleteImage={handleDeleteImage}
          />
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}
