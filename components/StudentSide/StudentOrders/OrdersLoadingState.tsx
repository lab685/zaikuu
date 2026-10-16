import {
  ListSkeleton,
  StudentOrderCardSkeleton,
} from "@/components/ui/Skeleton/ListSkeletons";
import { Shimmer } from "@/components/ui/Skeleton/Shimmer";
import { ThemedView } from "@/components/ThemedView";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, View } from "react-native";
import { OrdersHeader } from "./OrdersHeader";

interface OrdersLoadingStateProps {
  activeTab?: "active" | "history";
}

export function OrdersLoadingState({
  activeTab = "active",
}: OrdersLoadingStateProps) {
  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <OrdersHeader />

        {/* Active/History tab selector skeleton */}
        <View className="px-4 mb-4">
          <ThemedView className="flex-row rounded-2xl p-1 bg-gray-100 dark:bg-gray-700">
            <Shimmer
              width="49%"
              height={44}
              borderRadius={12}
              style={{ marginRight: 4 }}
            />
            <Shimmer
              width="49%"
              height={44}
              borderRadius={12}
              style={{ marginLeft: 4 }}
            />
          </ThemedView>
        </View>

        {/* "Review your orders" chips skeleton */}
        {activeTab === "history" && (
          <View className="pt-4">
            <Shimmer
              width={140}
              height={16}
              style={{ marginHorizontal: 16, marginBottom: 8 }}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {[0, 1, 2].map((i) => (
                <Shimmer
                  key={i}
                  width={110 + i * 20}
                  height={32}
                  borderRadius={999}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <ListSkeleton
          itemCount={5}
          renderItem={() => <StudentOrderCardSkeleton />}
        />
      </ThemedView>
    </SafeAreaView>
  );
}
