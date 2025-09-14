import { statusConfig } from "@/Helpers/mapping";
import { useThemeColor } from "@/hooks/useThemeColor";
import { OrderStatus } from "@/models";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface OrderStatusCardProps {
  status: OrderStatus;
  rejectionReason?: string;
}

export const OrderStatusCard: React.FC<OrderStatusCardProps> = ({
  status,
  rejectionReason,
}) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");

  return (
    <View
      className="rounded-3xl p-6 shadow-lg border border-gray-200"
      style={{
        backgroundColor: surfaceColor,
        elevation: 4, // subtle lift on Android
      }}
    >
      {/* Title */}
      <Text className="text-xl font-bold mb-4" style={{ color: textPrimary }}>
        Order Status
      </Text>

      {/* Status Badge */}
      <View
        className="px-6 py-4 rounded-2xl flex-row items-center justify-center shadow-md"
        style={{
          backgroundColor: statusConfig[status].bgColor,
        }}
      >
        <View
          className="p-3 rounded-full mr-4"
          style={{
            backgroundColor: `${statusConfig[status].color}30`, // subtle translucent background
          }}
        >
          <Ionicons
            name={statusConfig[status].icon as any}
            size={28}
            color={statusConfig[status].color}
          />
        </View>
        <Text
          className="text-lg font-bold flex-1 text-center"
          style={{ color: statusConfig[status].color }}
        >
          {statusConfig[status].label}
        </Text>
      </View>

      {/* Rejection Reason */}
      {rejectionReason && (
        <View className="mt-5 p-4 bg-red-50 rounded-2xl border-l-4 border-red-400 shadow-sm">
          <View className="flex-row items-center mb-2">
            <Ionicons name="warning" size={20} color="#DC2626" />
            <Text className="text-red-700 font-semibold ml-2">
              Rejection Reason
            </Text>
          </View>
          <Text className="text-red-600 text-sm leading-5">
            {rejectionReason}
          </Text>
        </View>
      )}
    </View>
  );
};
