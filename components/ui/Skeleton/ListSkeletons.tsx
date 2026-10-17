import { View } from "react-native";

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

import { Shimmer } from "./Shimmer";

export function ListSkeleton({
  itemCount = 3,
  renderItem,
}: {
  itemCount?: number;
  renderItem: () => React.ReactNode;
}) {
  return (
    <View className="flex flex-col gap-3">
      {Array.from({ length: itemCount }, (_, index) => (
        <View key={index}>{renderItem()}</View>
      ))}
    </View>
  );
}

export function MediaListRowSkeleton() {
  return (
    <View className="flex-row items-center py-2">
      <Shimmer width={40} height={40} circle style={{ marginRight: 12 }} />
      <View className="flex-1 gap-2">
        <Shimmer width="70%" height={14} />
        <Shimmer width="40%" height={12} />
      </View>
      <Shimmer width={56} height={12} style={{ marginLeft: 12 }} />
    </View>
  );
}

export function ProductRowSkeleton() {
  return (
    <View className="flex-row items-center p-3 rounded-2xl gap-3">
      <Shimmer width={100} height={100} borderRadius={8} />
      <View className="flex-1 gap-2">
        <Shimmer width="75%" height={16} />
        <Shimmer width="100%" height={12} />
        <Shimmer width="55%" height={12} />
        <Shimmer width="35%" height={18} />
      </View>
      <Shimmer width={84} height={40} borderRadius={12} />
    </View>
  );
}

export function StudentOrderCardSkeleton() {
  return (
    // Mirrors OrderCard in components/StudentSide/StudentOrders/OrderCard.tsx
    <View className="p-4 rounded-2xl gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <View className="flex-row justify-between items-start">
        <View className="flex-1 gap-1">
          <Shimmer width="40%" height={16} />
          <View className="flex-row items-center gap-2">
            <Shimmer width={20} height={20} borderRadius={4} />
            <Shimmer width="60%" height={12} />
          </View>
        </View>
        <Shimmer width={72} height={20} borderRadius={999} />
      </View>
      <View className="gap-2">
        {[0, 1].map((i) => (
          <View key={i} className="flex-row items-center gap-3">
            <Shimmer width={30} height={30} borderRadius={8} />
            <Shimmer width="55%" height={12} />
            <Shimmer width={48} height={12} />
          </View>
        ))}
      </View>
      <View className="flex-row justify-between items-center">
        <Shimmer width={64} height={16} />
        <Shimmer width={80} height={12} />
      </View>
      <Shimmer width="100%" height={44} borderRadius={12} />
    </View>
  );
}

export function VendorOrderCardSkeleton() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    // Mirrors OrderCard in app/(vendor-tabs)/dashboard.tsx: `border` class
    // supplies the 1px width the real card gets from the same class.
    <View
      className="p-4 rounded-2xl gap-3 border"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <View className="flex-row justify-between items-start">
        <View className="flex-1 gap-1">
          <Shimmer width="40%" height={16} />
          <Shimmer width="70%" height={12} />
          <Shimmer width="50%" height={12} />
        </View>
        <Shimmer width={72} height={20} borderRadius={999} />
      </View>
    </View>
  );
}

export function ReviewCardSkeleton() {
  return (
    <View className="p-4 rounded-xl gap-3">
      <View className="flex-row items-start gap-3">
        <Shimmer width={40} height={40} circle />
        <View className="flex-1 gap-1">
          <Shimmer width="45%" height={14} />
          <Shimmer width="30%" height={10} />
        </View>
        <Shimmer width={64} height={20} borderRadius={999} />
      </View>
      <Shimmer width="100%" height={12} />
      <Shimmer width="90%" height={12} />
      <Shimmer width="40%" height={10} />
    </View>
  );
}
