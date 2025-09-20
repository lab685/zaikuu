import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import {
  useProductById,
  useProductCreate,
  useProductUpdate,
} from "@/hooks/useProduct";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  useColorScheme,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Colors } from "@/constants/Colors";
import { useGetUserId } from "@/hooks/useAuth";
import { useImageUpload } from "@/hooks/useImage";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStoreByUserId } from "@/hooks/useStrore";
import Toast from "react-native-toast-message";

// Product Category Enum
export enum ProductCategoryEnum {
  CLOTHING = 0,
  ACCESSORIES = 1,
  HOME = 2,
  OFFICE = 3,
  FURNITURE = 4,
  ELECTRONICS = 5,
  GAMES = 6,
  SPORTS = 7,
  OTHER = 8,
}

// Zod Schema
const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price must be greater than or equal to 0"),
  discounted_price: z.number().min(0).optional().nullable(),
  category: z.nativeEnum(ProductCategoryEnum, {
    error: "Please select a category",
  }),
  images: z.array(z.string()).min(1, "At least one image is required"),
});

type ProductFormData = z.infer<typeof productFormSchema>;

const ProductForm = ({ route }: { route?: any }) => {
  const { productId } = route?.params || {};
  console.log(productId, "productId");  
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: userId, isLoading: isLoadingUserId } = useGetUserId();
  const { data: store, isLoading: isLoadingStore } = useStoreByUserId();
  const { data: product, isLoading: isLoadingProduct } =
    useProductById(productId);
  const { mutateAsync: createProduct, isPending: isCreating } =
    useProductCreate();
  const { mutateAsync: updateProduct, isPending: isUpdating } =
    useProductUpdate();
  const { mutateAsync: uploadImageMutation, isPending: isUploading } =
    useImageUpload();

  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      discounted_price: null,
      category: ProductCategoryEnum.OTHER,
      images: [],
    },
  });

  const watchedCategory = watch("category");

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description || "",
        price: product.price,
        discounted_price: product.discounted_price,
        category: product.category,
        images: product.images,
      });
      setSelectedImages(product.images || []);
    }
  }, [product, reset]);

  if (isLoadingUserId || isLoadingStore || isLoadingProduct) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText className="mt-4">Loading product...</ThemedText>
      </ThemedView>
    );
  }

  const pickImages = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      allowsMultipleSelection: true,
    });

    if (!result.canceled) {
      const newImages = result.assets.map((asset) => asset.uri);
      const updatedImages = [...selectedImages, ...newImages];
      setSelectedImages(updatedImages);
      setValue("images", updatedImages);
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    setValue("images", updatedImages);
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!userId) return;
    try {
      let uploadedImageUrls: string[] = [];

      // Separate existing images (URLs) from new images (local URIs)
      const existingImages = selectedImages.filter((img) =>
        img.startsWith("http")
      );
      const newImageUris = selectedImages.filter(
        (img) => !img.startsWith("http")
      );

      if (newImageUris.length > 0) {
        Toast.show({
          type: "success",
          text1: "Uploading",
          text2: "New images, please wait...",
        });

        const uploadPromises = newImageUris.map(async (imageUri) => {
          const imageUrl = await uploadImageMutation({ userId, uri: imageUri });
          return imageUrl;
        });

        const newUploadedUrls = await Promise.all(uploadPromises);
        uploadedImageUrls = [...existingImages, ...newUploadedUrls];
      } else {
        uploadedImageUrls = existingImages;
      }

      const formData = {
        ...data,
        images: uploadedImageUrls,
        user_id: userId,
        store_id: store.id,
      };

      if (productId) {
        await updateProduct({ productId: productId, request: formData });
      } else {
        await createProduct(formData);
      }
    } catch (error) {
      console.error("Product save error:", error);
    }
  };

  const categoryNames = [
    "Clothing",
    "Accessories",
    "Home",
    "Office",
    "Furniture",
    "Electronics",
    "Games",
    "Sports",
    "Other",
  ];

  const formatPrice = (price: string) => {
    const numericPrice = parseFloat(price.replace(/[^0-9.]/g, ""));
    return isNaN(numericPrice) ? 0 : numericPrice;
  };

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView
        className="flex-1"
        style={{ backgroundColor: colors.background }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1 px-4"
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Header */}
          <ThemedView className="py-4">
            <ThemedText
              className="text-2xl font-bold text-center"
              style={{ color: colors.text }}
            >
              {product ? "Update Product" : "Create Product"}
            </ThemedText>
          </ThemedView>

          {/* Product Name */}
          <ThemedView className="mb-4">
            <ThemedText
              className="text-lg font-semibold mb-2"
              style={{ color: colors.text }}
            >
              Product Name *
            </ThemedText>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: errors.name ? "#ef4444" : colors.border,
                    borderRadius: 12,
                    padding: 16,
                    backgroundColor: colors.card,
                    color: colors.text,
                    fontSize: 16,
                  }}
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter product name"
                  placeholderTextColor={colors.tabIconDefault}
                />
              )}
            />
            {errors.name && (
              <ThemedText className="text-red-500 mt-1">
                {errors.name.message}
              </ThemedText>
            )}
          </ThemedView>

          {/* Description */}
          <ThemedView className="mb-4">
            <ThemedText
              className="text-lg font-semibold mb-2"
              style={{ color: colors.text }}
            >
              Description
            </ThemedText>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 16,
                    backgroundColor: colors.card,
                    color: colors.text,
                    fontSize: 16,
                    minHeight: 100,
                    textAlignVertical: "top",
                  }}
                  value={value || ""}
                  onChangeText={onChange}
                  placeholder="Describe your product"
                  placeholderTextColor={colors.tabIconDefault}
                  multiline
                />
              )}
            />
            {errors.description && (
              <ThemedText className="text-red-500 mt-1">
                {errors.description.message}
              </ThemedText>
            )}
          </ThemedView>

          {/* Price Section */}
          <ThemedView className="mb-6">
            <ThemedText
              className="text-lg font-semibold mb-4"
              style={{ color: colors.text }}
            >
              Pricing *
            </ThemedText>

            <ThemedView className="flex-row mb-3" style={{ gap: 12 }}>
              <ThemedView className="flex-1">
                <ThemedText className="mb-2" style={{ color: colors.text }}>
                  Price
                </ThemedText>
                <Controller
                  control={control}
                  name="price"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: errors.price ? "#ef4444" : colors.border,
                        borderRadius: 12,
                        padding: 16,
                        backgroundColor: colors.card,
                        color: colors.text,
                        fontSize: 16,
                      }}
                      value={value?.toString() || ""}
                      onChangeText={(text) => onChange(formatPrice(text))}
                      placeholder="0.00"
                      placeholderTextColor={colors.tabIconDefault}
                      keyboardType="numeric"
                    />
                  )}
                />
                {errors.price && (
                  <ThemedText className="text-red-500 mt-1">
                    {errors.price.message}
                  </ThemedText>
                )}
              </ThemedView>

              <ThemedView className="flex-1">
                <ThemedText className="mb-2" style={{ color: colors.text }}>
                  Discounted Price
                </ThemedText>
                <Controller
                  control={control}
                  name="discounted_price"
                  render={({ field: { onChange, value } }) => (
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
                      value={value?.toString() || ""}
                      onChangeText={(text) =>
                        onChange(text ? formatPrice(text) : null)
                      }
                      placeholder="0.00 (optional)"
                      placeholderTextColor={colors.tabIconDefault}
                      keyboardType="numeric"
                    />
                  )}
                />
              </ThemedView>
            </ThemedView>
          </ThemedView>

          {/* Category Selection */}
          <ThemedView className="mb-6">
            <ThemedText
              className="text-lg font-semibold mb-4"
              style={{ color: colors.text }}
            >
              Category *
            </ThemedText>
            <ThemedView className="flex-row flex-wrap" style={{ gap: 8 }}>
              {categoryNames.map((category, index) => {
                const isSelected = watchedCategory === index;
                return (
                  <TouchableOpacity
                    key={category}
                    onPress={() =>
                      setValue("category", index as ProductCategoryEnum)
                    }
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                      borderRadius: 20,
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.card,
                      borderWidth: 1,
                      borderColor: isSelected ? colors.primary : colors.border,
                    }}
                  >
                    <ThemedText
                      style={{
                        color: isSelected ? "#ffffff" : colors.text,
                        fontSize: 14,
                      }}
                    >
                      {category}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </ThemedView>
            {errors.category && (
              <ThemedText className="text-red-500 mt-2">
                {errors.category.message}
              </ThemedText>
            )}
          </ThemedView>

          <ThemedView className="mb-6">
            <ThemedView className="flex-row justify-between items-center mb-4">
              <ThemedText
                className="text-lg font-semibold"
                style={{ color: colors.text }}
              >
                Product Images *
              </ThemedText>
              <TouchableOpacity
                onPress={pickImages}
                style={{
                  backgroundColor: colors.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                }}
              >
                <ThemedText style={{ color: "#ffffff", fontSize: 14 }}>
                  Add Images
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>

            {selectedImages.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <ThemedView className="flex-row" style={{ gap: 12 }}>
                  {selectedImages.map((image, index) => (
                    <ThemedView key={index} className="relative">
                      <Image
                        source={{ uri: image }}
                        style={{
                          width: 100,
                          height: 100,
                          borderRadius: 8,
                        }}
                      />
                      <TouchableOpacity
                        onPress={() => removeImage(index)}
                        style={{
                          position: "absolute",
                          top: -8,
                          right: -8,
                          backgroundColor: "#ef4444",
                          borderRadius: 12,
                          width: 24,
                          height: 24,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <ThemedText style={{ color: "#ffffff", fontSize: 14 }}>
                          ×
                        </ThemedText>
                      </TouchableOpacity>
                    </ThemedView>
                  ))}
                </ThemedView>
              </ScrollView>
            ) : (
              <ThemedView
                style={{
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 32,
                  alignItems: "center",
                }}
              >
                <ThemedText
                  style={{ color: colors.tabIconDefault, textAlign: "center" }}
                >
                  No images selected{"\n"}Tap "Add Images" to get started
                </ThemedText>
              </ThemedView>
            )}

            {errors.images && (
              <ThemedText className="text-red-500 mt-2">
                {errors.images.message}
              </ThemedText>
            )}
          </ThemedView>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            disabled={isCreating || isUpdating || isUploading}
            style={{
              backgroundColor: colors.primary,
              padding: 16,
              borderRadius: 12,
              alignItems: "center",
              marginBottom: 20,
              opacity: isCreating || isUpdating || isUploading ? 0.7 : 1,
            }}
          >
            {isCreating || isUpdating || isUploading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <ThemedText className="text-white text-lg font-semibold">
                {product ? "Update Product" : "Create Product"}
              </ThemedText>
            )}
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
};

export default ProductForm;
