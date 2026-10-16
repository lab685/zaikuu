import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { PopularVendor } from "@/models/vendorModels";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";

interface PopularVendorCardProps {
  vendor: PopularVendor;
  onPress: (vendor: PopularVendor) => void;
}

export function PopularVendorCard({ vendor, onPress }: PopularVendorCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <TouchableOpacity
      onPress={() => onPress(vendor)}
      className="w-48 mr-4"
      activeOpacity={0.8}
    >
      {/* opacity-80 when closed: slight, but enough to read as "not
          available" at a glance. Tune here if it wants to be stronger. */}
      <ThemedView
        className={`rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 ${
          vendor.isOpen ? "opacity-100" : "opacity-80"
        }`}
      >
        <View className="relative">
          <Image
            source={{ uri: vendor.image }}
            style={{ width: "100%", height: 100 }}
            contentFit="cover"
          />

          <View
            className={`absolute top-2 left-2 px-2 py-1 rounded-full ${
              vendor.isOpen ? "bg-green-500" : "bg-red-500"
            }`}
          >
            <Text className="text-white text-xs font-medium">
              {vendor.isOpen ? "Open" : "Closed"}
            </Text>
          </View>

          {/* Plain Text so it stays white on the dark badge in light theme */}
          {vendor.distance > 0 && (
            <View className="absolute top-2 right-2 bg-black/70 px-2 py-1 rounded-full">
              <Text className="text-white text-xs">{vendor.distance} km</Text>
            </View>
          )}
        </View>

        <View className="p-3">
          <ThemedText type="defaultSemiBold" className="mb-1" numberOfLines={1}>
            {vendor.name}
          </ThemedText>
          <ThemedText className="text-sm opacity-70 mb-2" numberOfLines={1}>
            {vendor.category}
          </ThemedText>

          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="star" size={14} color="#FFC107" />
              <ThemedText className="text-sm font-medium ml-1">
                {vendor.rating.toFixed(1)}
              </ThemedText>
            </View>

            <ThemedText
              className="text-xs font-medium"
              style={{ color: colors.primary }}
            >
              {vendor.estimatedDelivery}
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}
