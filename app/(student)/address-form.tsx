import { ThemedText } from "@/components/theme/ThemedText";
import { ThemedView } from "@/components/theme/ThemedView";
import { Colors } from "@/constants/Colors";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  ScrollView,
  useColorScheme,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetUserId } from "@/hooks/useAuth";
import {
  useAddressById,
  useAddressCreate,
  useAddressUpdate,
} from "@/hooks/useAddress";

export const addressDetailsSchema = z.object({
  street: z.string().min(1, "Street is required"),
  landmark: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().min(5, "Pincode is required"),
});

export const addressFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: addressDetailsSchema,
  is_default: z.boolean().optional(),
});

export type AddressFormValues = z.infer<typeof addressFormSchema>;

const StoreInfo = ({ route }: { route?: any }) => {
  const { addressId } = route?.params || {};
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data: userId } = useGetUserId();
  const { data: address, isLoading: isLoadingAddress } =
    useAddressById(addressId);
  const { mutateAsync: createAddress, isPending: isCreating } =
    useAddressCreate();
  const { mutateAsync: updateAddress, isPending: isUpdating } =
    useAddressUpdate();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      name: "",
      address: {
        street: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
      },
      is_default: false,
    },
  });

  useEffect(() => {
    if (address) {
      reset({
        name: address.name,
        address: address.address,
        is_default: address.is_default,
      });
    }
  }, [address, reset]);

  if (isLoadingAddress) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <ThemedText className="mt-4">Loading store...</ThemedText>
      </ThemedView>
    );
  }

  const onSubmit = async (data: AddressFormValues) => {
    if (!userId) return;
    try {
      const formData = {
        ...data,
        user_id: userId,
      };

      if (address) {
        await updateAddress({ addressId, request: formData });
        Alert.alert("Success", "Store updated successfully!");
      } else {
        await createAddress(formData);
        Alert.alert("Success", "Store created successfully!");
      }
    } catch (error) {
      console.error("Store save error:", error);
    }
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
              {address ? "Update Store" : "Create Store"}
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
                name="address.street"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    style={{
                      borderWidth: 1,
                      borderColor: errors.address?.street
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
              {errors.address?.street && (
                <ThemedText className="text-red-500 mt-1">
                  {errors.address.street.message}
                </ThemedText>
              )}
            </ThemedView>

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
                {address ? "Update Store" : "Create Store"}
              </ThemedText>
            )}
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
};

export default StoreInfo;
