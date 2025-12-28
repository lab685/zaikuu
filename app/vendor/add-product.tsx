import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PRODUCT_CATEGORIES } from "@/helpers/productCategories";
import { useCurrentUser } from "@/hooks";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import {
  ProductFormData as BaseProductFormData,
  Product,
  ProductCategoryEnum,
} from "@/models";
import { compressAndUploadImage } from "@/utils/imageHandler";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface ProductFormData extends BaseProductFormData {
  product_images: string[];
}

export default function AddProductScreen() {
  const router = useRouter();
  const { productData } = useLocalSearchParams();

  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: store } = useStoreByUser(user?.user_id || "");

  const { mutateAsync: createProductMutation, isPending: isCreatingProduct } =
    useCreateProduct();
  const { mutateAsync: updateProductMutation, isPending: isUpdatingProduct } =
    useUpdateProduct();

  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    category: ProductCategoryEnum.FOOD,
    price: "",
    discount_percentage: "0",
    is_available: true,
    is_promoted: false,
    product_images: [],
  });

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (productData) {
      const product = JSON.parse(productData as string);
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || "",
        category: product.category,
        price: product.price.toString(),
        discount_percentage: product.discount_percentage.toString(),
        is_available: product.is_available,
        is_promoted: product.is_promoted,
        product_images: product.product_images || [],
      });
    }
  }, [productData]);

  const handleImagePick = async () => {
    if (formData.product_images.length >= 3) {
      showErrorToast("Image Limit", "You can add up to 3 images per product.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setFormData((prev) => ({
        ...prev,
        product_images: [...prev.product_images, uri],
      }));
    }
  };

  const handleDeleteImage = (imageUrl: string) => {
    Alert.alert("Delete Image", "Are you sure you want to remove this image?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setFormData((prev) => ({
            ...prev,
            product_images: prev.product_images.filter(
              (img) => img !== imageUrl
            ),
          }));
        },
      },
    ]);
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
        let uploadedImages: string[] = [];

        if (formData.product_images.length > 0) {
          const uploadPromises = formData.product_images.map(async (uri) => {
            if (uri.startsWith("http")) {
              return uri;
            }
            return await compressAndUploadImage(
              user,
              "product-images",
              uri,
              editingProduct.id
            );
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
            is_available: formData.is_available,
            product_images: uploadedImages,
          },
        });
        showSuccessToast("Success", "Product updated successfully");
      } else {
        // Create product first WITHOUT images
        const productData = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          category: formData.category,
          price,
          discount_percentage: discountPercentage,
          is_promoted: formData.is_promoted,
          is_available: formData.is_available,
        };

        const newProduct = await createProductMutation({
          storeId: store.id,
          data: productData,
        });

        // Now upload images with the new product ID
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

          // Update product with images
          await updateProductMutation({
            productId: newProduct.id,
            data: {
              product_images: uploadedImages,
            },
          });
        }

        showSuccessToast("Success", "Product added successfully");
      }

      router.back();
    } catch {
      showErrorToast(
        "Error",
        editingProduct ? "Failed to update product" : "Failed to add product"
      );
    }
  };

  const isLoading = isCreatingProduct || isUpdatingProduct;

  return (
    <ThemedView className="flex-1">
      <Stack.Screen
        options={{
          title: editingProduct ? "Edit Product" : "Add Product",
          headerShown: true,
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View className="p-4">
            {/* Product Images */}
            <View className="mb-6">
              <ThemedText className="text-base font-semibold mb-3">
                Product Images
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-3">
                  {formData.product_images.map((image, index) => (
                    <View key={index} className="relative">
                      <Image
                        source={{ uri: image }}
                        style={{ width: 100, height: 100, borderRadius: 12 }}
                      />
                      <TouchableOpacity
                        onPress={() => handleDeleteImage(image)}
                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                      >
                        <Ionicons name="close" size={16} color="white" />
                      </TouchableOpacity>
                    </View>
                  ))}
                  {formData.product_images.length < 3 && (
                    <TouchableOpacity
                      onPress={handleImagePick}
                      className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 items-center justify-center"
                    >
                      <Ionicons name="camera-outline" size={32} color="#666" />
                      <ThemedText className="text-xs mt-1 text-gray-500">
                        Add Photo
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
              <ThemedText className="text-xs text-gray-500 mt-2">
                Add up to 3 images for your product
              </ThemedText>
            </View>

            {/* Product Name */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Product Name <Text className="text-red-500">*</Text>
              </ThemedText>
              <TextInput
                value={formData.name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, name: text }))
                }
                placeholder="Enter product name"
                className="bg-gray-50 dark:bg-gray-800 px-4 py-3 rounded-xl text-base text-gray-900 dark:text-white"
                placeholderTextColor="#999"
              />
            </View>

            {/* Description */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Description
              </ThemedText>
              <TextInput
                value={formData.description}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, description: text }))
                }
                placeholder="Enter product description"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="bg-gray-50 dark:bg-gray-800 px-4 py-3 rounded-xl text-base text-gray-900 dark:text-white min-h-[100px]"
                placeholderTextColor="#999"
              />
            </View>

            {/* Category */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Category <Text className="text-red-500">*</Text>
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat.key}
                      onPress={() =>
                        setFormData((prev) => ({
                          ...prev,
                          category: cat.key,
                        }))
                      }
                      className={`px-4 py-2 rounded-full border ${
                        formData.category === cat.key
                          ? "bg-orange-500 border-orange-500"
                          : "bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700"
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          formData.category === cat.key
                            ? "text-white"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Price & Discount */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <ThemedText className="text-sm font-medium mb-2">
                  Price (₹) <Text className="text-red-500">*</Text>
                </ThemedText>
                <TextInput
                  value={formData.price}
                  onChangeText={(text) =>
                    setFormData((prev) => ({ ...prev, price: text }))
                  }
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  className="bg-gray-50 dark:bg-gray-800 px-4 py-3 rounded-xl text-base text-gray-900 dark:text-white"
                  placeholderTextColor="#999"
                />
              </View>
              <View className="flex-1">
                <ThemedText className="text-sm font-medium mb-2">
                  Discount (%)
                </ThemedText>
                <TextInput
                  value={formData.discount_percentage}
                  onChangeText={(text) =>
                    setFormData((prev) => ({
                      ...prev,
                      discount_percentage: text,
                    }))
                  }
                  placeholder="0"
                  keyboardType="number-pad"
                  className="bg-gray-50 dark:bg-gray-800 px-4 py-3 rounded-xl text-base text-gray-900 dark:text-white"
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            {/* Availability Switch */}
            <View className="flex-row items-center justify-between mb-4 bg-gray-50 dark:bg-gray-800 px-4 py-4 rounded-xl">
              <View>
                <ThemedText className="text-base font-medium">
                  Available for Sale
                </ThemedText>
                <ThemedText className="text-xs text-gray-500 mt-1">
                  Customers can purchase this product
                </ThemedText>
              </View>
              <Switch
                value={formData.is_available}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, is_available: value }))
                }
                trackColor={{ false: "#767577", true: "#FFB74D" }}
                thumbColor={formData.is_available ? "#E65100" : "#f4f3f4"}
              />
            </View>

            {/* Promoted Switch */}
            <View className="flex-row items-center justify-between mb-6 bg-gray-50 dark:bg-gray-800 px-4 py-4 rounded-xl">
              <View>
                <ThemedText className="text-base font-medium">
                  Promote Product
                </ThemedText>
                <ThemedText className="text-xs text-gray-500 mt-1">
                  Feature this product in promotions
                </ThemedText>
              </View>
              <Switch
                value={formData.is_promoted}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, is_promoted: value }))
                }
                trackColor={{ false: "#767577", true: "#9C27B0" }}
                thumbColor={formData.is_promoted ? "#7B1FA2" : "#f4f3f4"}
              />
            </View>
          </View>

          {/* Submit Button - Inside ScrollView */}
          <View className="px-4 py-3 pb-8 mt-4">
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isLoading}
              className={`py-4 rounded-xl items-center ${
                isLoading ? "bg-gray-400" : "bg-orange-500"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white text-base font-bold">
                  {editingProduct ? "Update Product" : "Create Product"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}
