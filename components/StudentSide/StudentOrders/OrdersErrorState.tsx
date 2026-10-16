import { ThemedView } from "@/components/ThemedView";
import { ErrorState } from "@/components/ui/LoadingStates";
import { SafeAreaView } from "react-native-safe-area-context";

interface OrdersErrorStateProps {
  onRetry: () => void;
}

export function OrdersErrorState({ onRetry }: OrdersErrorStateProps) {
  return (
    <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
      <ThemedView className="flex-1">
        <ErrorState
          title="Failed to load orders"
          message="Please check your connection and try again"
          onRetry={onRetry}
        />
      </ThemedView>
    </SafeAreaView>
  );
}
