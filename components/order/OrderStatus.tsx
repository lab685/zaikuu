import React from "react";
import { useColorScheme, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/theme/ThemedText";
import { Colors } from "@/constants/Colors";
import { OrderStatus } from "@/models/orders";


const statusConfig: Record<OrderStatus, { label: string; icon: string }> = {
  [OrderStatus.Accepted]: { label: "Accepted", icon: "checkmark-done-outline" },
  [OrderStatus.Shipped]: { label: "Shipped", icon: "cube-outline" },
  [OrderStatus.Delivered]: { label: "Delivered", icon: "home-outline" },
  [OrderStatus.Rejected]: { label: "Rejected", icon: "close-circle-outline" },
  [OrderStatus.Innitiated]: { label: "Initiated", icon: "time-outline" },
};

type Props = {
  currentStatus: OrderStatus;
};

export const OrderStatusSteps: React.FC<Props> = ({ currentStatus }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  return (
    <View>
      {Object.values(OrderStatus)
        .filter((v) => typeof v === "number") // only numeric keys
        .map((status, index, arr) => {
          const config = statusConfig[status as OrderStatus];
          const isCompleted = (status as number) <= currentStatus;
          const isCurrent = (status as number) === currentStatus;
          const isRejected = currentStatus === OrderStatus.Rejected;

          return (
            <View key={status} className="flex-row items-center mb-6">
              {/* Left circle & connector */}
              <View className="items-center mr-4">
                <View
                  className={`w-12 h-12 rounded-full items-center justify-center ${
                    isRejected && status !== OrderStatus.Rejected
                      ? "bg-gray-200 dark:bg-gray-700"
                      : isCompleted || isCurrent
                        ? "bg-primary-500"
                        : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  <Ionicons
                    name={config.icon as any}
                    size={24}
                    color={
                      isRejected && status !== OrderStatus.Rejected
                        ? "#9CA3AF"
                        : isCompleted || isCurrent
                          ? "white"
                          : "#9CA3AF"
                    }
                  />
                </View>

                {index < arr.length - 1 && (
                  <View
                    className={`w-0.5 h-8 mt-2 ${
                      isCompleted && !isRejected
                        ? "bg-primary-500"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  />
                )}
              </View>

              {/* Right labels */}
              <View className="flex-1">
                <ThemedText
                  type="defaultSemiBold"
                  className={`mb-1 ${
                    isRejected && status !== OrderStatus.Rejected
                      ? "opacity-50"
                      : ""
                  }`}
                >
                  {config.label}
                </ThemedText>

                {isCurrent && !isRejected && (
                  <ThemedText
                    className="text-sm mt-1"
                    style={{ color: colors.primary }}
                  >
                    Current Status
                  </ThemedText>
                )}
              </View>
            </View>
          );
        })}
    </View>
  );
};
