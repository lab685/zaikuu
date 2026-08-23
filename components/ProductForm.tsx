import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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
  Image,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ImagePickerSheet } from "./ImagePickerSheet";
import { ProductCategoryEnum } from "@/models/enums";

interface ProductFormData {
  name: string;
  description: string;
  category: ProductCategoryEnum;
  price: string;
  discount_percentage: string;
  is_promoted: boolean;
  product_images: string[];
}

interface ProductFormProps {
  formData: ProductFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProductFormData>>;
  onSubmit: () => void;
  onCancel: () => void;
  isLoading: boolean;
  isEditing: boolean;
  onImageSelected?: (uri: string, type: string, name: string) => void;
  onDeleteImage?: (imageUrl: string) => void;
}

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

export function ProductForm({
  formData,
  setFormData,
  onSubmit,
  onCancel,
  isLoading,
  isEditing,
  onImageSelected,
  onDeleteImage,
}: ProductFormProps) {
  const [showImagePicker, setShowImagePicker] = useState(false);

  const updateFormData = (field: keyof ProductFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageSelected = (uri: string, type: string, name: string) => {
    if (formData.product_images.length >= 3) {
      Alert.alert("Image Limit", "You can add up to 3 images per product.");
      return;
    }

    const updatedImages = [...formData.product_images, uri];
    updateFormData("product_images", updatedImages);

    if (onImageSelected) {
      onImageSelected(uri, type, name);
    }
  };

  const handleDeleteImage = (imageUrl: string) => {
    Alert.alert("Delete Image", "Are you sure you want to delete this image?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          const updatedImages = formData.product_images.filter(
            (img) => img !== imageUrl
          );
          updateFormData("product_images", updatedImages);

          if (onDeleteImage) {
            onDeleteImage(imageUrl);
          }
        },
      },
    ]);
  };

  const calculateDiscountedPrice = () => {
    const price = parseFloat(formData.price) || 0;
    const discount = parseFloat(formData.discount_percentage) || 0;
    return price - (price * discount) / 100;
  };

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ThemedView className="flex-1">
          <View className="p-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center justify-between">
              <ThemedText className="text-xl font-bold">
                {isEditing ? "Edit Product" : "Add New Product"}
              </ThemedText>
              <TouchableOpacity onPress={onCancel}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView className="flex-1 p-4">
            {/* Product Images */}
            <View className="mb-6">
              <ThemedText className="text-sm font-medium mb-3">
                Product Images
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {formData.product_images?.map((imageUrl, index) => (
                  <View key={index} className="mr-3 relative">
                    <Image
                      source={{ uri: imageUrl }}
                      className="w-24 h-24 rounded-lg"
                      resizeMode="cover"
                    />
                    <Pressable
                      onPress={() => handleDeleteImage(imageUrl)}
                      className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                    >
                      <Ionicons name="close" size={12} color="white" />
                    </Pressable>
                  </View>
                ))}
                {(!formData.product_images ||
                  formData.product_images.length < 3) && (
                  <Pressable
                    onPress={() => setShowImagePicker(true)}
                    className="w-24 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg justify-center items-center"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" />
                    ) : (
                      <>
                        <Ionicons
                          name="camera-outline"
                          size={20}
                          color="#666"
                        />
                        <ThemedText className="text-xs text-gray-500 mt-1 text-center">
                          Add Photo
                        </ThemedText>
                      </>
                    )}
                  </Pressable>
                )}
              </ScrollView>
            </View>

            {/* Product Name */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Product Name *
              </ThemedText>
              <TextInput
                value={formData.name}
                onChangeText={(text) => updateFormData("name", text)}
                placeholder="Enter product name"
                className="bg-gray-100 dark:bg-gray-700 px-3 py-3 rounded-lg text-gray-900 dark:text-white"
                placeholderTextColor="#666"
              />
            </View>

            {/* Description */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Description
              </ThemedText>
              <TextInput
                value={formData.description}
                onChangeText={(text) => updateFormData("description", text)}
                placeholder="Enter product description"
                multiline
                numberOfLines={3}
                className="bg-gray-100 dark:bg-gray-700 px-3 py-3 rounded-lg text-gray-900 dark:text-white"
                placeholderTextColor="#666"
              />
            </View>

            {/* Category Selection */}
            <View className="mb-4">
              <ThemedText className="text-sm font-medium mb-2">
                Category *
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category.key}
                      onPress={() => updateFormData("category", category.key)}
                      className={`px-4 py-2 rounded-full mr-2 ${
                        formData.category === category.key
                          ? "bg-orange-500"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          formData.category === category.key
                            ? "text-white"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Price and Discount */}
            <View className="flex-row mb-4">
              <View className="flex-1 mr-2">
                <ThemedText className="text-sm font-medium mb-2">
                  Price (₹) *
                </ThemedText>
                <TextInput
                  value={formData.price}
                  onChangeText={(text) => updateFormData("price", text)}
                  placeholder="0.00"
                  keyboardType="numeric"
                  className="bg-gray-100 dark:bg-gray-700 px-3 py-3 rounded-lg text-gray-900 dark:text-white"
                  placeholderTextColor="#666"
                />
              </View>
              <View className="flex-1 ml-2">
                <ThemedText className="text-sm font-medium mb-2">
                  Discount (%)
                </ThemedText>
                <TextInput
                  value={formData.discount_percentage}
                  onChangeText={(text) =>
                    updateFormData("discount_percentage", text)
                  }
                  placeholder="0"
                  keyboardType="numeric"
                  className="bg-gray-100 dark:bg-gray-700 px-3 py-3 rounded-lg text-gray-900 dark:text-white"
                  placeholderTextColor="#666"
                />
              </View>
            </View>

            {/* Price Preview */}
            {formData.price && (
              <View className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <ThemedText className="text-sm font-medium mb-1">
                  Price Preview:
                </ThemedText>
                <View className="flex-row items-center">
                  <ThemedText className="text-lg font-bold text-green-600 mr-2">
                    ₹{calculateDiscountedPrice().toFixed(2)}
                  </ThemedText>
                  {parseFloat(formData.discount_percentage) > 0 && (
                    <>
                      <ThemedText className="text-sm text-gray-500 line-through mr-2">
                        ₹{formData.price}
                      </ThemedText>
                      <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full">
                        <ThemedText className="text-xs font-medium text-red-600 dark:text-red-400">
                          {formData.discount_percentage}% OFF
                        </ThemedText>
                      </View>
                    </>
                  )}
                </View>
              </View>
            )}

            {/* Promotion Toggle */}
            <View className="flex-row items-center justify-between mb-6">
              <View>
                <ThemedText className="text-sm font-medium">
                  Promote this product
                </ThemedText>
                <ThemedText className="text-xs text-gray-600 dark:text-gray-400">
                  Promoted products appear first in search results
                </ThemedText>
              </View>
              <Switch
                value={formData.is_promoted}
                onValueChange={(value) => updateFormData("is_promoted", value)}
                trackColor={{ false: "#767577", true: "#FFB74D" }}
                thumbColor={formData.is_promoted ? "#E65100" : "#f4f3f4"}
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onSubmit}
              disabled={isLoading}
              className={`py-4 rounded-lg items-center ${
                isLoading ? "bg-gray-400" : "bg-orange-500"
              }`}
            >
              <Text className="text-white font-semibold text-lg">
                {isLoading
                  ? "Saving..."
                  : isEditing
                    ? "Update Product"
                    : "Add Product"}
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Image Picker Sheet */}
          <ImagePickerSheet
            visible={showImagePicker}
            onClose={() => setShowImagePicker(false)}
            onImageSelected={handleImageSelected}
            title="Add Product Image"
          />
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
