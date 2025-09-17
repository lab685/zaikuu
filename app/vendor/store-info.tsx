import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useCurrentUser } from "@/hooks";
import {
  useCreateStore,
  useDeleteStoreImage,
  useStoreByUser,
  useUpdateStore,
} from "@/hooks/useStores";
import { StoreCategory } from "@/models/common";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  TextInput,
} from "react-native";

interface StoreFormData {
  name: string;
  description: string;
  category: StoreCategory;
  address: string;
  social_links: Array<{ platform: string; url: string }>;
}

export default function StoreInfoScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: store, isLoading } = useStoreByUser(user?.user_id || "");
  const createStoreMutation = useCreateStore();
  const updateStoreMutation = useUpdateStore();
  const deleteImageMutation = useDeleteStoreImage();

  const [formData, setFormData] = useState<StoreFormData>({
    name: "",
    description: "",
    category: StoreCategory.RESTAURANT,
    address: "",
    social_links: [],
  });

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name,
        description: store.description || "",
        category: store.category as StoreCategory,
        address: store.address,
        social_links: store.social_links || [],
      });
    } else {
      setIsEditing(true);
    }
  }, [store]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showErrorToast("Error", "Store name is required");
      return;
    }

    if (!formData.address.trim()) {
      showErrorToast("Error", "Store address is required");
      return;
    }

    try {
      if (store) {
        await updateStoreMutation.mutateAsync({
          storeId: store.id,
          data: {
            name: formData.name,
            description: formData.description,
            address: formData.address,
            social_links: formData.social_links,
          },
        });
        showSuccessToast("Success", "Store information updated successfully");
      } else {
        await createStoreMutation.mutateAsync({
          userId: user!.user_id,
          data: {
            name: formData.name,
            description: formData.description,
            category: formData.category,
            address: formData.address,
            social_links: formData.social_links,
            opening_time: "09:00",
            closing_time: "21:00",
            active_days: [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
            ],
          },
        });
        showSuccessToast("Success", "Store created successfully");
        router.back();
      }
      setIsEditing(false);
    } catch (error) {
      showErrorToast("Error", "Failed to save store information");
    }
  };

  const handleImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      showErrorToast(
        "Permission Required",
        "Please grant photo library access"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false, // Single image for now
      quality: 0.8,
      aspect: [16, 9],
    });

    if (!result.canceled && store && user) {
      try {
        // Use the existing image handler utility
        const { compressAndUploadImage } = await import("@/utils/imageHandler");
        const imageUrl = await compressAndUploadImage(
          user,
          "store-images",
          result.assets[0].uri
        );

        // Update store with new image
        const updatedImages = [...(store.store_images || []), imageUrl];
        await updateStoreMutation.mutateAsync({
          storeId: store.id,
          data: { store_images: updatedImages },
        });

        showSuccessToast("Success", "Image uploaded successfully");
      } catch (error) {
        showErrorToast("Error", "Failed to upload image");
      }
    }
  };

  const handleDeleteImage = (imageUrl: string) => {
    Alert.alert("Delete Image", "Are you sure you want to delete this image?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteImageMutation.mutateAsync({
              storeId: store!.id,
              imageUrl,
            });
            showSuccessToast("Success", "Image deleted successfully");
          } catch (error) {
            showErrorToast("Error", "Failed to delete image");
          }
        },
      },
    ]);
  };

  const addSocialLink = () => {
    setFormData({
      ...formData,
      social_links: [...formData.social_links, { platform: "", url: "" }],
    });
  };

  const updateSocialLink = (index: number, field: string, value: string) => {
    const updatedLinks = [...formData.social_links];
    updatedLinks[index] = { ...updatedLinks[index], [field]: value };
    setFormData({ ...formData, social_links: updatedLinks });
  };

  const removeSocialLink = (index: number) => {
    const updatedLinks = formData.social_links.filter((_, i) => i !== index);
    setFormData({ ...formData, social_links: updatedLinks });
  };

  if (isLoading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
        <ThemedText className="mt-4">Loading store information...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        {/* Store Images Section */}
        {store && (
          <ThemedView className="mb-6">
            <ThemedText className="text-lg font-semibold mb-3">
              Store Images
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {store.store_images?.map((imageUrl, index) => (
                <ThemedView key={index} className="mr-3 relative">
                  <Image
                    source={{ uri: imageUrl }}
                    className="w-32 h-24 rounded-lg"
                    resizeMode="cover"
                  />
                  <Pressable
                    onPress={() => handleDeleteImage(imageUrl)}
                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </Pressable>
                </ThemedView>
              ))}
              <Pressable
                onPress={handleImagePicker}
                className="w-32 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg justify-center items-center"
                disabled={updateStoreMutation.isPending}
              >
                {updateStoreMutation.isPending ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <>
                    <Ionicons
                      name="camera-outline"
                      size={24}
                      className="text-gray-400 dark:text-gray-500"
                    />
                    <ThemedText className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Add Photo
                    </ThemedText>
                  </>
                )}
              </Pressable>
            </ScrollView>
          </ThemedView>
        )}

        {/* Store Information Form */}
        <ThemedView className="gap-y-4">
          <ThemedView>
            <ThemedText className="text-sm font-medium mb-2">
              Store Name *
            </ThemedText>
            <TextInput
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter store name"
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
              editable={isEditing}
            />
          </ThemedView>

          <ThemedView>
            <ThemedText className="text-sm font-medium mb-2">
              Description
            </ThemedText>
            <TextInput
              value={formData.description}
              onChangeText={(text) =>
                setFormData({ ...formData, description: text })
              }
              placeholder="Describe your store"
              multiline
              numberOfLines={3}
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
              editable={isEditing}
            />
          </ThemedView>

          <ThemedView>
            <ThemedText className="text-sm font-medium mb-2">
              Address *
            </ThemedText>
            <TextInput
              value={formData.address}
              onChangeText={(text) =>
                setFormData({ ...formData, address: text })
              }
              placeholder="Enter store address"
              multiline
              numberOfLines={2}
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
              editable={isEditing}
            />
          </ThemedView>

          {/* Social Links Section */}
          <ThemedView>
            <ThemedView className="flex-row justify-between items-center mb-3">
              <ThemedText className="text-sm font-medium">
                Social Links
              </ThemedText>
              {isEditing && (
                <Pressable
                  onPress={addSocialLink}
                  className="bg-blue-500 px-3 py-1 rounded-lg"
                >
                  <ThemedText className="text-white text-sm">
                    Add Link
                  </ThemedText>
                </Pressable>
              )}
            </ThemedView>
            {formData.social_links.map((link, index) => (
              <ThemedView key={index} className="mb-3">
                <ThemedView className="flex-row gap-x-2">
                  <TextInput
                    value={link.platform}
                    onChangeText={(text) =>
                      updateSocialLink(index, "platform", text)
                    }
                    placeholder="Platform (e.g., Instagram)"
                    className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                    editable={isEditing}
                  />
                  <TextInput
                    value={link.url}
                    onChangeText={(text) =>
                      updateSocialLink(index, "url", text)
                    }
                    placeholder="URL"
                    className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white"
                    editable={isEditing}
                  />
                  {isEditing && (
                    <Pressable
                      onPress={() => removeSocialLink(index)}
                      className="bg-red-500 px-3 py-2 rounded-lg justify-center"
                    >
                      <Ionicons name="trash-outline" size={16} color="white" />
                    </Pressable>
                  )}
                </ThemedView>
              </ThemedView>
            ))}
          </ThemedView>
        </ThemedView>

        {/* Action Buttons */}
        <ThemedView className="flex-row gap-x-3 mt-8 mb-6">
          {!isEditing ? (
            <Pressable
              onPress={() => setIsEditing(true)}
              className="flex-1 bg-blue-500 py-3 rounded-lg"
            >
              <ThemedText className="text-white font-semibold text-center">
                Edit Information
              </ThemedText>
            </Pressable>
          ) : (
            <>
              <Pressable
                onPress={() => {
                  setIsEditing(false);
                  if (store) {
                    setFormData({
                      name: store.name,
                      description: store.description || "",
                      category: store.category as StoreCategory,
                      address: store.address,
                      social_links: store.social_links || [],
                    });
                  }
                }}
                className="flex-1 bg-gray-500 py-3 rounded-lg"
              >
                <ThemedText className="text-white font-semibold text-center">
                  Cancel
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={handleSave}
                className="flex-1 bg-green-500 py-3 rounded-lg"
                disabled={
                  createStoreMutation.isPending || updateStoreMutation.isPending
                }
              >
                {createStoreMutation.isPending ||
                updateStoreMutation.isPending ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <ThemedText className="text-white font-semibold text-center">
                    Save Changes
                  </ThemedText>
                )}
              </Pressable>
            </>
          )}
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}
