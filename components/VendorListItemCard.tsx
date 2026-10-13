import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { StoreListItem } from "@/models/storesModels";
import { getStoreCategoryLabel } from "@/utils/commonUtils";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

const FALLBACK_STORE_IMAGE =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop";

interface VendorListItemCardProps {
  store: StoreListItem;
  onPress: (store: StoreListItem) => void;
}

export function VendorListItemCard({
  store,
  onPress,
}: VendorListItemCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      onPress={() => onPress(store)}
      className="mb-4"
      activeOpacity={0.8}
    >
      {/* opacity-80 when closed: slight, but enough to read as "not
          available" at a glance. Tune here if it wants to be stronger. */}
      <ThemedView
        className={`bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 ${
          store.is_open ? "opacity-100" : "opacity-80"
        }`}
      >
        {/* Vendor Image */}
        <View className="relative">
          <Image
            source={{
              uri:
                store.store_images && store.store_images.length > 0
                  ? store.store_images[0]
                  : FALLBACK_STORE_IMAGE,
            }}
            style={{ width: "100%", height: 160 }}
            contentFit="cover"
          />

          {/* Status Badge */}
          <View
            className={`absolute top-3 left-3 px-2 py-1 rounded-full ${
              store.is_open ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <Text className="text-white text-xs font-medium">
              {store.is_open ? "Open" : "Closed"}
            </Text>
          </View>

          {/* Distance Badge - plain Text so it stays readable in light theme */}
          {typeof store.distance === "number" && (
            <View className="absolute bottom-3 right-3 bg-black/70 px-2 py-1 rounded-full">
              <Text className="text-white text-xs">
                {store.distance.toFixed(1)} km
              </Text>
            </View>
          )}
        </View>

        {/* Vendor Info */}
        <View className="p-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1">
              <ThemedText type="defaultSemiBold" className="mb-1">
                {store.name}
              </ThemedText>
              <ThemedText className="text-sm opacity-70 mb-1" numberOfLines={1}>
                {store.address}
              </ThemedText>
              <ThemedText className="text-xs opacity-60">
                {getStoreCategoryLabel(store.category)}
              </ThemedText>
            </View>

            <View className="items-end">
              <View className="flex-row items-center mb-1">
                <Ionicons name="star" size={14} color="#FFC107" />
                <ThemedText className="text-sm font-medium ml-1">
                  {store.average_rating.toFixed(1)}
                </ThemedText>
                <ThemedText className="text-xs opacity-60 ml-1">
                  ({store.total_reviews})
                </ThemedText>
              </View>
            </View>
          </View>

          {/* Timing and Delivery */}
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={14} color={colors.text} />
              <ThemedText className="text-xs opacity-70 ml-1">
                {store.opening_time} - {store.closing_time}
              </ThemedText>
            </View>

            {store.estimated_delivery_time && (
              <View className="flex-row items-center">
                <Ionicons
                  name="bicycle-outline"
                  size={14}
                  color={colors.primary}
                />
                <ThemedText
                  className="text-xs font-medium ml-1"
                  style={{ color: colors.primary }}
                >
                  {store.estimated_delivery_time} mins
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}
