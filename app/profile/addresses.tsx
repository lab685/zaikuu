import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ListSkeleton, MediaListRowSkeleton } from "@/components/ui/Skeleton/ListSkeletons";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useCreateDeliveryAddress,
  useDeleteDeliveryAddress,
  useDeliveryAddresses,
  useUpdateDeliveryAddress,
} from "@/hooks/useUsers";
import { AddressFormData } from "@/models/uiModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddressesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any>(null);
  const [formData, setFormData] = useState<AddressFormData>({
    address_name: "",
    full_address: "",
    is_default: false,
  });

  console.log("editingAddress: formData ", editingAddress, formData, user);

  const { data: addresses = [], isLoading } = useDeliveryAddresses(
    user?.user_id || ""
  );
  console.log("isLoading: ", isLoading, addresses);
  const { mutateAsync: createAddress, isPending: isCreatingAddress } =
    useCreateDeliveryAddress();
  const { mutateAsync: updateAddress, isPending: isUpdatingAddress } =
    useUpdateDeliveryAddress();
  const { mutateAsync: deleteAddress } = useDeleteDeliveryAddress();

  const resetForm = () => {
    setFormData({
      address_name: "",
      full_address: "",
      is_default: false,
    });
    setEditingAddress(null);
  };

  const handleAddAddress = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEditAddress = (address: any) => {
    setFormData({
      address_name: address.address_name,
      full_address: address.full_address,
      is_default: address.is_default,
    });
    setEditingAddress(address);
    setShowAddModal(true);
  };

  const handleSaveAddress = async () => {
    if (!user) return;

    if (!formData.address_name.trim() || !formData.full_address.trim()) {
      console.log("error: ");
      showErrorToast("Error", "Please fill in all required fields");
      return;
    }

    try {
      if (editingAddress) {
        console.log("editing address....");
        await updateAddress({
          addressId: editingAddress.id,
          data: formData,
        });
        console.log("successfully updated address");
        showSuccessToast("Success", "Address updated successfully!");
      } else {
        console.log("adding address...");
        await createAddress({
          userId: user.user_id,
          data: formData,
        });
        console.log("successfully added address");
        showSuccessToast("Success", "Address added successfully!");
      }

      setShowAddModal(false);
      resetForm();
    } catch (error) {
      console.log("failed to save address");
      showErrorToast("Error", "Failed to save address");
    }
  };

  const handleDeleteAddress = (address: any) => {
    Alert.alert(
      "Delete Address",
      `Are you sure you want to delete "${address.address_name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAddress(address.id);
              showSuccessToast("Success", "Address deleted successfully!");
            } catch (error) {
              showErrorToast("Error", "Failed to delete address");
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (address: any) => {
    try {
      await updateAddress({
        addressId: address.id,
        data: { is_default: true },
      });
      showSuccessToast("Success", "Default address updated!");
    } catch (error) {
      showErrorToast("Error", "Failed to update default address");
    }
  };

  const renderAddressItem = ({ item }: { item: any }) => (
    <ThemedView className="rounded-2xl p-4 mb-3 border border-gray-200 dark:border-gray-700">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <ThemedText type="defaultSemiBold">{item.address_name}</ThemedText>
            {item.is_default && (
              <View className="ml-2 bg-green-500 px-2 py-1 rounded-full">
                <ThemedText className="text-white text-xs">Default</ThemedText>
              </View>
            )}
          </View>
          <ThemedText className="opacity-70 text-sm">
            {item.full_address}
          </ThemedText>
        </View>
      </View>

      <View className="flex-row justify-between items-center mt-3">
        <View className="flex-row gap-x-3">
          <TouchableOpacity onPress={() => handleEditAddress(item)}>
            <ThemedText className="text-blue-500 text-sm">Edit</ThemedText>
          </TouchableOpacity>

          {!item.is_default && (
            <TouchableOpacity onPress={() => handleSetDefault(item)}>
              <ThemedText className="text-green-500 text-sm">
                Set Default
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={() => handleDeleteAddress(item)}>
          <ThemedText className="text-red-500 text-sm">Delete</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );

  if (!user) {
    return (
      <SafeAreaView className="flex-1">
        <ThemedView className="flex-1 justify-center items-center">
          <ThemedText>Please log in to manage your addresses</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <TouchableOpacity onPress={() => router.back()}>
            <ThemedText className="text-blue-500">Back</ThemedText>
          </TouchableOpacity>
          <ThemedText type="subtitle">Delivery Addresses</ThemedText>
          <TouchableOpacity onPress={handleAddAddress}>
            <ThemedText className="text-blue-500 font-semibold">Add</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-4 pt-4">
          {isLoading ? (
            <ListSkeleton itemCount={4} renderItem={() => <MediaListRowSkeleton />} />
          ) : addresses.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <ThemedText className="text-center opacity-70 mb-4">
                No delivery addresses found.{"\n"}Add your first address to get
                started!
              </ThemedText>
              <TouchableOpacity
                onPress={handleAddAddress}
                className="bg-blue-500 px-6 py-3 rounded-lg"
              >
                <ThemedText className="text-white font-semibold">
                  Add Address
                </ThemedText>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={addresses}
              renderItem={renderAddressItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </View>

        {/* Add/Edit Address Modal */}
        <Modal
          visible={showAddModal}
          animationType="slide"
          presentationStyle="pageSheet"
          statusBarTranslucent
        >
          <SafeAreaView
            className="flex-1"
            edges={["top", "bottom"]}
            style={{ backgroundColor: colors.background }}
          >
            <KeyboardAvoidingView className="flex-1" behavior="padding">
              <ThemedView className="flex-1">
                {/* Modal Header */}
                <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
                  <TouchableOpacity
                    onPress={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                  >
                    <ThemedText className="text-blue-500">Cancel</ThemedText>
                  </TouchableOpacity>
                  <ThemedText type="subtitle">
                    {editingAddress ? "Edit Address" : "Add Address"}
                  </ThemedText>
                  <TouchableOpacity
                    onPress={handleSaveAddress}
                    disabled={isCreatingAddress || isUpdatingAddress}
                  >
                    <ThemedText className="text-blue-500 font-semibold">
                      {isCreatingAddress || isUpdatingAddress
                        ? "Saving..."
                        : "Save"}
                    </ThemedText>
                  </TouchableOpacity>
                </View>

                {/* Form */}
                <ScrollView className="flex-1 px-4 pt-6">
                  <View className="gap-y-4">
                    <View>
                      <ThemedText className="text-sm font-medium mb-2">
                        Address Name *
                      </ThemedText>
                      <TextInput
                        value={formData.address_name}
                        onChangeText={(text) =>
                          setFormData({ ...formData, address_name: text })
                        }
                        className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                        style={{
                          color: colors.text,
                          backgroundColor: colors.background,
                        }}
                        placeholder="e.g., Home, Dorm, Work"
                        placeholderTextColor={colors.text + "60"}
                      />
                      <ThemedText className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Short label for your reference, e.g. Home, Hostel,
                        Friend&apos;s place
                      </ThemedText>
                    </View>

                    <View>
                      <ThemedText className="text-sm font-medium mb-2">
                        Full Address *
                      </ThemedText>
                      <TextInput
                        value={formData.full_address}
                        onChangeText={(text) =>
                          setFormData({ ...formData, full_address: text })
                        }
                        className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-3 text-base"
                        style={{
                          color: colors.text,
                          backgroundColor: colors.background,
                        }}
                        placeholder="Enter complete address with landmarks"
                        placeholderTextColor={colors.text + "60"}
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                      />
                    </View>

                    <TouchableOpacity
                      onPress={() =>
                        setFormData({
                          ...formData,
                          is_default: !formData.is_default,
                        })
                      }
                      className="flex-row items-center py-3"
                    >
                      <View
                        className={`w-5 h-5 rounded border-2 mr-3 items-center justify-center ${
                          formData.is_default
                            ? "bg-blue-500 border-blue-500"
                            : "border-gray-400"
                        }`}
                      >
                        {formData.is_default && (
                          <ThemedText className="text-white text-xs">
                            ✓
                          </ThemedText>
                        )}
                      </View>
                      <ThemedText>Set as default address</ThemedText>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </ThemedView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}
