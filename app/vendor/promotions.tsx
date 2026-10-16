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
import { DealFormData } from "@/models/vendorModels";
import { showErrorToast, showSuccessToast } from "@/utils/toastUtils";
import { Ionicons } from "@expo/vector-icons";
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

function DatePickerModal({
  visible,
  initialDate,
  onConfirm,
  onClose,
  title,
}: {
  visible: boolean;
  initialDate: string;
  onConfirm: (date: string) => void;
  onClose: () => void;
  title: string;
}) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  // State for date and time selection (hour stored as 0-23, shown as 12h + AM/PM)
  const [year, setYear] = useState(() =>
    initialDate ? parseInt(initialDate.slice(0, 4)) : new Date().getFullYear()
  );
  const [month, setMonth] = useState(() =>
    initialDate ? parseInt(initialDate.slice(5, 7)) - 1 : new Date().getMonth()
  );
  const [day, setDay] = useState(() =>
    initialDate ? parseInt(initialDate.slice(8, 10)) : new Date().getDate()
  );
  const [hour24, setHour24] = useState(() =>
    initialDate && initialDate.length > 10
      ? parseInt(initialDate.slice(11, 13))
      : new Date().getHours()
  );
  const [minute, setMinute] = useState(() =>
    initialDate && initialDate.length > 10
      ? parseInt(initialDate.slice(14, 16))
      : new Date().getMinutes()
  );

  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

  // Past date check
  const isPastDate = (y: number, m: number, d: number) =>
    y < todayY ||
    (y === todayY && m < todayM) ||
    (y === todayY && m === todayM && d < todayD);

  // Years array (current year and neighbors; past years disabled)
  const years = useMemo(() => {
    const curr = new Date().getFullYear();
    return Array.from({ length: 7 }, (_, i) => curr - 1 + i);
  }, []);

  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

  // Changing year/month clamps the day so it stays a valid calendar day
  const changeYear = (y: number) => {
    setYear(y);
    setDay((d) => Math.min(d, daysInMonth(y, month)));
  };
  const changeMonth = (m: number) => {
    setMonth(m);
    setDay((d) => Math.min(d, daysInMonth(year, m)));
  };

  // Days array
  const days = useMemo(
    () => Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1),
    [year, month]
  );

  const hours12 = useMemo(
    () => Array.from({ length: 12 }, (_, i) => i + 1),
    []
  );
  const minutes = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);
  const meridiem = hour24 >= 12 ? "PM" : "AM";

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        {/* Backdrop is a sibling behind the sheet so sheet ScrollViews keep their gestures */}
        <Pressable
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
          onPress={onClose}
        />
        <View
          style={{
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            padding: 20,
            backgroundColor: colors.surface,
          }}
        >
          <View className="flex-row justify-between items-center mb-4">
            <ThemedText type="subtitle">{title}</ThemedText>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View className="flex-row gap-3 mb-4" style={{ height: 180 }}>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">Year</ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {years.map((y) => {
                  const past = y < todayY;
                  return (
                    <TouchableOpacity
                      key={y}
                      onPress={() => !past && changeYear(y)}
                      disabled={past}
                      className="py-2 items-center"
                      style={{
                        backgroundColor:
                          y === year && !past ? colors.primary : "transparent",
                        opacity: past ? 0.3 : 1,
                      }}
                    >
                      <ThemedText
                        style={{
                          color: y === year && !past ? "#fff" : colors.text,
                        }}
                      >
                        {y}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">Month</ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {MONTHS.map((m, i) => {
                  const past = year === todayY && i < todayM;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => !past && changeMonth(i)}
                      disabled={past}
                      className="py-2 items-center"
                      style={{
                        backgroundColor:
                          i === month && !past ? colors.primary : "transparent",
                        opacity: past ? 0.3 : 1,
                      }}
                    >
                      <ThemedText
                        style={{
                          color: i === month && !past ? "#fff" : colors.text,
                        }}
                      >
                        {m}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">Day</ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {days.map((d) => {
                  const past = isPastDate(year, month, d);
                  return (
                    <TouchableOpacity
                      key={d}
                      onPress={() => !past && setDay(d)}
                      disabled={past}
                      className="py-2 items-center"
                      style={{
                        backgroundColor:
                          d === day && !past ? colors.primary : "transparent",
                        opacity: past ? 0.3 : 1,
                      }}
                    >
                      <ThemedText
                        style={{
                          color: d === day && !past ? "#fff" : colors.text,
                        }}
                      >
                        {d}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          <View className="flex-row gap-3 mb-4" style={{ height: 120 }}>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">Hour</ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {hours12.map((h12) => {
                  const active = (hour24 % 12 || 12) === h12;
                  return (
                    <TouchableOpacity
                      key={h12}
                      onPress={() =>
                        setHour24((h12 % 12) + (hour24 >= 12 ? 12 : 0))
                      }
                      className="py-1.5 items-center"
                      style={{
                        backgroundColor: active
                          ? colors.primary
                          : "transparent",
                      }}
                    >
                      <ThemedText
                        className="text-sm"
                        style={{ color: active ? "#fff" : colors.text }}
                      >
                        {String(h12).padStart(2, "0")}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">AM/PM</ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {(["AM", "PM"] as const).map((mp) => (
                  <TouchableOpacity
                    key={mp}
                    onPress={() =>
                      setHour24((hour24 % 12) + (mp === "PM" ? 12 : 0))
                    }
                    className="py-1.5 items-center"
                    style={{
                      backgroundColor:
                        meridiem === mp ? colors.primary : "transparent",
                    }}
                  >
                    <ThemedText
                      className="text-sm"
                      style={{ color: meridiem === mp ? "#fff" : colors.text }}
                    >
                      {mp}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View className="flex-1">
              <ThemedText className="text-xs opacity-60 mb-1">
                Minute
              </ThemedText>
              <ScrollView className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg">
                {minutes.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMinute(m)}
                    className="py-1.5 items-center"
                    style={{
                      backgroundColor:
                        m === minute ? colors.primary : "transparent",
                    }}
                  >
                    <ThemedText
                      className="text-sm"
                      style={{ color: m === minute ? "#fff" : colors.text }}
                    >
                      {String(m).padStart(2, "0")}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <Pressable
            onPress={() => {
              if (
                new Date(year, month, day, hour24, minute).getTime() <
                Date.now()
              ) {
                showErrorToast(
                  "Invalid Date",
                  "Please select a date and time in the future"
                );
                return;
              }
              const mm = String(month + 1).padStart(2, "0");
              const dd = String(day).padStart(2, "0");
              const hh = String(hour24).padStart(2, "0");
              const mi = String(minute).padStart(2, "0");
              onConfirm(`${year}-${mm}-${dd}T${hh}:${mi}:00`);
              onClose();
            }}
            className="py-3 rounded-lg items-center"
            style={{ backgroundColor: colors.primary }}
          >
            <ThemedText className="text-white font-semibold">
              Confirm Date
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </Modal>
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
    product_id: "",
    deal_title: "",
    deal_description: "",
    special_price: "",
    start_date: "",
    end_date: "",
  });

  const [datePickerField, setDatePickerField] = useState<
    "start_date" | "end_date" | null
  >(null);
  const [showProductSelector, setShowProductSelector] = useState(false);

  const selectedProduct = useMemo(
    () => products?.find((p) => p.id === formData.product_id),
    [products, formData.product_id]
  );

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
    } catch {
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
            {deals.map((deal) => (
              <View
                key={deal.id}
                className="rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                style={{ backgroundColor: colors.surface }}
              >
                <View className="flex-row items-start gap-x-3">
                  {deal.product.product_images?.[0] ? (
                    <Image
                      source={{ uri: deal.product.product_images[0] }}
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
                          {deal.product.name}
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

                    <View className="flex-row items-center gap-x-4 mb-2">
                      <View className="flex-row items-center">
                        <ThemedText
                          className="text-lg font-bold"
                          style={{ color: colors.success }}
                        >
                          {formatPrice(deal.special_price)}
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
                      Valid: {formatDate(deal.start_date)} -{" "}
                      {formatDate(deal.end_date)}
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
                        <Ionicons name="trash" size={14} color={colors.error} />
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
            ))}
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
                    Select Product *
                  </ThemedText>
                  <Pressable
                    onPress={() => setShowProductSelector(true)}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-800 flex-row items-center"
                  >
                    {selectedProduct ? (
                      <>
                        {selectedProduct.product_images?.[0] ? (
                          <Image
                            source={{ uri: selectedProduct.product_images[0] }}
                            style={{ width: 40, height: 40, borderRadius: 8 }}
                            resizeMode="cover"
                          />
                        ) : (
                          <View
                            className="items-center justify-center rounded-lg mr-3"
                            style={{
                              width: 40,
                              height: 40,
                              backgroundColor: colors.border,
                            }}
                          >
                            <Ionicons
                              name="image-outline"
                              size={18}
                              color={colors.textSecondary}
                            />
                          </View>
                        )}
                        <View className="flex-1 ml-3">
                          <ThemedText className="font-medium">
                            {selectedProduct.name}
                          </ThemedText>
                          <ThemedText className="text-sm opacity-60">
                            ₹{selectedProduct.price}
                          </ThemedText>
                        </View>
                      </>
                    ) : (
                      <ThemedText
                        className="flex-1"
                        style={{ color: colors.textSecondary }}
                      >
                        Tap to select a product
                      </ThemedText>
                    )}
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

                {/* Special Price */}
                <View className="mb-4">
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
                </View>

                {/* Date Range */}
                <View className="flex-row gap-x-3 mb-6">
                  <DatePickerField
                    label="Start Date"
                    value={formData.start_date}
                    onOpen={() => setDatePickerField("start_date")}
                  />
                  <DatePickerField
                    label="End Date"
                    value={formData.end_date}
                    onOpen={() => setDatePickerField("end_date")}
                  />
                </View>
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

      {datePickerField !== null && (
        <DatePickerModal
          key={datePickerField}
          visible
          initialDate={
            datePickerField === "start_date"
              ? formData.start_date
              : formData.end_date
          }
          onConfirm={(date) => {
            setFormData({ ...formData, [datePickerField]: date });
            setDatePickerField(null);
          }}
          onClose={() => setDatePickerField(null)}
          title={
            datePickerField === "start_date"
              ? "Select Start Date"
              : "Select End Date"
          }
        />
      )}

      <ProductSelectorModalComponent
        visible={showProductSelector}
        products={products ?? []}
        selectedId={formData.product_id}
        onSelect={(product) =>
          setFormData({ ...formData, product_id: product.id })
        }
        onClose={() => setShowProductSelector(false)}
      />
    </ThemedView>
  );
}
