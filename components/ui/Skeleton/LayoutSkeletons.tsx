import { View } from "react-native";

import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

import { Shimmer } from "./Shimmer";

// Deterministic chart bar heights. Replaces the previous per-render
// random height flicker: these are frozen at module load so every render
// of ChartSkeleton is identical. shortcut: hand-tuned proportions, fine-tune
// if the real chart's scale changes.
const CHART_BAR_HEIGHTS: readonly number[] = Object.freeze([
  45, 72, 38, 86, 55, 68, 30,
]);

// Fixed bubble widths per side (left, right, ...) — no randomness.
const CHAT_LEFT_WIDTHS: readonly number[] = Object.freeze([200, 160, 190]);
const CHAT_RIGHT_WIDTHS: readonly number[] = Object.freeze([180, 220, 140]);

export function VendorCardSkeleton({ compact = false }: { compact?: boolean }) {
  if (compact) {
    // Horizontal "popular vendors" rail (PopularVendorCard)
    return (
      <View className="w-48 mr-4">
        <View className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <Shimmer width="100%" height={100} borderRadius={0} />
          <View className="p-3 gap-1">
            <Shimmer width="80%" height={16} />
            <Shimmer width="50%" height={12} />
            <View className="flex-row items-center justify-between mt-1">
              <Shimmer width={40} height={12} />
              <Shimmer width={56} height={12} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Full-width list card (VendorListItemCard)
  return (
    <View className="mb-4">
      <View className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <Shimmer width="100%" height={160} borderRadius={0} />
        <View className="p-4 gap-2">
          <Shimmer width="60%" height={16} />
          <Shimmer width="90%" height={12} />
          <Shimmer width="40%" height={12} />
          <View className="flex-row items-center justify-between mt-1">
            <Shimmer width={80} height={12} />
            <Shimmer width={70} height={12} />
          </View>
        </View>
      </View>
    </View>
  );
}

export function CategoryTileSkeleton() {
  return (
    <View className="flex-1">
      <View className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <Shimmer
          width="100%"
          height="auto"
          borderRadius={0}
          style={{ aspectRatio: 1 }}
        />
        <View className="absolute bottom-3 left-3 gap-1">
          <Shimmer width={80} height={12} borderRadius={4} />
          <Shimmer width={50} height={10} borderRadius={4} />
        </View>
      </View>
    </View>
  );
}

export function ProductGridSkeleton() {
  return (
    <View className="flex-row flex-wrap">
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} className="w-1/2 p-1">
          <View className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 mb-4">
            <Shimmer width="100%" height={140} borderRadius={0} />
            <View className="p-3 gap-2">
              <Shimmer width="80%" height={16} />
              <Shimmer width="55%" height={12} />
              <View className="flex-row items-center justify-between">
                <Shimmer width={60} height={16} />
                <Shimmer width={32} height={32} borderRadius={16} />
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="flex-row flex-wrap gap-3">
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          className="flex-1 min-w-[140px] p-4 rounded-lg gap-2"
          // Mirrors StatsCard in app/(vendor-tabs)/dashboard.tsx — fill only,
          // the real card carries no border.
          style={{ backgroundColor: colors.surface }}
        >
          <Shimmer width={24} height={24} circle />
          <Shimmer width="70%" height={24} />
          <Shimmer width="40%" height={14} />
        </View>
      ))}
    </View>
  );
}

export function HeroSkeleton() {
  return (
    <View>
      <Shimmer width="100%" height={240} borderRadius={0} />
      <View className="px-4 py-6 gap-2">
        <Shimmer width="60%" height={28} />
        <Shimmer width="45%" height={14} />
        <Shimmer width="70%" height={12} />
      </View>
    </View>
  );
}

export function FormFieldStackSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View className="gap-4">
      {Array.from({ length: count }, (_, index) => (
        <View key={index} className="gap-2">
          <Shimmer width="30%" height={12} />
          <Shimmer width="100%" height={44} borderRadius={8} />
        </View>
      ))}
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View className="p-4">
      <View className="items-center mb-6 gap-2">
        <Shimmer width={80} height={80} circle />
        <Shimmer width={120} height={18} />
        <Shimmer width={160} height={14} />
        <Shimmer width={120} height={14} />
      </View>

      {/* store sub-row */}
      <View className="flex-row items-center mb-6 px-2 gap-3">
        <Shimmer width={40} height={40} borderRadius={8} />
        <View className="flex-1 gap-1">
          <Shimmer width="60%" height={14} />
          <Shimmer width="40%" height={12} />
        </View>
        <Shimmer width={44} height={20} borderRadius={999} />
      </View>

      {/* menu rows */}
      <View className="gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <View
            key={index}
            className="flex-row items-center p-4 rounded-2xl border border-gray-200 dark:border-gray-700 gap-4"
          >
            <Shimmer width={44} height={44} borderRadius={12} />
            <View className="flex-1 gap-1">
              <Shimmer width="55%" height={14} />
              <Shimmer width="75%" height={12} />
            </View>
            <Shimmer width={20} height={20} circle />
          </View>
        ))}
      </View>
    </View>
  );
}

export function ChartSkeleton() {
  return (
    <View className="p-4 rounded-2xl border border-gray-200 dark:border-gray-700">
      <Shimmer width="40%" height={16} style={{ marginBottom: 16 }} />
      <View className="relative mb-3" style={{ height: 132 }}>
        <Shimmer width={2} height={130} borderRadius={0} />
        <View
          className="flex-row items-end justify-between ml-3"
          style={{ height: 128 }}
        >
          {CHART_BAR_HEIGHTS.map((height, index) => (
            <Shimmer key={index} width={20} height={height} borderRadius={2} />
          ))}
        </View>
        <Shimmer
          width="100%"
          height={2}
          borderRadius={0}
          style={{ position: "absolute", bottom: 0, left: 0 }}
        />
      </View>
      <View className="flex-row justify-between ml-3">
        {CHART_BAR_HEIGHTS.map((_, index) => (
          <Shimmer key={index} width={20} height={10} borderRadius={2} />
        ))}
      </View>
    </View>
  );
}

export function ChatBubblesSkeleton() {
  const rows: { side: "left" | "right"; width: number }[] = [];
  for (let i = 0; i < CHAT_LEFT_WIDTHS.length; i++) {
    rows.push({ side: "left", width: CHAT_LEFT_WIDTHS[i] });
    rows.push({ side: "right", width: CHAT_RIGHT_WIDTHS[i] });
  }

  return (
    <View className="gap-3">
      {rows.map((row, index) => (
        <View
          key={index}
          className={`flex-row mb-1 ${
            row.side === "right" ? "justify-end" : "justify-start"
          }`}
        >
          {row.side === "left" && (
            <Shimmer width={32} height={32} circle style={{ marginRight: 8 }} />
          )}
          <View
            className={`gap-1 ${
              row.side === "right" ? "items-end" : "items-start"
            }`}
          >
            <Shimmer width={row.width} height={40} borderRadius={16} />
            <Shimmer width={60} height={10} />
          </View>
        </View>
      ))}
    </View>
  );
}
