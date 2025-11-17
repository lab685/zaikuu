import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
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
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="px-4 mb-4">
      <View
        className="flex-row rounded-2xl p-1"
        style={{
          backgroundColor: colorScheme === "dark" ? "#374151" : "#F3F4F6",
        }}
      >
        <TouchableOpacity
          onPress={() => onTabChange("active")}
          className="flex-1 py-3 rounded-xl"
          style={{
            backgroundColor:
              activeTab === "active" ? colors.primary : "transparent",
          }}
        >
          <ThemedText
            className="text-center font-medium"
            style={{
              color: activeTab === "active" ? "white" : colors.text,
              opacity: activeTab === "active" ? 1 : 0.7,
            }}
          >
            Active Orders ({activeCount})
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onTabChange("history")}
          className="flex-1 py-3 rounded-xl"
          style={{
            backgroundColor:
              activeTab === "history" ? colors.primary : "transparent",
          }}
        >
          <ThemedText
            className="text-center font-medium"
            style={{
              color: activeTab === "history" ? "white" : colors.text,
              opacity: activeTab === "history" ? 1 : 0.7,
            }}
          >
            History ({historyCount})
          </ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
}
