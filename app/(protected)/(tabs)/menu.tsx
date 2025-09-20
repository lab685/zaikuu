import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { showErrorToast, showSuccessToast } from "@/lib/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
  useColorScheme,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProductCategoryEnum } from "@/models/productModel";
import { useStoreByUserId } from "@/hooks/useStrore";
import {
  useProductDelete,
  useProductsByStoreId,
  useProductToggleAvailability,
} from "@/hooks/useProduct";
import { router } from "expo-router";
import { Colors } from "@/constants/Colors";

const PRODUCT_CATEGORIES = [
  { key: ProductCategoryEnum.OTHER, label: "Food" },
  { key: ProductCategoryEnum.CLOTHING, label: "Beverages" },
  { key: ProductCategoryEnum.HOME, label: "Home" },
  { key: ProductCategoryEnum.OFFICE, label: "Desserts" },
  { key: ProductCategoryEnum.FURNITURE, label: "Groceries" },
  { key: ProductCategoryEnum.ELECTRONICS, label: "Medicines" },
  { key: ProductCategoryEnum.GAMES, label: "Games" },
  { key: ProductCategoryEnum.SPORTS, label: "Clothing" },
  { key: ProductCategoryEnum.ACCESSORIES, label: "Electronics" },
  { key: ProductCategoryEnum.GAMES, label: "Books" },
  { key: ProductCategoryEnum.ACCESSORIES, label: "Accessories" },
  { key: ProductCategoryEnum.OTHER, label: "Other" },
];

export default function VendorMenu() {
  const [searchQuery, setSearchQuery] = useState("");
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: store } = useStoreByUserId();

  const {
    data: products = [],
    isLoading,
    refetch,
  } = useProductsByStoreId(store?.id || "");

  const { mutateAsync: deleteProduct } = useProductDelete();
  const { mutateAsync: toggleAvailability } = useProductToggleAvailability();

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              await deleteProduct(productId);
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
      await toggleAvailability(productId);
      showSuccessToast("Success", "Product availability updated");
    } catch (error) {
      showErrorToast("Error", "Failed to update availability");
    }
  };

  const renderProductItem = ({ item: product }: { item: any }) => (
    <ThemedView 
      style={{
        backgroundColor: colors.card,
        marginHorizontal: 16,
        marginBottom: 12,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View className="flex-row mb-3">
        {/* Product Images */}
        {product.images && product.images.length > 0 && (
          <View className="mr-3">
            {product.images.length === 1 ? (
              <Image
                source={{ uri: product.images[0] }}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 8,
                  backgroundColor: colors.border,
                }}
                resizeMode="cover"
              />
            ) : (
              <View>
                <Image
                  source={{ uri: product.images[0] }}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 8,
                    backgroundColor: colors.border,
                  }}
                  resizeMode="cover"
                />
                <View 
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 8,
                  }}
                >
                  <ThemedText style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                    +{product.images.length - 1}
                  </ThemedText>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Product Info */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1 mr-2">
              <View className="flex-row items-center mb-1">
                <ThemedText 
                  className="text-lg font-bold flex-1"
                  style={{ color: colors.text }}
                  numberOfLines={1}
                >
                  {product.name}
                </ThemedText>
                {product.is_promoted && (
                  <View 
                    style={{
                      backgroundColor: colors.primary + '20',
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 8,
                      marginLeft: 4,
                    }}
                  >
                    <ThemedText 
                      className="text-xs font-semibold"
                      style={{ color: colors.primary }}
                    >
                      PROMOTED
                    </ThemedText>
                  </View>
                )}
              </View>
              
              <ThemedText 
                className="text-sm mb-1 capitalize"
                style={{ color: colors.tabIconDefault }}
              >
                {
                  PRODUCT_CATEGORIES.find(
                    (category) => category.key === product.category
                  )?.label
                }
              </ThemedText>
            </View>

            <View className="items-end">
              <ThemedText 
                className="text-lg font-bold"
                style={{ color: '#22c55e' }}
              >
                ₹{product.discounted_price || product.price}
              </ThemedText>
              {product.discount_percentage > 0 && (
                <View className="flex-row items-center">
                  <ThemedText 
                    className="text-sm line-through mr-2"
                    style={{ color: colors.tabIconDefault }}
                  >
                    ₹{product.price}
                  </ThemedText>
                  <View 
                    style={{
                      backgroundColor: '#ef444420',
                      paddingHorizontal: 4,
                      paddingVertical: 2,
                      borderRadius: 6,
                    }}
                  >
                    <ThemedText 
                      className="text-xs font-semibold"
                      style={{ color: '#ef4444' }}
                    >
                      {product.discount_percentage}% OFF
                    </ThemedText>
                  </View>
                </View>
              )}
            </View>
          </View>

          {product.description && (
            <ThemedText 
              className="text-sm mb-3"
              style={{ color: colors.tabIconDefault }}
              numberOfLines={2}
            >
              {product.description}
            </ThemedText>
          )}

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Switch
                value={product.is_available}
                onValueChange={() => handleToggleAvailability(product.id)}
                trackColor={{ false: colors.tabIconDefault, true: colors.primary + '80' }}
                thumbColor={product.is_available ? colors.primary : '#f4f3f4'}
              />
              <ThemedText 
                className="ml-2 text-sm font-medium"
                style={{ color: product.is_available ? colors.text : colors.tabIconDefault }}
              >
                {product.is_available ? "Available" : "Unavailable"}
              </ThemedText>
            </View>

            <View className="flex-row" style={{ gap: 8 }}>
              <TouchableOpacity
                onPress={() =>
                  router.push("/(protected)/(vendor)/product-info", {
                    productId: product.id,
                  })
                }
                style={{
                  backgroundColor: colors.primary,
                  padding: 8,
                  borderRadius: 8,
                }}
              >
                <Ionicons name="pencil" size={16} color="#ffffff" />
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => handleDelete(product.id)}
                style={{
                  backgroundColor: '#ef4444',
                  padding: 8,
                  borderRadius: 8,
                }}
              >
                <Ionicons name="trash" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ThemedView>
  );

  if (isLoading) {
    return (
      <ThemedView 
        className="flex-1 justify-center items-center"
        style={{ backgroundColor: colors.background }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText 
          className="mt-4"
          style={{ color: colors.tabIconDefault }}
        >
          Loading products...
        </ThemedText>
      </ThemedView>
    );
  }

  if (!store) {
    return (
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ThemedView 
          className="flex-1 justify-center items-center px-4"
          style={{ backgroundColor: colors.background }}
        >
          <View 
            style={{
              backgroundColor: colors.card,
              padding: 32,
              borderRadius: 16,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Ionicons name="storefront-outline" size={64} color={colors.tabIconDefault} />
            <ThemedText 
              className="text-xl font-bold mt-4 mb-2"
              style={{ color: colors.text }}
            >
              No Store Found
            </ThemedText>
            <ThemedText 
              className="text-center"
              style={{ color: colors.tabIconDefault }}
            >
              You need to set up your store profile before managing products.
            </ThemedText>
          </View>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView 
        className="flex-1"
        style={{ backgroundColor: colors.background }}
      >
        {/* Header */}
        <ThemedView className="py-4 px-4">
          <ThemedText
            className="text-2xl font-bold text-center mb-2"
            style={{ color: colors.text }}
          >
            Menu Management
          </ThemedText>
          <ThemedText 
            className="text-center mb-4"
            style={{ color: colors.tabIconDefault }}
          >
            {products.length} total products • {products.filter((p) => p.is_available).length} available
          </ThemedText>
        </ThemedView>

        {/* Search and Add Button */}
        <ThemedView className="px-4 mb-4">
          <View className="flex-row items-center mb-4" style={{ gap: 12 }}>
            <View className="flex-1">
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                  fontSize: 16,
                }}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search products..."
                placeholderTextColor={colors.tabIconDefault}
              />
            </View>
            
            <TouchableOpacity
              onPress={() =>
                router.push("/(protected)/(vendor)/product-info")
              }
              style={{
                backgroundColor: colors.primary,
                padding: 16,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <Ionicons name="add" size={20} color="white" />
              <ThemedText className="text-white font-semibold ml-1">
                Add
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>

        {/* Products List */}
        {filteredProducts.length === 0 ? (
          <ThemedView className="flex-1 justify-center items-center px-4">
            <View 
              style={{
                backgroundColor: colors.card,
                padding: 32,
                borderRadius: 16,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Ionicons name="restaurant-outline" size={64} color={colors.tabIconDefault} />
              <ThemedText 
                className="text-xl font-bold mt-4 mb-2"
                style={{ color: colors.text }}
              >
                {searchQuery ? "No products found" : "No products yet"}
              </ThemedText>
              <ThemedText 
                className="text-center"
                style={{ color: colors.tabIconDefault }}
              >
                {searchQuery 
                  ? "Try adjusting your search terms" 
                  : "Start by adding your first product to the menu"
                }
              </ThemedText>
              {!searchQuery && (
                <TouchableOpacity
                  onPress={() =>
                    router.push("/(protected)/(vendor)/product-info")
                  }
                  style={{
                    backgroundColor: colors.primary,
                    paddingHorizontal: 24,
                    paddingVertical: 12,
                    borderRadius: 12,
                    marginTop: 16,
                  }}
                >
                  <ThemedText className="text-white font-semibold">
                    Add Your First Product
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </ThemedView>
        ) : (
          <FlatList
            data={filteredProducts}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </ThemedView>
    </SafeAreaView>
  );
}