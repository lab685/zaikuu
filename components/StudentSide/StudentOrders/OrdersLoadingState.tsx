import { ThemedView } from "@/components/ThemedView";
import { ListSkeleton, OrderCardSkeleton } from "@/components/ui/LoadingStates";
import { SafeAreaView } from "react-native-safe-area-context";
import { OrdersHeader } from "./OrdersHeader";

export function OrdersLoadingState() {
  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <OrdersHeader />
        <ListSkeleton itemCount={5} renderItem={() => <OrderCardSkeleton />} />
      </ThemedView>
    </SafeAreaView>
  );
}
