import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useCurrentUser } from "@/hooks";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  useCreateDeal,
  useDealStats,
  useDeleteDeal,
  useStoreDeals,
  useToggleDealStatus,
  useUpdateDeal,
} from "@/hooks/useDeals";
import { useProducts } from "@/hooks/useProducts";
import { useStoreByUser } from "@/hooks/useStores";
import { DealFormData } from "@/models/vendorModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PromotionsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const { data } = useCurrentUser();
  const user = data?.user;
  const { data: store } = useStoreByUser(user?.user_id || "");
  const { data: deals, isLoading: dealsLoading } = useStoreDeals(
    store?.id || ""
  );
  const { data: products } = useProducts({ store_id: store?.id });
  const { data: dealStats } = useDealStats(store?.id || "");

  const createDealMutation = useCreateDeal();
  const updateDealMutation = useUpdateDeal();
  const deleteDealMutation = useDeleteDeal();
  const toggleDealMutation = useToggleDealStatus();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState<any>(null);
  const priceToastAtRef = useRef(0);
  const [formData, setFormData] = useState<DealFormData>({
    product_id: "",
    deal_title: "",
    deal_description: "",
    special_price: "",
    start_date: "",
    end_date: "",
  });

  const resetForm = () => {
    setFormData({
      product_id: "",
      deal_title: "",
      deal_description: "",
      special_price: "",
      start_date: "",
      end_date: "",
    });
    setEditingDeal(null);
  };

  const handleCreateDeal = async () => {
    if (!store) return;

    if (
      !formData.product_id ||
      !formData.deal_title ||
      !formData.special_price
    ) {
      showErrorToast("Error", "Please fill in all required fields");
      return;
    }

    const specialPrice = parseFloat(formData.special_price);
    if (isNaN(specialPrice) || specialPrice <= 0) {
      showErrorToast("Error", "Please enter a valid special price");
      return;
    }

    try {
      await createDealMutation.mutateAsync({
        storeId: store.id,
        data: {
          product_id: formData.product_id,
          deal_title: formData.deal_title,
          deal_description: formData.deal_description,
          special_price: specialPrice,
          start_date: formData.start_date || new Date().toISOString(),
          end_date:
            formData.end_date ||
            new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
      });
      showSuccessToast("Success", "Deal created successfully");
      setShowCreateModal(false);
      resetForm();
    } catch (error) {
      showErrorToast("Error", "Failed to create deal");
    }
  };

  const handleUpdateDeal = async () => {
    if (!editingDeal) return;

    try {
      await updateDealMutation.mutateAsync({
        dealId: editingDeal.id,
        data: {
          deal_title: formData.deal_title,
          deal_description: formData.deal_description,
          special_price: parseFloat(formData.special_price),
          start_date: formData.start_date,
          end_date: formData.end_date,
        },
      });
      showSuccessToast("Success", "Deal updated successfully");
      setShowCreateModal(false);
      resetForm();
    } catch (error) {
      showErrorToast("Error", "Failed to update deal");
    }
  };

  const handleDeleteDeal = (dealId: string) => {
    Alert.alert("Delete Deal", "Are you sure you want to delete this deal?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDealMutation.mutateAsync({
              dealId,
              storeId: store!.id,
            });
            showSuccessToast("Success", "Deal deleted successfully");
          } catch (error) {
            showErrorToast("Error", "Failed to delete deal");
          }
        },
      },
    ]);
  };

  const handleToggleDeal = async (dealId: string, currentStatus: boolean) => {
    try {
      await toggleDealMutation.mutateAsync({
        dealId,
        isActive: !currentStatus,
      });
      showSuccessToast(
        "Success",
        `Deal ${!currentStatus ? "activated" : "deactivated"} successfully`
      );
    } catch (error) {
      showErrorToast("Error", "Failed to update deal status");
    }
  };

  const openEditModal = (deal: any) => {
    setEditingDeal(deal);
    setFormData({
      product_id: deal.product_id,
      deal_title: deal.deal_title,
      deal_description: deal.deal_description || "",
      special_price: deal.special_price.toString(),
      start_date: deal.start_date.split("T")[0],
      end_date: deal.end_date.split("T")[0],
    });
    setShowCreateModal(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(2)}`;
  };

  if (store === undefined) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (store === null) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons
          name="storefront-outline"
          size={64}
          className="text-gray-400 dark:text-gray-500 mb-4"
        />
        <ThemedText className="text-lg font-semibold mb-2 text-center">
          Store Setup Required
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-6">
          Please complete your store setup first before creating promotions.
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/vendor/store-info")}
          className="bg-orange-500 px-6 py-3 rounded-lg"
          activeOpacity={0.8}
        >
          <ThemedText className="text-white font-semibold text-center">
            Setup Store Now
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      <ScrollView className="flex-1 p-4">
        {/* Stats Cards */}
        {dealStats && (
          <ThemedView className="flex-row gap-x-3 mb-6">
            <ThemedView className="flex-1 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <ThemedText className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {dealStats.active_deals}
              </ThemedText>
              <ThemedText className="text-blue-800 dark:text-blue-200 text-sm">
                Active Deals
              </ThemedText>
            </ThemedView>
            <ThemedView className="flex-1 bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <ThemedText className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatPrice(dealStats.total_savings_offered)}
              </ThemedText>
              <ThemedText className="text-green-800 dark:text-green-200 text-sm">
                Total Savings
              </ThemedText>
            </ThemedView>
          </ThemedView>
        )}

        {/* Header */}
        <ThemedView className="flex-row justify-between items-center mb-6">
          <ThemedView>
            <ThemedText className="text-xl font-bold">
              Promotions & Deals
            </ThemedText>
            <ThemedText className="text-gray-600 dark:text-gray-400">
              Create special offers for students
            </ThemedText>
          </ThemedView>
          <Pressable
            onPress={() => setShowCreateModal(true)}
            className="bg-blue-500 px-4 py-2 rounded-lg flex-row items-center"
          >
            <Ionicons name="add" size={20} color="white" />
            <ThemedText className="text-white font-semibold ml-1">
              New Deal
            </ThemedText>
          </Pressable>
        </ThemedView>

        {/* Deals List */}
        {dealsLoading ? (
          <ThemedView className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" />
            <ThemedText className="mt-4">Loading deals...</ThemedText>
          </ThemedView>
        ) : deals && deals.length > 0 ? (
          <ThemedView className="gap-y-4">
            {deals.map((deal) => (
              <ThemedView
                key={deal.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <ThemedView className="flex-row items-start gap-x-3">
                  {deal.product.product_images?.[0] && (
                    <Image
                      source={{ uri: deal.product.product_images[0] }}
                      className="w-16 h-16 rounded-lg"
                      resizeMode="cover"
                    />
                  )}
                  <ThemedView className="flex-1">
                    <ThemedView className="flex-row justify-between items-start mb-2">
                      <ThemedView className="flex-1">
                        <ThemedText className="font-semibold text-lg">
                          {deal.deal_title}
                        </ThemedText>
                        <ThemedText className="text-gray-600 dark:text-gray-400 text-sm">
                          {deal.product.name}
                        </ThemedText>
                      </ThemedView>
                      <Switch
                        value={deal.is_active}
                        onValueChange={() =>
                          handleToggleDeal(deal.id, deal.is_active)
                        }
                        disabled={toggleDealMutation.isPending}
                      />
                    </ThemedView>

                    <ThemedView className="flex-row items-center gap-x-4 mb-2">
                      <ThemedView className="flex-row items-center">
                        <ThemedText className="text-lg font-bold text-green-600 dark:text-green-400">
                          {formatPrice(deal.special_price)}
                        </ThemedText>
                        <ThemedText className="text-gray-500 line-through ml-2">
                          {formatPrice(deal.original_price)}
                        </ThemedText>
                      </ThemedView>
                      <ThemedView className="bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded">
                        <ThemedText className="text-red-600 dark:text-red-400 text-xs font-semibold">
                          {deal.discount_percentage}% OFF
                        </ThemedText>
                      </ThemedView>
                    </ThemedView>

                    {deal.deal_description && (
                      <ThemedText className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                        {deal.deal_description}
                      </ThemedText>
                    )}

                    <ThemedText className="text-xs text-gray-500 mb-3">
                      Valid: {formatDate(deal.start_date)} -{" "}
                      {formatDate(deal.end_date)}
                    </ThemedText>

                    <ThemedView className="flex-row gap-x-2">
                      <Pressable
                        onPress={() => openEditModal(deal)}
                        className="bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-lg flex-row items-center"
                      >
                        <Ionicons
                          name="pencil"
                          size={14}
                          className="text-blue-600 dark:text-blue-400"
                        />
                        <ThemedText className="text-blue-600 dark:text-blue-400 text-sm ml-1">
                          Edit
                        </ThemedText>
                      </Pressable>
                      <Pressable
                        onPress={() => handleDeleteDeal(deal.id)}
                        className="bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-lg flex-row items-center"
                      >
                        <Ionicons
                          name="trash"
                          size={14}
                          className="text-red-600 dark:text-red-400"
                        />
                        <ThemedText className="text-red-600 dark:text-red-400 text-sm ml-1">
                          Delete
                        </ThemedText>
                      </Pressable>
                    </ThemedView>
                  </ThemedView>
                </ThemedView>
              </ThemedView>
            ))}
          </ThemedView>
        ) : (
          <ThemedView className="flex-1 justify-center items-center py-12">
            <Ionicons
              name="pricetag-outline"
              size={64}
              className="text-gray-400 dark:text-gray-500 mb-4"
            />
            <ThemedText className="text-lg font-semibold mb-2">
              No Deals Created Yet
            </ThemedText>
            <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-4">
              Create your first promotional deal to attract more students
            </ThemedText>
            <Pressable
              onPress={() => setShowCreateModal(true)}
              className="bg-blue-500 px-6 py-3 rounded-lg"
            >
              <ThemedText className="text-white font-semibold">
                Create Your First Deal
              </ThemedText>
            </Pressable>
          </ThemedView>
        )}
      </ScrollView>

      {/* Create/Edit Deal Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        statusBarTranslucent
      >
        <SafeAreaView
          className="flex-1"
          edges={["top", "bottom"]}
          style={{ backgroundColor: colors.background }}
        >
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <ThemedView className="flex-1 p-4">
              <ThemedView className="flex-row justify-between items-center mb-6">
                <ThemedText className="text-xl font-bold">
                  {editingDeal ? "Edit Deal" : "Create New Deal"}
                </ThemedText>
                <Pressable
                  onPress={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                >
                  <Ionicons name="close" size={24} />
                </Pressable>
              </ThemedView>

              <ScrollView className="flex-1">
                {/* Product Selection */}
                <ThemedView className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Select Product *
                  </ThemedText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {products?.map((product) => (
                      <Pressable
                        key={product.id}
                        onPress={() =>
                          setFormData({ ...formData, product_id: product.id })
                        }
                        className={`mr-3 p-3 rounded-lg border-2 ${
                          formData.product_id === product.id
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {product.product_images?.[0] && (
                          <Image
                            source={{ uri: product.product_images[0] }}
                            className="w-16 h-16 rounded-lg mb-2"
                            resizeMode="cover"
                          />
                        )}
                        <ThemedText className="text-sm font-medium text-center">
                          {product.name}
                        </ThemedText>
                        <ThemedText className="text-xs text-gray-500 text-center">
                          {formatPrice(product.price)}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </ScrollView>
                </ThemedView>

                {/* Deal Title */}
                <ThemedView className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Deal Title *
                  </ThemedText>
                  <TextInput
                    value={formData.deal_title}
                    onChangeText={(text) =>
                      setFormData({ ...formData, deal_title: text })
                    }
                    placeholder="e.g., Student Special - 20% Off"
                    className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                  />
                </ThemedView>

                {/* Deal Description */}
                <ThemedView className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Description
                  </ThemedText>
                  <TextInput
                    value={formData.deal_description}
                    onChangeText={(text) =>
                      setFormData({ ...formData, deal_description: text })
                    }
                    placeholder="Describe your special offer"
                    multiline
                    numberOfLines={3}
                    className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                  />
                </ThemedView>

                {/* Special Price */}
                <ThemedView className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Special Price *
                  </ThemedText>
                  <TextInput
                    value={formData.special_price}
                    onChangeText={(text) => {
                      if (!/^\d{0,6}(\.\d{0,2})?$/.test(text)) {
                        const now = Date.now();
                        if (now - priceToastAtRef.current > 3000) {
                          priceToastAtRef.current = now;
                          showErrorToast(
                            "Price Limit",
                            "Max price is ₹999,999.99"
                          );
                        }
                        return;
                      }
                      setFormData({ ...formData, special_price: text });
                    }}
                    placeholder="Enter discounted price"
                    keyboardType="numeric"
                    className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                  />
                </ThemedView>

                {/* Date Range */}
                <ThemedView className="flex-row gap-x-3 mb-6">
                  <ThemedView className="flex-1">
                    <ThemedText className="text-sm font-medium mb-2">
                      Start Date
                    </ThemedText>
                    <TextInput
                      value={formData.start_date}
                      onChangeText={(text) =>
                        setFormData({ ...formData, start_date: text })
                      }
                      placeholder="YYYY-MM-DD"
                      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                    />
                  </ThemedView>
                  <ThemedView className="flex-1">
                    <ThemedText className="text-sm font-medium mb-2">
                      End Date
                    </ThemedText>
                    <TextInput
                      value={formData.end_date}
                      onChangeText={(text) =>
                        setFormData({ ...formData, end_date: text })
                      }
                      placeholder="YYYY-MM-DD"
                      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                    />
                  </ThemedView>
                </ThemedView>
              </ScrollView>

              {/* Action Buttons */}
              <ThemedView className="flex-row gap-x-3 mt-4">
                <Pressable
                  onPress={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-500 py-3 rounded-lg"
                >
                  <ThemedText className="text-white font-semibold text-center">
                    Cancel
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={editingDeal ? handleUpdateDeal : handleCreateDeal}
                  className="flex-1 bg-blue-500 py-3 rounded-lg"
                  disabled={
                    createDealMutation.isPending || updateDealMutation.isPending
                  }
                >
                  {createDealMutation.isPending ||
                  updateDealMutation.isPending ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <ThemedText className="text-white font-semibold text-center">
                      {editingDeal ? "Update Deal" : "Create Deal"}
                    </ThemedText>
                  )}
                </Pressable>
              </ThemedView>
            </ThemedView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </ThemedView>
  );
}
