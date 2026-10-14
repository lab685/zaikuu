import { ProductForm } from "@/components/ProductForm";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  FormFieldStackSkeleton,
  HeroSkeleton,
} from "@/components/ui/Skeleton/LayoutSkeletons";
import {
  useDeleteProduct,
  useProduct,
  useToggleProductAvailability,
  useUpdateProduct,
} from "@/hooks/useProducts";
import { useCurrentUser } from "@/hooks";
import { ProductCategoryEnum, ProductCategoryLabels } from "@/models/enums";
import { ProductFormData } from "@/models/vendorModels";
import { compressAndUploadImage } from "@/utils/imageHandler";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: product, isLoading } = useProduct(id);
  const { width: windowWidth } = useWindowDimensions();
  const { mutateAsync: updateProductMutation, isPending: isUpdatingProduct } =
    useUpdateProduct();
  const { mutateAsync: deleteProductMutation } = useDeleteProduct();
  const { mutateAsync: toggleAvailabilityMutation } =
    useToggleProductAvailability();

  const [showEditModal, setShowEditModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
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

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [id]);

  const startEdit = () => {
    if (!product) return;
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
      customizations: (product.customizations || []).map((c) => ({
        name: c.name || "",
        price: c.price !== undefined && c.price !== null ? String(c.price) : "",
      })),
    });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!product || !user) return;

    if (!formData.name.trim() || !formData.price.trim()) {
      showErrorToast("Error", "Please fill in all required fields");
      return;
    }

    const price = parseFloat(formData.price);
    const discountPercentage = parseFloat(formData.discount_percentage) || 0;

    if (isNaN(price) || price <= 0) {
      showErrorToast("Error", "Please enter a valid price");
      return;
    }

    if (discountPercentage < 0 || discountPercentage > 100) {
      showErrorToast("Error", "Discount must be between 0 and 100");
      return;
    }

    if (/\.\d{3,}$/.test(formData.discount_percentage)) {
      showErrorToast("Error", "Discount supports up to 2 decimal places");
      return;
    }

    try {
      let uploadedImages: string[] = [];

      if (formData.product_images.length > 0) {
        const uploadPromises = formData.product_images.map(async (uri) => {
          if (uri.startsWith("file://")) {
            return await compressAndUploadImage(
              user,
              "product-images",
              uri,
              product.id
            );
          }
          return uri;
        });
        uploadedImages = await Promise.all(uploadPromises);
      }

      await updateProductMutation({
        productId: product.id,
        data: {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          category: formData.category,
          price,
          discount_percentage: discountPercentage,
          is_promoted: formData.is_promoted,
          product_images: uploadedImages,
          ingredients: formData.ingredients
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          allergens: formData.allergens
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          customizations: formData.customizations
            .filter((c) => c.name.trim())
            .map((c) => ({
              name: c.name.trim(),
              ...(c.price && !isNaN(parseFloat(c.price))
                ? { price: parseFloat(c.price) }
                : {}),
            })),
          nutritional_info: Object.values(formData.nutritional_info).some(
            (v) => v
          )
            ? {
                ...(formData.nutritional_info.calories
                  ? {
                      calories: parseInt(
                        formData.nutritional_info.calories,
                        10
                      ),
                    }
                  : {}),
                protein: formData.nutritional_info.protein || undefined,
                carbs: formData.nutritional_info.carbs || undefined,
                fat: formData.nutritional_info.fat || undefined,
              }
            : null,
          preparation_time: formData.preparation_time.trim() || undefined,
        },
      });
      showSuccessToast("Success", "Product updated successfully");
      setShowEditModal(false);
    } catch (error) {
      showErrorToast("Error", "Failed to update product");
    }
  };

  const handleDelete = () => {
    if (!product) return;

    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProductMutation(product.id);
              showSuccessToast("Success", "Product deleted successfully");
              router.back();
            } catch (error) {
              showErrorToast("Error", "Failed to delete product");
            }
          },
        },
      ]
    );
  };

  const handleToggleAvailability = async () => {
    if (!product) return;
    try {
      await toggleAvailabilityMutation(product.id);
      showSuccessToast("Success", "Product availability updated");
    } catch (error) {
      showErrorToast("Error", "Failed to update availability");
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1">
          {/* Header — mirrors the hydrated header, minus the query-derived
              edit/delete actions which have no product to act on yet. */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <View className="flex-row items-center flex-1">
              <TouchableOpacity onPress={() => router.back()} className="mr-3">
                <Ionicons name="arrow-back" size={24} color="#E65100" />
              </TouchableOpacity>
              <ThemedText className="text-xl font-bold" numberOfLines={1}>
                Product Details
              </ThemedText>
            </View>
          </View>
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <HeroSkeleton />
            <View className="p-4">
              <FormFieldStackSkeleton count={6} />
            </View>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ThemedView className="flex-1 justify-center items-center p-4">
          <Ionicons name="alert-circle-outline" size={64} color="#666" />
          <ThemedText className="text-xl font-semibold mt-4 mb-2">
            Product Not Found
          </ThemedText>
          <TouchableOpacity
            onPress={() => router.back()}
            className="px-6 py-3 rounded-lg bg-orange-500"
          >
            <Text className="text-white font-medium">Go Back</Text>
          </TouchableOpacity>
        </ThemedView>
      </SafeAreaView>
    );
  }

  const images = product.product_images ?? [];
  const discountedPrice =
    product.price - (product.price * product.discount_percentage) / 100;

  const nutritionEntries = Object.entries(
    product.nutritional_info ?? {}
  ).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  const nutritionLabels: Record<string, string> = {
    calories: "Calories",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat",
  };
  const hasDetails =
    Boolean(product.preparation_time) ||
    Boolean(product.ingredients?.length) ||
    Boolean(product.allergens?.length) ||
    nutritionEntries.length > 0 ||
    Boolean(product.customizations?.length);

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center flex-1">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Ionicons name="arrow-back" size={24} color="#E65100" />
            </TouchableOpacity>
            <ThemedText className="text-xl font-bold" numberOfLines={1}>
              Product Details
            </ThemedText>
          </View>
          <TouchableOpacity onPress={startEdit} className="p-2 mr-1">
            <Ionicons name="pencil" size={22} color="#E65100" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} className="p-2">
            <Ionicons name="trash" size={22} color="#FF3B30" />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Image Gallery */}
          {images.length > 0 ? (
            <View className="relative">
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                className="w-full h-72"
                onMomentumScrollEnd={(event) => {
                  const index = Math.round(
                    event.nativeEvent.contentOffset.x / windowWidth
                  );
                  setCurrentImageIndex(
                    Math.min(Math.max(index, 0), images.length - 1)
                  );
                }}
              >
                {images.map((uri, index) => (
                  <Image
                    key={index}
                    source={{ uri }}
                    resizeMode="cover"
                    style={{ width: windowWidth, height: 288 }}
                  />
                ))}
              </ScrollView>
              {images.length > 1 && (
                <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
                  {images.map((_, index) => (
                    <View
                      key={`dot-${index}`}
                      className={`w-2 h-2 rounded-full mx-1 ${
                        index === currentImageIndex ? "bg-white" : "bg-white/50"
                      }`}
                    />
                  ))}
                </View>
              )}
            </View>
          ) : (
            <ThemedView className="h-56 justify-center items-center bg-gray-100 dark:bg-gray-800">
              <Ionicons name="image-outline" size={64} color="#999" />
              <ThemedText className="text-gray-500 mt-2">No images</ThemedText>
            </ThemedView>
          )}

          <View className="p-4">
            {/* Name & Status */}
            <View className="flex-row items-start justify-between mb-2">
              <ThemedText className="text-2xl font-bold flex-1 mr-2">
                {product.name}
              </ThemedText>
              {product.is_promoted && (
                <View className="bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full">
                  <ThemedText className="text-xs font-medium text-purple-600 dark:text-purple-400">
                    PROMOTED
                  </ThemedText>
                </View>
              )}
            </View>

            {/* Category Chip */}
            <View className="flex-row items-center mb-4">
              <View className="bg-orange-100 dark:bg-orange-900/30 px-3 py-1 rounded-full">
                <ThemedText className="text-sm font-medium text-orange-600 dark:text-orange-400">
                  {ProductCategoryLabels[product.category] ?? "Other"}
                </ThemedText>
              </View>
            </View>

            {/* Price */}
            <View className="flex-row items-center mb-4">
              <ThemedText className="text-3xl font-bold text-green-600">
                ₹{discountedPrice.toFixed(2)}
              </ThemedText>
              {product.discount_percentage > 0 && (
                <>
                  <ThemedText className="text-lg text-gray-500 line-through ml-3">
                    ₹{product.price.toFixed(2)}
                  </ThemedText>
                  <View className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full ml-2">
                    <ThemedText className="text-sm font-medium text-red-600 dark:text-red-400">
                      {product.discount_percentage}% OFF
                    </ThemedText>
                  </View>
                </>
              )}
            </View>

            {/* Description */}
            {product.description && (
              <View className="mb-4">
                <ThemedText className="text-base font-semibold mb-1">
                  Description
                </ThemedText>
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400 leading-5">
                  {product.description}
                </ThemedText>
              </View>
            )}

            {/* Details */}
            {hasDetails && (
              <View className="mb-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                <ThemedText className="text-base font-semibold mb-2">
                  Details
                </ThemedText>
                {Boolean(product.preparation_time) && (
                  <View className="flex-row justify-between py-2">
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      Preparation Time
                    </ThemedText>
                    <ThemedText className="text-sm font-medium flex-1 text-right ml-3">
                      {product.preparation_time}
                    </ThemedText>
                  </View>
                )}
                {Boolean(product.ingredients?.length) && (
                  <View className="flex-row justify-between py-2">
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      Ingredients
                    </ThemedText>
                    <ThemedText className="text-sm font-medium flex-1 text-right ml-3">
                      {product.ingredients?.join(", ")}
                    </ThemedText>
                  </View>
                )}
                {Boolean(product.allergens?.length) && (
                  <View className="flex-row justify-between py-2">
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      Allergens
                    </ThemedText>
                    <ThemedText className="text-sm font-medium flex-1 text-right ml-3">
                      {product.allergens?.join(", ")}
                    </ThemedText>
                  </View>
                )}
                {nutritionEntries.map(([key, value]) => (
                  <View key={key} className="flex-row justify-between py-2">
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                      {nutritionLabels[key] ?? key}
                    </ThemedText>
                    <ThemedText className="text-sm font-medium flex-1 text-right ml-3">
                      {key === "calories" ? `${value} kcal` : String(value)}
                    </ThemedText>
                  </View>
                ))}
                {Boolean(product.customizations?.length) && (
                  <View className="py-2">
                    <ThemedText className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Customizations
                    </ThemedText>
                    {product.customizations?.map((customization, index) => (
                      <ThemedText key={index} className="text-sm font-medium">
                        {customization.name}
                        {customization.price != null &&
                          ` +₹${customization.price}`}
                      </ThemedText>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* Availability Toggle */}
            <View className="flex-row items-center justify-between py-4 border-t border-gray-200 dark:border-gray-700">
              <View>
                <ThemedText className="text-base font-semibold">
                  Available for orders
                </ThemedText>
                <ThemedText className="text-sm text-gray-600 dark:text-gray-400">
                  Students can only order available products
                </ThemedText>
              </View>
              <Switch
                value={product.is_available}
                onValueChange={handleToggleAvailability}
                trackColor={{ false: "#767577", true: "#FFB74D" }}
                thumbColor={product.is_available ? "#E65100" : "#f4f3f4"}
              />
            </View>
          </View>
        </ScrollView>

        {/* Edit Product Modal */}
        <Modal
          visible={showEditModal}
          animationType="slide"
          presentationStyle="pageSheet"
          statusBarTranslucent
        >
          <ProductForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleUpdate}
            onCancel={() => setShowEditModal(false)}
            isLoading={isUpdatingProduct}
            isEditing
          />
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}
