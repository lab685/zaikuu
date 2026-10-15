import { ImagePickerSheet } from "@/components/ImagePickerSheet";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { FormFieldStackSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { useCurrentUser } from "@/hooks";
import {
  useCreateStore,
  useDeleteStoreImage,
  useStoreByUser,
  useUpdateStore,
} from "@/hooks/useStores";
import { StoreCategory } from "@/models/enums";
import { StoreFormData } from "@/models/vendorModels";
import { compressAndUploadImage } from "@/utils/imageHandler";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  TextInput,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StoreInfoScreen() {
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: store, isLoading } = useStoreByUser(user?.user_id || "");
  const { mutateAsync: createStoreMutation, isPending: isCreatingStore } =
    useCreateStore();
  const { mutateAsync: updateStoreMutation, isPending: isUpdating } =
    useUpdateStore();
  const { mutateAsync: deleteImageMutation } = useDeleteStoreImage();

  const [images, setImages] = useState<string[]>([]);
  const [showImagePicker, setShowImagePicker] = useState(false);

  console.log("store imags is: ", images);

  const [formData, setFormData] = useState<StoreFormData>({
    name: "",
    description: "",
    category: StoreCategory.RESTAURANT,
    address: "",
    social_links: [],
  });

  const [isEditing, setIsEditing] = useState(true);
  const [hydratedStore, setHydratedStore] = useState<typeof store>(undefined);

  // Hydrate form/images when the store loads (or changes), during render
  // instead of an effect to avoid cascading renders.
  if (store && store !== hydratedStore) {
    setHydratedStore(store);
    setFormData({
      name: store.name,
      description: store.description || "",
      category: store.category,
      address: store.address,
      social_links: store.social_links || [],
    });
    setImages(store.store_images || []);
  }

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
        // Only upload newly picked local URIs; keep existing remote URLs as-is
        const imageUris = await Promise.all(
          images.map(async (uri) => {
            if (uri.startsWith("http")) return uri;
            return await compressAndUploadImage(
              user,
              "store-images",
              uri,
              store.id
            );
          })
        );

        console.log("updating store data: ", imageUris);
        await updateStoreMutation({
          storeId: store.id,
          data: {
            name: formData.name,
            description: formData.description,
            address: formData.address,
            social_links: formData.social_links,
            store_images: imageUris,
          },
        });
        showSuccessToast("Success", "Store information updated successfully");
      } else {
        console.log("creating store with form data: ", formData);
        await createStoreMutation({
          userId: user!.user_id,
          data: {
            name: formData.name,
            description: formData.description,
            category: formData.category,
            address: formData.address,
            social_links: formData.social_links,
            opening_time: "09:00",
            closing_time: "21:00",
            active_days: [0, 1, 2, 3, 4, 5],
          },
        });

        showSuccessToast("Success", "Store created successfully");
        router.back();
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Store save failed:", error);
      showErrorToast(
        "Error",
        error instanceof Error && error.message
          ? error.message
          : "Failed to save store information"
      );
    }
  };

  const handleImageSelected = async (
    uri: string,
    type: string,
    name: string
  ) => {
    if (images.length >= 3) {
      showErrorToast("Image Limit Reached", "You can add only upto 3 images.");
      return;
    }
    setImages([...images, uri]);
  };

  // const handleImagePicker = async () => {
  //   const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  //   if (status !== "granted") {
  //     showErrorToast(
  //       "Permission Required",
  //       "Please grant photo library access"
  //     );
  //     return;
  //   }

  //   const result = await ImagePicker.launchImageLibraryAsync({
  //     mediaTypes: ImagePicker.MediaTypeOptions.Images,
  //     allowsMultipleSelection: false, // Single image for now
  //     quality: 0.8,
  //     aspect: [16, 9],
  //   });

  //   if (!result.canceled && store && user) {
  //     try {
  //       // Use the existing image handler utility
  //       const { compressAndUploadImage } = await import("@/utils/imageHandler");
  //       const imageUrl = await compressAndUploadImage(
  //         user,
  //         "store-images",
  //         result.assets[0].uri
  //       );

  //       // Update store with new image
  //       const updatedImages = [...(store.store_images || []), imageUrl];
  //       await updateStoreMutation({
  //         storeId: store.id,
  //         data: { store_images: updatedImages },
  //       });

  //       showSuccessToast("Success", "Image uploaded successfully");
  //     } catch (error) {
  //       showErrorToast("Error", "Failed to upload image");
  //     }
  //   }
  // };

  const handleDeleteImage = (imageUrl: string) => {
    Alert.alert("Delete Image", "Are you sure you want to delete this image?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteImageMutation({
              storeId: store!.id,
              imageUrl,
            });
            showSuccessToast("Success", "Image deleted successfully");
          } catch (error) {
            console.error("Delete image failed:", error);
            showErrorToast(
              "Error",
              error instanceof Error && error.message
                ? error.message
                : "Failed to delete image"
            );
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
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 p-4">
          <ThemedView className="mb-6">
            <Shimmer width="40%" height={18} style={{ marginBottom: 12 }} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {[0, 1, 2].map((index) => (
                <Shimmer key={index} width={128} height={96} />
              ))}
            </ScrollView>
          </ThemedView>
          <FormFieldStackSkeleton count={6} />
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
          {/* Store Images Section */}
          {store && (
            <ThemedView className="mb-6">
              <ThemedText className="text-lg font-semibold mb-3">
                Store Images
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {images?.map((imageUrl, index) => (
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
                {images.length < 4 && (
                  <Pressable
                    onPress={() => setShowImagePicker(true)}
                    className="w-32 h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg justify-center items-center"
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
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
                )}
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
                onChangeText={(text) =>
                  setFormData({ ...formData, name: text })
                }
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
                    className="bg-orange-500 px-3 py-1 rounded-lg"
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
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color="white"
                        />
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
                className="flex-1 bg-orange-500 py-3 rounded-lg"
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
                  disabled={isCreatingStore || isUpdating}
                >
                  {isCreatingStore || isUpdating ? (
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

          <ImagePickerSheet
            visible={showImagePicker}
            onClose={() => setShowImagePicker(false)}
            onImageSelected={handleImageSelected}
            title="Add Store Photo"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}
