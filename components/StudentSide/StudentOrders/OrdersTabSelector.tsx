import { ThemedText } from "@/components/ThemedText";
import { TouchableOpacity, View } from "react-native";

interface OrdersTabSelectorProps {
  activeTab: "active" | "history";
  onTabChange: (tab: "active" | "history") => void;
  activeCount: number;
  historyCount: number;
}

export function OrdersTabSelector({
  activeTab,
  onTabChange,
  activeCount,
  historyCount,
}: OrdersTabSelectorProps) {
  return (
    <View className="px-4 mb-4">
      <View className="flex-row bg-gray-100 dark:bg-gray-800 rounded-2xl p-1">
        <TouchableOpacity
          onPress={() => onTabChange("active")}
          className={`flex-1 py-3 rounded-xl ${
            activeTab === "active" ? "bg-primary-500" : "bg-transparent"
          }`}
        >
          <ThemedText
            className={`text-center font-medium ${
              activeTab === "active" ? "text-white" : "opacity-70"
            }`}
          >
            Active Orders ({activeCount})
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onTabChange("history")}
          className={`flex-1 py-3 rounded-xl ${
            activeTab === "history" ? "bg-primary-500" : "bg-transparent"
          }`}
        >
          <ThemedText
            className={`text-center font-medium ${
              activeTab === "history" ? "text-white" : "opacity-70"
            }`}
          >
            History ({historyCount})
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}
