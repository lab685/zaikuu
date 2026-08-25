import { ThemedView } from "@/components/ThemedView";
import { Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { VendorCategory } from "@/models/uiModels";

interface VendorCategoryCardProps {
  category: VendorCategory;
  onPress: (category: VendorCategory) => void;
}

export function VendorCategoryCard({
  category,
  onPress,
}: VendorCategoryCardProps) {
  return (
    <TouchableOpacity
      onPress={() => onPress(category)}
      className="mb-4"
      activeOpacity={0.8}
    >
      <ThemedView className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <Image
          source={{ uri: category.image }}
          style={{ width: "100%", height: 120 }}
          contentFit="cover"
        />

        {/* Dark scrim keeps white text readable in every theme */}
        <View className="absolute inset-0 bg-black/50 rounded-2xl" />

        <View className="absolute inset-0 p-4 justify-end">
          <Text className="text-white text-base font-semibold mb-1">
            {category.name}
          </Text>
          <Text className="text-white/90 text-sm mb-2">
            {category.description}
          </Text>
          <Text className="text-white text-xs font-medium">
            {category.count} {category.count === 1 ? "vendor" : "vendors"}
          </Text>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
}
