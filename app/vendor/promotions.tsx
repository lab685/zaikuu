import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { StatCardsSkeleton } from "@/components/ui/Skeleton/LayoutSkeletons";
import { ListSkeleton } from "@/components/ui/Skeleton/ListSkeletons";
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
import { Product } from "@/models/productsModels";
import { DealFormData } from "@/models/vendorModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { ProductSelectorModalComponent } from "@/components/ProductSelectorModal";
import { router } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "@/components/Common/AppKeyboardAvoidingView";
import { SafeAreaView } from "react-native-safe-area-context";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "15:30" -> "3:30 PM" */
function formatTime12(hhmm: string) {
  const h = parseInt(hhmm.slice(0, 2), 10);
  const m = hhmm.slice(3, 5);
  return `${h % 12 || 12}:${m} ${h >= 12 ? "PM" : "AM"}`;
}

function DatePickerField({
  label,
  value,
  onOpen,
}: {
  label: string;
  value: string;
  onOpen: () => void;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const display = value
    ? `${value.slice(8, 10)} ${MONTHS[Number(value.slice(5, 7)) - 1]} ${value.slice(0, 4)}${value.length > 10 ? ` ${formatTime12(value.slice(11, 16))}` : ""}`
    : "";
  return (
    <View className="flex-1">
      <ThemedText className="text-sm font-medium mb-2">{label}</ThemedText>
      <Pressable
        onPress={onOpen}
        className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-800"
      >
        <ThemedText
          style={{ color: display ? colors.text : colors.textSecondary }}
        >
          {display || "Select date & time"}
        </ThemedText>
      </Pressable>
    </View>
  );
}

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
    product_ids: [],
    special_prices: {},
    deal_title: "",
    deal_description: "",
    start_date: "",
    end_date: "",
  });

  const [datePickerField, setDatePickerField] = useState<
    "start_date" | "end_date" | null
  >(null);
  const [pickerMode, setPickerMode] = useState<"date" | "time" | null>(null);
  const [pickedDate, setPickedDate] = useState(new Date());
  const [dateError, setDateError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [showProductSelector, setShowProductSelector] = useState(false);

  const handleOpenDatePicker = (field: "start_date" | "end_date") => {
    const value = formData[field];
    setPickedDate(
      value && value.length >= 16
        ? new Date(`${value.slice(0, 10)}T${value.slice(11, 16)}`)
        : new Date()
    );
    setDatePickerField(field);
    setPickerMode("date");
  };

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (event.type === "dismissed" || !selected) {
      setPickerMode(null);
      return;
    }
    if (pickerMode === "date") {
      setPickedDate(
        (prev) =>
          new Date(
            selected.getFullYear(),
            selected.getMonth(),
            selected.getDate(),
            prev.getHours(),
            prev.getMinutes()
          )
      );
      setPickerMode("time");
      return;
    }
    const combined = new Date(
      pickedDate.getFullYear(),
      pickedDate.getMonth(),
      pickedDate.getDate(),
      selected.getHours(),
      selected.getMinutes()
    );
    setPickerMode(null);
    if (combined.getTime() < Date.now()) {
      setDateError("Date & time must be in the future");
      return;
    }
    const pad = (n: number) => String(n).padStart(2, "0");
    const iso = `${combined.getFullYear()}-${pad(combined.getMonth() + 1)}-${pad(combined.getDate())}T${pad(combined.getHours())}:${pad(combined.getMinutes())}:00`;
    if (datePickerField) {
      setFormData({ ...formData, [datePickerField]: iso });
      setDateError(null);
    }
    setDatePickerField(null);
  };

  const selectedProducts = useMemo(
    () =>
      formData.product_ids
        .map((id) => products?.find((p) => p.id === id))
        .filter((p): p is Product => !!p),
    [products, formData.product_ids]
  );

  // Campaign cards: product count + from-price; legacy rows keep the
  // single-product rendering off their embedded product.
  const dealRows = useMemo(
    () =>
      (deals ?? []).map((deal) => {
        const children = deal.deal_products ?? [];
        const campaignProducts = children
          .map((child) => child.product)
          .filter(
            (product): product is NonNullable<typeof product> => !!product
          );
        const isCampaign = deal.product_id == null && children.length > 0;
        return {
          deal,
          isCampaign,
          fromPrice: isCampaign
            ? Math.min(...children.map((child) => child.special_price))
            : deal.special_price,
          coverImage: isCampaign
            ? campaignProducts[0]?.product_images?.[0]
            : deal.product?.product_images?.[0],
          subtitle: isCampaign
            ? `${children.length} product${children.length === 1 ? "" : "s"}`
            : deal.product?.name,
        };
      }),
    [deals]
  );

  const handleSelectMany = (selected: Product[]) => {
    setFormData((prev) => {
      const special_prices: Record<string, string> = {};
      for (const product of selected) {
        special_prices[product.id] =
          prev.special_prices[product.id] ??
          String(product.discounted_price ?? product.price);
      }
      return {
        ...prev,
        product_ids: selected.map((p) => p.id),
        special_prices,
      };
    });
    setPriceError(null);
  };

  const resetForm = () => {
    setFormData({
      product_ids: [],
      special_prices: {},
      deal_title: "",
      deal_description: "",
      start_date: "",
      end_date: "",
    });
    setEditingDeal(null);
    setDateError(null);
    setPriceError(null);
  };

  /** Validates the per-product prices; returns them (in product_ids order)
   * or null with an inline error set. Blocks prices above the product's
   * own price (a deal can only lower, never raise). */
  const validatePrices = (): number[] | null => {
    if (formData.product_ids.length === 0) {
      showErrorToast("Error", "Please select at least one product");
      return null;
    }
    for (const id of formData.product_ids) {
      const product = products?.find((p) => p.id === id);
      const raw = formData.special_prices[id] ?? "";
      const value = parseFloat(raw);
      if (!raw || isNaN(value) || value <= 0) {
        setPriceError(
          `Please enter a valid special price for ${product?.name ?? "product"}`
        );
        return null;
      }
      if (product && value > product.price) {
        setPriceError(
          `Special price for ${product.name} cannot exceed ₹${product.price}`
        );
        return null;
      }
    }
    setPriceError(null);
    return formData.product_ids.map((id) =>
      parseFloat(formData.special_prices[id])
    );
  };

  const handleCreateDeal = async () => {
    if (!store) return;

    if (!formData.deal_title || !formData.start_date || !formData.end_date) {
      if (!formData.start_date || !formData.end_date) {
        setDateError("Start and end date/time are required");
      }
      showErrorToast("Error", "Please fill in all required fields");
      return;
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      setDateError("End date & time must be after start date & time");
      return;
    }

    const specialPrices = validatePrices();
    if (!specialPrices) return;

    try {
      await createDealMutation.mutateAsync({
        storeId: store.id,
        dealTitle: formData.deal_title,
        dealDescription: formData.deal_description || undefined,
        // Naive local string → real instant; Postgres reads bare timestamps as UTC
        startDate: new Date(formData.start_date).toISOString(),
        endDate: new Date(formData.end_date).toISOString(),
        productIds: formData.product_ids,
        specialPrices,
      });
      showSuccessToast("Success", "Deal created successfully");
      setShowCreateModal(false);
      resetForm();
    } catch {
      showErrorToast("Error", "Failed to create deal");
    }
  };

  const handleUpdateDeal = async () => {
    if (!editingDeal) return;

    if (!formData.start_date || !formData.end_date) {
      setDateError("Start and end date/time are required");
      return;
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      setDateError("End date & time must be after start date & time");
      return;
    }

    const specialPrices = validatePrices();
    if (!specialPrices) return;

    const round2 = (n: number) => Math.round(n * 100) / 100;

    try {
      await updateDealMutation.mutateAsync({
        dealId: editingDeal.id,
        data: {
          deal_title: formData.deal_title,
          deal_description: formData.deal_description,
          original_price: round2(
            selectedProducts.reduce((sum, p) => sum + p.price, 0)
          ),
          special_price: round2(specialPrices.reduce((sum, p) => sum + p, 0)),
          start_date: new Date(formData.start_date).toISOString(),
          end_date: new Date(formData.end_date).toISOString(),
          product_ids: formData.product_ids,
          special_prices: specialPrices,
        },
      });
      showSuccessToast("Success", "Deal updated successfully");
      setShowCreateModal(false);
      resetForm();
    } catch {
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
          } catch {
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
    } catch {
      showErrorToast("Error", "Failed to update deal status");
    }
  };

  const openEditModal = (deal: any) => {
    setEditingDeal(deal);
    const children: any[] = deal.deal_products ?? [];
    const ids: string[] = children.length
      ? children
          .map((child) => child.product?.id)
          .filter((id): id is string => !!id)
      : deal.product_id
        ? [deal.product_id]
        : [];
    const special_prices: Record<string, string> = {};
    for (const child of children) {
      if (child.product?.id) {
        special_prices[child.product.id] = String(child.special_price);
      }
    }
    // Legacy rows without children fall back to the deal's single product
    if (ids.length > 0 && Object.keys(special_prices).length === 0) {
      special_prices[deal.product_id] = deal.special_price.toString();
    }
    setFormData({
      product_ids: ids,
      special_prices,
      deal_title: deal.deal_title,
      deal_description: deal.deal_description || "",
      start_date: toLocalInputValue(deal.start_date),
      end_date: toLocalInputValue(deal.end_date),
    });
    setPriceError(null);
    setShowCreateModal(true);
  };

  /** DB timestamptz (ISO w/ offset) → naive-local "YYYY-MM-DDTHH:mm:ss"
   * for the form inputs, so editing preserves the picked wall-clock time. */
  const toLocalInputValue = (isoString: string) => {
    const d = new Date(isoString);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price: number) => {
    return `₹${price.toFixed(2)}`;
  };

  if (store === undefined) {
    return (
      <ThemedView className="flex-1">
        <ScrollView className="flex-1 p-4">
          <View className="mb-4 rounded-lg border border-yellow-400 bg-yellow-100 px-4 py-3 dark:bg-yellow-900/30">
            <ThemedText className="text-center font-semibold text-yellow-800 dark:text-yellow-200">
              This feature is currently in development
            </ThemedText>
          </View>

          {/* Header */}
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <ThemedText className="text-xl font-bold">
                Promotions & Deals
              </ThemedText>
              <ThemedText className="text-gray-600 dark:text-gray-400">
                Create special offers for students
              </ThemedText>
            </View>
            <Pressable
              onPress={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-lg flex-row items-center"
              style={{ backgroundColor: colors.primary }}
            >
              <Ionicons name="add" size={20} color="white" />
              <ThemedText className="text-white font-semibold ml-1">
                New Deal
              </ThemedText>
            </Pressable>
          </View>

          <StatCardsSkeleton count={2} />
          <View className="mt-6">
            <ListSkeleton
              itemCount={3}
              renderItem={() => (
                <View className="rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-4">
                  <View className="flex-row items-start gap-x-3">
                    <Shimmer width={64} height={64} borderRadius={8} />
                    <View className="flex-1 gap-2">
                      <Shimmer width="70%" height={16} />
                      <Shimmer width="40%" height={14} />
                      <Shimmer width="90%" height={12} />
                    </View>
                  </View>
                </View>
              )}
            />
          </View>
        </ScrollView>
      </ThemedView>
    );
  }

  if (store === null) {
    return (
      <ThemedView className="flex-1 justify-center items-center p-4">
        <Ionicons
          name="storefront-outline"
          size={64}
          color={colors.textSecondary}
          style={{ opacity: 0.4 }}
          className="mb-4"
        />
        <ThemedText className="text-lg font-semibold mb-2 text-center">
          Store Setup Required
        </ThemedText>
        <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-6">
          Please complete your store setup first before creating promotions.
        </ThemedText>
        <TouchableOpacity
          onPress={() => router.push("/vendor/store-info")}
          className="px-6 py-3 rounded-lg"
          style={{ backgroundColor: colors.primary }}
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
        <View className="mb-4 rounded-lg border border-yellow-400 bg-yellow-100 px-4 py-3 dark:bg-yellow-900/30">
          <ThemedText className="text-center font-semibold text-yellow-800 dark:text-yellow-200">
            This feature is currently in development
          </ThemedText>
        </View>

        {/* Stats Cards */}
        {dealStats && (
          <View className="flex-row gap-x-3 mb-6">
            <View
              className="flex-1 p-4 rounded-lg"
              style={{ backgroundColor: colors.primary + "15" }}
            >
              <ThemedText
                className="text-2xl font-bold"
                style={{ color: colors.primary }}
              >
                {dealStats.active_deals}
              </ThemedText>
              <ThemedText className="text-sm opacity-70">
                Active Deals
              </ThemedText>
            </View>
            <View
              className="flex-1 p-4 rounded-lg"
              style={{ backgroundColor: colors.success + "15" }}
            >
              <ThemedText
                className="text-2xl font-bold"
                style={{ color: colors.success }}
              >
                {formatPrice(dealStats.total_savings_offered)}
              </ThemedText>
              <ThemedText className="text-sm opacity-70">
                Total Savings
              </ThemedText>
            </View>
          </View>
        )}

        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <ThemedText className="text-xl font-bold">
              Promotions & Deals
            </ThemedText>
            <ThemedText className="text-gray-600 dark:text-gray-400">
              Create special offers for students
            </ThemedText>
          </View>
          <Pressable
            onPress={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-lg flex-row items-center"
            style={{ backgroundColor: colors.primary }}
          >
            <Ionicons name="add" size={20} color="white" />
            <ThemedText className="text-white font-semibold ml-1">
              New Deal
            </ThemedText>
          </Pressable>
        </View>

        {/* Deals List */}
        {dealsLoading ? (
          <ListSkeleton
            itemCount={3}
            renderItem={() => (
              <View className="rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-4">
                <View className="flex-row items-start gap-x-3">
                  <Shimmer width={64} height={64} borderRadius={8} />
                  <View className="flex-1 gap-2">
                    <Shimmer width="70%" height={16} />
                    <Shimmer width="40%" height={14} />
                    <Shimmer width="90%" height={12} />
                  </View>
                </View>
              </View>
            )}
          />
        ) : deals && deals.length > 0 ? (
          <View className="gap-y-4">
            {dealRows.map(
              ({ deal, isCampaign, fromPrice, coverImage, subtitle }) => (
                <View
                  key={deal.id}
                  className="rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-start gap-x-3">
                    {coverImage ? (
                      <Image
                        source={{ uri: coverImage }}
                        style={{ width: 64, height: 64, borderRadius: 8 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        className="items-center justify-center rounded-lg"
                        style={{
                          width: 64,
                          height: 64,
                          backgroundColor: colors.border,
                        }}
                      >
                        <Ionicons
                          name="image-outline"
                          size={24}
                          color={colors.textSecondary}
                        />
                      </View>
                    )}
                    <View className="flex-1">
                      <View className="flex-row justify-between items-start mb-2">
                        <View className="flex-1">
                          <ThemedText className="font-semibold text-lg">
                            {deal.deal_title}
                          </ThemedText>
                          <ThemedText className="text-gray-600 dark:text-gray-400 text-sm">
                            {subtitle}
                          </ThemedText>
                        </View>
                        <Switch
                          value={deal.is_active}
                          onValueChange={() =>
                            handleToggleDeal(deal.id, deal.is_active)
                          }
                          disabled={toggleDealMutation.isPending}
                        />
                      </View>

                      <View className="flex-row flex-wrap items-center gap-x-4 mb-2">
                        <View className="flex-row items-center">
                          <ThemedText
                            className="text-lg font-bold"
                            style={{ color: colors.success }}
                          >
                            {isCampaign
                              ? `from ${formatPrice(fromPrice)}`
                              : formatPrice(deal.special_price)}
                          </ThemedText>
                          <ThemedText className="text-gray-500 line-through ml-2">
                            {formatPrice(deal.original_price)}
                          </ThemedText>
                        </View>
                        <View
                          className="px-2 py-1 rounded"
                          style={{ backgroundColor: colors.error + "20" }}
                        >
                          <ThemedText
                            className="text-xs font-semibold"
                            style={{ color: colors.error }}
                          >
                            {deal.discount_percentage}% OFF
                          </ThemedText>
                        </View>
                      </View>

                      {deal.deal_description && (
                        <ThemedText className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                          {deal.deal_description}
                        </ThemedText>
                      )}

                      <ThemedText className="text-xs text-gray-500 mb-3">
                        Valid: {formatDateTime(deal.start_date)} -{" "}
                        {formatDateTime(deal.end_date)}
                      </ThemedText>

                      <View className="flex-row gap-x-2">
                        <Pressable
                          onPress={() => openEditModal(deal)}
                          className="px-3 py-1 rounded-lg flex-row items-center"
                          style={{ backgroundColor: colors.primary + "15" }}
                        >
                          <Ionicons
                            name="pencil"
                            size={14}
                            color={colors.primary}
                          />
                          <ThemedText
                            className="text-sm ml-1"
                            style={{ color: colors.primary }}
                          >
                            Edit
                          </ThemedText>
                        </Pressable>
                        <Pressable
                          onPress={() => handleDeleteDeal(deal.id)}
                          className="px-3 py-1 rounded-lg flex-row items-center"
                          style={{ backgroundColor: colors.error + "15" }}
                        >
                          <Ionicons
                            name="trash"
                            size={14}
                            color={colors.error}
                          />
                          <ThemedText
                            className="text-sm ml-1"
                            style={{ color: colors.error }}
                          >
                            Delete
                          </ThemedText>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              )
            )}
          </View>
        ) : (
          <View className="flex-1 justify-center items-center py-12">
            <Ionicons
              name="pricetag-outline"
              size={64}
              color={colors.textSecondary}
              style={{ opacity: 0.4 }}
            />
            <ThemedText className="text-lg font-semibold mb-2">
              No Deals Created Yet
            </ThemedText>
            <ThemedText className="text-gray-600 dark:text-gray-400 text-center mb-4">
              Create your first promotional deal to attract more students
            </ThemedText>
            <Pressable
              onPress={() => setShowCreateModal(true)}
              className="px-6 py-3 rounded-lg"
              style={{ backgroundColor: colors.primary }}
            >
              <ThemedText className="text-white font-semibold">
                Create Your First Deal
              </ThemedText>
            </Pressable>
          </View>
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
          <KeyboardAvoidingView className="flex-1" behavior="padding">
            <View className="flex-1 p-4">
              <View className="flex-row justify-between items-center mb-6">
                <ThemedText className="text-xl font-bold">
                  {editingDeal ? "Edit Deal" : "Create New Deal"}
                </ThemedText>
                <Pressable
                  onPress={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                >
                  <Ionicons name="close" size={24} color={colors.text} />
                </Pressable>
              </View>

              <ScrollView className="flex-1">
                {/* Product Selection */}
                <View className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Select Products *
                  </ThemedText>
                  <Pressable
                    onPress={() => setShowProductSelector(true)}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 flex-row items-center"
                  >
                    <ThemedText
                      className="flex-1"
                      style={{
                        color: formData.product_ids.length
                          ? colors.text
                          : colors.textSecondary,
                      }}
                    >
                      {formData.product_ids.length
                        ? `${formData.product_ids.length} product${formData.product_ids.length === 1 ? "" : "s"} selected`
                        : "Tap to select products"}
                    </ThemedText>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                </View>

                {/* Deal Title */}
                <View className="mb-4">
                  <ThemedText className="text-sm font-medium mb-2">
                    Deal Name (e.g., Diwali Special) *
                  </ThemedText>
                  <TextInput
                    value={formData.deal_title}
                    onChangeText={(text) =>
                      setFormData({ ...formData, deal_title: text })
                    }
                    placeholder="e.g., Student Special - 20% Off"
                    className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                  />
                </View>

                {/* Deal Description */}
                <View className="mb-4">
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
                </View>

                {/* Per-product Special Prices */}
                {selectedProducts.map((product) => (
                  <View key={product.id} className="mb-4">
                    <ThemedText className="text-sm font-medium mb-2">
                      Special Price for {product.name} *
                    </ThemedText>
                    <TextInput
                      value={formData.special_prices[product.id] ?? ""}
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
                        setFormData({
                          ...formData,
                          special_prices: {
                            ...formData.special_prices,
                            [product.id]: text,
                          },
                        });
                      }}
                      placeholder="Enter discounted price"
                      keyboardType="numeric"
                      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-gray-900 dark:text-white"
                    />
                  </View>
                ))}
                {priceError && (
                  <ThemedText
                    className="text-xs mb-4"
                    style={{ color: colors.error }}
                  >
                    {priceError}
                  </ThemedText>
                )}

                {/* Date Range */}
                <View className="flex-row gap-x-3 mb-6">
                  <DatePickerField
                    label="Start Date *"
                    value={formData.start_date}
                    onOpen={() => handleOpenDatePicker("start_date")}
                  />
                  <DatePickerField
                    label="End Date *"
                    value={formData.end_date}
                    onOpen={() => handleOpenDatePicker("end_date")}
                  />
                </View>
                {dateError && (
                  <ThemedText
                    className="text-xs mb-4"
                    style={{ color: colors.error }}
                  >
                    {dateError}
                  </ThemedText>
                )}
                {pickerMode && datePickerField && (
                  <DateTimePicker
                    value={pickedDate}
                    mode={pickerMode}
                    minimumDate={pickerMode === "date" ? new Date() : undefined}
                    is24Hour={false}
                    onChange={handlePickerChange}
                  />
                )}
              </ScrollView>

              {/* Action Buttons */}
              <View className="flex-row gap-x-3 mt-4">
                <Pressable
                  onPress={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="flex-1 py-3 rounded-lg"
                  style={{ backgroundColor: colors.border }}
                >
                  <ThemedText className="font-semibold text-center">
                    Cancel
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={editingDeal ? handleUpdateDeal : handleCreateDeal}
                  className="flex-1 py-3 rounded-lg"
                  disabled={
                    createDealMutation.isPending || updateDealMutation.isPending
                  }
                  style={{ backgroundColor: colors.primary }}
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
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <ProductSelectorModalComponent
        visible={showProductSelector}
        products={products ?? []}
        multiSelect
        selectedIds={formData.product_ids}
        onSelectMany={handleSelectMany}
        onClose={() => setShowProductSelector(false)}
      />
    </ThemedView>
  );
}
