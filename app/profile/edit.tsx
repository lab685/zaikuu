import { ImagePickerSheet } from "@/components/ImagePickerSheet";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser, useUploadStoreImages } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useDeleteProfileImage,
  useUpdateProfile,
  useUploadProfileImage,
} from "@/hooks/useUsers";
import { compressAndUploadImage } from "@/utils/imageHandler";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { UserType } from "@/models/enums";
import { getUserTypeLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [phoneNo, setPhoneNo] = useState(user?.phone_no || "");
  const [studentId, setStudentId] = useState(user?.student_id || "");
  const [vendorBusinessName, setVendorBusinessName] = useState(
    user?.vendor_business_name || ""
  );
  const [vendorLicenseNumber, setVendorLicenseNumber] = useState(
    user?.vendor_license_number || ""
  );
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.profile_image || null
  );

  const { mutateAsync: updateProfile, isPending: isUpdatingProfile } =
    useUpdateProfile();
  const { mutateAsync: uploadImage, isPending: isUploadingImage } =
    useUploadProfileImage();
  const { mutateAsync: deleteImage, isPending: isDeletingImage } =
    useDeleteProfileImage();

  const handleSave = async () => {
    if (!user) return;

    try {
      await updateProfile({
        userId: user.user_id,
        data: {
          first_name: firstName,
          last_name: lastName,
          phone_no: phoneNo,
          student_id: studentId,
          profile_image: avatarUrl || undefined,
          vendor_business_name: vendorBusinessName,
          vendor_license_number: vendorLicenseNumber,
        },
      });

      showSuccessToast("Success", "Profile updated successfully!");
      router.back();
    } catch (error) {
      showErrorToast("Error", "Failed to update profile");
    }
  };

  const handleImageSelected = async (
    uri: string,
    type: string,
    name: string
  ) => {
    setAvatarUrl(uri);
    try {
      const imageUrl = await compressAndUploadImage(user, "user-profiles", uri);
      setAvatarUrl(imageUrl);

      showSuccessToast("Profile picture updated successfully");
    } catch (error) {
      console.error("Profile image upload failed:", error);
      showErrorToast(
        "Upload Failed",
        error instanceof Error && error.message
          ? error.message
          : "Failed to update profile picture"
      );
    }
  };

  const handleDeleteImage = () => {
    if (!user?.profile_image) return;

    Alert.alert(
      "Delete Profile Image",
      "Are you sure you want to delete your profile image?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // await deleteImage(user.user_id);
              setAvatarUrl(null);
              // await handleSave()
              showSuccessToast("Success", "Profile image deleted!");
            } catch (error) {
              showErrorToast("Error", "Failed to delete image");
            }
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to edit your profile</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText className="text-blue-500">Cancel</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Edit Profile</ThemedText>
          <TouchableOpacity onPress={handleSave} disabled={isUpdatingProfile}>
            <ThemedText className="text-blue-500 font-semibold">
              {isUpdatingProfile ? "Saving..." : "Save"}
            </ThemedText>
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView className="flex-1" behavior="height">
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
          >
            {/* Profile Image Section */}
            <View className="items-center py-6">
              <View className="relative">
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    className="w-24 h-24 rounded-full"
                  />
                ) : (
                  <View
                    className="w-24 h-24 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <ThemedText
                      className="text-2xl font-bold"
                      style={{ color: colors.primary }}
                    >
                      {firstName.charAt(0).toUpperCase()}
                    </ThemedText>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => setShowImagePicker(true)}
                  className="absolute -bottom-2 -right-2 bg-blue-500 w-8 h-8 rounded-full items-center justify-center"
                  disabled={isUploadingImage}
                >
                  <Ionicons name="camera" size={16} color="white" />
                </TouchableOpacity>
              </View>

              {user.profile_image && (
                <TouchableOpacity
                  onPress={handleDeleteImage}
                  className="mt-2"
                  disabled={isDeletingImage}
                >
                  <ThemedText className="text-red-500 text-sm">
                    {isDeletingImage ? "Deleting..." : "Remove Photo"}
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>

            {/* Form Fields */}
            <View className="px-4 gap-y-4">
              {/* Basic Information */}
              <View>
                <ThemedText className="text-sm font-medium mb-2">
                  First Name
                </ThemedText>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                  style={{
                    color: colors.text,
                    backgroundColor: colors.background,
                  }}
                  placeholder="Enter your first name"
                  placeholderTextColor={colors.text + "60"}
                />
              </View>

              <View>
                <ThemedText className="text-sm font-medium mb-2">
                  Last Name
                </ThemedText>
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                  style={{
                    color: colors.text,
                    backgroundColor: colors.background,
                  }}
                  placeholder="Enter your last name"
                  placeholderTextColor={colors.text + "60"}
                />
              </View>

              <View>
                <ThemedText className="text-sm font-medium mb-2">
                  Phone Number
                </ThemedText>
                <TextInput
                  value={phoneNo}
                  onChangeText={setPhoneNo}
                  className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                  style={{
                    color: colors.text,
                    backgroundColor: colors.background,
                  }}
                  placeholder="Enter your phone number"
                  placeholderTextColor={colors.text + "60"}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Role-specific fields */}
              {user.user_type === UserType.STUDENT && (
                <View>
                  <ThemedText className="text-sm font-medium mb-2">
                    Student ID (Optional)
                  </ThemedText>
                  <TextInput
                    value={studentId}
                    onChangeText={setStudentId}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                    style={{
                      color: colors.text,
                      backgroundColor: colors.background,
                    }}
                    placeholder="Enter your student ID"
                    placeholderTextColor={colors.text + "60"}
                  />
                </View>
              )}

              {user.user_type === UserType.VENDOR && (
                <>
                  <View>
                    <ThemedText className="text-sm font-medium mb-2">
                      Business Name
                    </ThemedText>
                    <TextInput
                      value={vendorBusinessName}
                      onChangeText={setVendorBusinessName}
                      className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                      style={{
                        color: colors.text,
                        backgroundColor: colors.background,
                      }}
                      placeholder="Enter your business name"
                      placeholderTextColor={colors.text + "60"}
                    />
                  </View>

                  <View>
                    <ThemedText className="text-sm font-medium mb-2">
                      License Number (Optional)
                    </ThemedText>
                    <TextInput
                      value={vendorLicenseNumber}
                      onChangeText={setVendorLicenseNumber}
                      className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                      style={{
                        color: colors.text,
                        backgroundColor: colors.background,
                      }}
                      placeholder="Enter your license number"
                      placeholderTextColor={colors.text + "60"}
                    />
                  </View>
                </>
              )}

              {/* Read-only fields */}
              <View>
                <ThemedText className="text-sm font-medium mb-2">
                  Email
                </ThemedText>
                <View className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 bg-gray-100 dark:bg-gray-800">
                  <ThemedText className="opacity-60">{user.email}</ThemedText>
                </View>
                <ThemedText className="text-xs opacity-60 mt-1">
                  Email cannot be changed
                </ThemedText>
              </View>

              <View>
                <ThemedText className="text-sm font-medium mb-2">
                  Account Type
                </ThemedText>
                <View className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 bg-gray-100 dark:bg-gray-800">
                  <ThemedText className="opacity-60 capitalize">
                    {getUserTypeLabel(user.user_type)}
                  </ThemedText>
                </View>
                <ThemedText className="text-xs opacity-60 mt-1">
                  Account type cannot be changed
                </ThemedText>
              </View>
            </View>

            <View className="h-8" />
          </ScrollView>
        </KeyboardAvoidingView>
        <ImagePickerSheet
          visible={showImagePicker}
          onClose={() => setShowImagePicker(false)}
          onImageSelected={handleImageSelected}
          title="Update Profile Picture"
        />
      </ThemedView>
    </SafeAreaView>
  );
}
