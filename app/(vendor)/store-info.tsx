import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import { useImageUpload } from "@/hooks/useImage";
import {
  useStoreByUserId,
  useStoreCreate,
  useStoreUpdate,
} from "@/hooks/useStrore";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  ScrollView,
  useColorScheme,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetUserId } from "@/hooks/useAuth";
import { ActiveDaysEnum, SocialLinkEnum } from "@/models/storeModel";

const addressSchema = z.object({
  street_name: z.string().min(1, "Street name is required"),
  landmark: z.string().nullable().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().min(6, "Pincode must be at least 6 characters"),
});

const socialLinksSchema = z.object({
  type: z.nativeEnum(SocialLinkEnum),
  url: z.string().url("Please enter a valid URL"),
});

const storeFormSchema = z.object({
  name: z.string().min(1, "Store name is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: addressSchema,
  social_links: z.array(socialLinksSchema).optional(),
  opening_time: z.string().min(1, "Opening time is required"),
  closing_time: z.string().min(1, "Closing time is required"),
  active_days: z
    .array(z.nativeEnum(ActiveDaysEnum))
    .min(1, "Select at least one active day"),
  images: z.array(z.string()).optional(),
});

type StoreFormData = z.infer<typeof storeFormSchema>;

const StoreInfo = () => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: userId } = useGetUserId();
  const { data: store, isLoading } = useStoreByUserId();
  const { mutateAsync: createStore, isPending: isCreating } = useStoreCreate();
  const { mutateAsync: updateStore, isPending: isUpdating } = useStoreUpdate();
  const { mutateAsync: uploadImageMutation, isPending: isUploading } =
    useImageUpload();

  const [showOpeningPicker, setShowOpeningPicker] = useState(false);
  const [showClosingPicker, setShowClosingPicker] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<StoreFormData>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: {
      name: "",
      description: "",
      address: {
        street_name: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
      },
      social_links: [],
      opening_time: "",
      closing_time: "",
      active_days: [],
      images: [],
    },
  });

  const {
    fields: socialFields,
    append: appendSocial,
    remove: removeSocial,
  } = useFieldArray({
    control,
    name: "social_links",
  });

  const activeDays = watch("active_days");

  useEffect(() => {
    if (store) {
      reset({
        name: store.name,
        description: store.description,
        address: store.address,
        social_links: store.social_links
          ? Object.values(store.social_links)
          : [],
        opening_time: store.opening_time,
        closing_time: store.closing_time,
        active_days: store.active_days,
        images: store.images,
      });
      setSelectedImages(store.images || []);
      setSelectedFiles([]);
    }
  }, [store, reset]);

  if (isLoading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText className="mt-4">Loading store...</ThemedText>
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
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    setSelectedFiles(updatedFiles);
    setValue("images", updatedImages);
  };

  const toggleActiveDay = (day: ActiveDaysEnum) => {
    const currentDays = activeDays || [];
    const updatedDays = currentDays.includes(day)
      ? currentDays.filter((d) => d !== day)
      : [...currentDays, day];
    setValue("active_days", updatedDays);
  };

  const formatTime = (time: string) => {
    if (!time) return "Select time";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const onTimeChange = (
    event: any,
    selectedTime: Date | undefined,
    type: "opening" | "closing"
  ) => {
    if (Platform.OS === "android") {
      setShowOpeningPicker(false);
      setShowClosingPicker(false);
    }

    if (selectedTime) {
      const timeString = selectedTime.toTimeString().slice(0, 5);
      setValue(
        type === "opening" ? "opening_time" : "closing_time",
        timeString
      );
    }
  };

  const onSubmit = async (data: StoreFormData) => {
    if (!userId) return;
    try {
      let uploadedImageUrls: string[] = [];

      if (selectedImages.length > 0) {
        const uploadPromises = selectedImages.map(async (imageUri, index) => {
          const imageUrl = await uploadImageMutation({ userId, uri: imageUri });
          return imageUrl;
        });

        uploadedImageUrls = await Promise.all(uploadPromises);
      }

      const formData = {
        ...data,
        images: uploadedImageUrls,
        user_id: userId,
      };

      if (store) {
        await updateStore({ storeId: store.id, request: formData });
        Alert.alert("Success", "Store updated successfully!");
      } else {
        await createStore(formData);
        Alert.alert("Success", "Store created successfully!");
      }
    } catch (error) {
      console.error("Store save error:", error);
    }
  };

  const dayNames = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const socialPlatforms = [
    "Facebook",
    "Instagram",
    "Twitter",
    "LinkedIn",
    "YouTube",
    "Other",
  ];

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
              {store ? "Update Store" : "Create Store"}
            </ThemedText>
          </ThemedView>

          {/* Store Name */}
          <ThemedView className="mb-4">
            <ThemedText
              className="text-lg font-semibold mb-2"
              style={{ color: colors.text }}
            >
              Store Name *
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
                  placeholder="Enter store name"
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
              Description *
            </ThemedText>
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: errors.description ? "#ef4444" : colors.border,
                    borderRadius: 12,
                    padding: 16,
                    backgroundColor: colors.card,
                    color: colors.text,
                    fontSize: 16,
                    minHeight: 100,
                    textAlignVertical: "top",
                  }}
                  value={value}
                  onChangeText={onChange}
                  placeholder="Describe your store"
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

          {/* Address Section */}
          <ThemedView className="mb-6">
            <ThemedText
              className="text-lg font-semibold mb-4"
              style={{ color: colors.text }}
            >
              Address *
            </ThemedText>

            {/* Street Name */}
            <ThemedView className="mb-3">
              <Controller
                control={control}
                name="address.street_name"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: errors.address?.street_name
                        ? "#ef4444"
                        : colors.border,
                      borderRadius: 12,
                      padding: 16,
                      backgroundColor: colors.card,
                      color: colors.text,
                      fontSize: 16,
                    }}
                    value={value}
                    onChangeText={onChange}
                    placeholder="Street name"
                    placeholderTextColor={colors.tabIconDefault}
                  />
                )}
              />
              {errors.address?.street_name && (
                <ThemedText className="text-red-500 mt-1">
                  {errors.address.street_name.message}
                </ThemedText>
              )}
            </ThemedView>

            {/* Landmark */}
            <ThemedView className="mb-3">
              <Controller
                control={control}
                name="address.landmark"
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
                    value={value || ""}
                    onChangeText={onChange}
                    placeholder="Landmark (optional)"
                    placeholderTextColor={colors.tabIconDefault}
                  />
                )}
              />
            </ThemedView>

            {/* City and State */}
            <ThemedView className="flex-row mb-3" style={{ gap: 12 }}>
              <ThemedView className="flex-1">
                <Controller
                  control={control}
                  name="address.city"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: errors.address?.city
                          ? "#ef4444"
                          : colors.border,
                        borderRadius: 12,
                        padding: 16,
                        backgroundColor: colors.card,
                        color: colors.text,
                        fontSize: 16,
                      }}
                      value={value}
                      onChangeText={onChange}
                      placeholder="City"
                      placeholderTextColor={colors.tabIconDefault}
                    />
                  )}
                />
                {errors.address?.city && (
                  <ThemedText className="text-red-500 mt-1">
                    {errors.address.city.message}
                  </ThemedText>
                )}
              </ThemedView>

              <ThemedView className="flex-1">
                <Controller
                  control={control}
                  name="address.state"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: errors.address?.state
                          ? "#ef4444"
                          : colors.border,
                        borderRadius: 12,
                        padding: 16,
                        backgroundColor: colors.card,
                        color: colors.text,
                        fontSize: 16,
                      }}
                      value={value}
                      onChangeText={onChange}
                      placeholder="State"
                      placeholderTextColor={colors.tabIconDefault}
                    />
                  )}
                />
                {errors.address?.state && (
                  <ThemedText className="text-red-500 mt-1">
                    {errors.address.state.message}
                  </ThemedText>
                )}
              </ThemedView>
            </ThemedView>

            {/* Pincode */}
            <ThemedView className="mb-3">
              <Controller
                control={control}
                name="address.pincode"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: errors.address?.pincode
                        ? "#ef4444"
                        : colors.border,
                      borderRadius: 12,
                      padding: 16,
                      backgroundColor: colors.card,
                      color: colors.text,
                      fontSize: 16,
                    }}
                    value={value}
                    onChangeText={onChange}
                    placeholder="Pincode"
                    placeholderTextColor={colors.tabIconDefault}
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.address?.pincode && (
                <ThemedText className="text-red-500 mt-1">
                  {errors.address.pincode.message}
                </ThemedText>
              )}
            </ThemedView>
          </ThemedView>

          {/* Operating Hours */}
          <ThemedView className="mb-6">
            <ThemedText
              className="text-lg font-semibold mb-4"
              style={{ color: colors.text }}
            >
              Operating Hours *
            </ThemedText>

            <ThemedView className="flex-row" style={{ gap: 12 }}>
              <ThemedView className="flex-1">
                <ThemedText className="mb-2" style={{ color: colors.text }}>
                  Opening Time
                </ThemedText>
                <Controller
                  control={control}
                  name="opening_time"
                  render={({ field: { value } }) => (
                    <TouchableOpacity
                      onPress={() => setShowOpeningPicker(true)}
                      style={{
                        borderWidth: 1,
                        borderColor: errors.opening_time
                          ? "#ef4444"
                          : colors.border,
                        borderRadius: 12,
                        padding: 16,
                        backgroundColor: colors.card,
                      }}
                    >
                      <ThemedText
                        style={{
                          color: value ? colors.text : colors.tabIconDefault,
                        }}
                      >
                        {formatTime(value)}
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                />
                {errors.opening_time && (
                  <ThemedText className="text-red-500 mt-1">
                    {errors.opening_time.message}
                  </ThemedText>
                )}
              </ThemedView>

              <ThemedView className="flex-1">
                <ThemedText className="mb-2" style={{ color: colors.text }}>
                  Closing Time
                </ThemedText>
                <Controller
                  control={control}
                  name="closing_time"
                  render={({ field: { value } }) => (
                    <TouchableOpacity
                      onPress={() => setShowClosingPicker(true)}
                      style={{
                        borderWidth: 1,
                        borderColor: errors.closing_time
                          ? "#ef4444"
                          : colors.border,
                        borderRadius: 12,
                        padding: 16,
                        backgroundColor: colors.card,
                      }}
                    >
                      <ThemedText
                        style={{
                          color: value ? colors.text : colors.tabIconDefault,
                        }}
                      >
                        {formatTime(value)}
                      </ThemedText>
                    </TouchableOpacity>
                  )}
                />
                {errors.closing_time && (
                  <ThemedText className="text-red-500 mt-1">
                    {errors.closing_time.message}
                  </ThemedText>
                )}
              </ThemedView>
            </ThemedView>
          </ThemedView>

          {/* Active Days */}
          <ThemedView className="mb-6">
            <ThemedText
              className="text-lg font-semibold mb-4"
              style={{ color: colors.text }}
            >
              Active Days *
            </ThemedText>
            <ThemedView className="flex-row flex-wrap" style={{ gap: 8 }}>
              {dayNames.map((day, index) => {
                const isSelected = activeDays?.includes(
                  index as ActiveDaysEnum
                );
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => toggleActiveDay(index as ActiveDaysEnum)}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 8,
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
                      {day.slice(0, 3)}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </ThemedView>
            {errors.active_days && (
              <ThemedText className="text-red-500 mt-2">
                {errors.active_days.message}
              </ThemedText>
            )}
          </ThemedView>

          {/* Social Links */}
          <ThemedView className="mb-6">
            <ThemedView className="flex-row justify-between items-center mb-4">
              <ThemedText
                className="text-lg font-semibold"
                style={{ color: colors.text }}
              >
                Social Links
              </ThemedText>
              <TouchableOpacity
                onPress={() =>
                  appendSocial({ type: SocialLinkEnum.FACEBOOK, url: "" })
                }
                style={{
                  backgroundColor: colors.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                }}
              >
                <ThemedText style={{ color: "#ffffff", fontSize: 14 }}>
                  Add Link
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>

            {socialFields.map((field, index) => (
              <ThemedView
                key={field.id}
                className="mb-3"
                style={{
                  backgroundColor: colors.card,
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <ThemedView className="flex-row justify-between items-center mb-3">
                  <ThemedText style={{ color: colors.text, fontWeight: "600" }}>
                    Social Link {index + 1}
                  </ThemedText>
                  <TouchableOpacity onPress={() => removeSocial(index)}>
                    <ThemedText style={{ color: "#ef4444" }}>Remove</ThemedText>
                  </TouchableOpacity>
                </ThemedView>

                <Controller
                  control={control}
                  name={`social_links.${index}.url`}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: colors.border,
                        borderRadius: 8,
                        padding: 12,
                        backgroundColor: colors.background,
                        color: colors.text,
                        fontSize: 16,
                      }}
                      value={value}
                      onChangeText={onChange}
                      placeholder="Enter social media URL"
                      placeholderTextColor={colors.tabIconDefault}
                      keyboardType="url"
                    />
                  )}
                />
              </ThemedView>
            ))}
          </ThemedView>

          {/* Images */}
          <ThemedView className="mb-6">
            <ThemedView className="flex-row justify-between items-center mb-4">
              <ThemedText
                className="text-lg font-semibold"
                style={{ color: colors.text }}
              >
                Store Images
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

            {selectedImages.length > 0 && (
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
            )}
          </ThemedView>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            disabled={isCreating || isUpdating}
            style={{
              backgroundColor: colors.primary,
              padding: 16,
              borderRadius: 12,
              alignItems: "center",
              marginBottom: 20,
              opacity: isCreating || isUpdating ? 0.7 : 1,
            }}
          >
            {isCreating || isUpdating ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <ThemedText className="text-white text-lg font-semibold">
                {store ? "Update Store" : "Create Store"}
              </ThemedText>
            )}
          </TouchableOpacity>

          {/* Time Pickers */}
          {showOpeningPicker && (
            <DateTimePicker
              value={new Date()}
              mode="time"
              is24Hour={false}
              display="default"
              onChange={(event, selectedTime) =>
                onTimeChange(event, selectedTime, "opening")
              }
            />
          )}

          {showClosingPicker && (
            <DateTimePicker
              value={new Date()}
              mode="time"
              is24Hour={false}
              display="default"
              onChange={(event, selectedTime) =>
                onTimeChange(event, selectedTime, "closing")
              }
            />
          )}
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
};

export default StoreInfo;
