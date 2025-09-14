import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface OrderHeaderProps {
  onGoBack: () => void;
}

export const OrderHeader: React.FC<OrderHeaderProps> = ({ onGoBack }) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");
  const borderColor = useThemeColor({}, "border");
  const iconColor = useThemeColor({}, "icon");

  return (
    <View
      className="flex-row items-center justify-between px-6 py-4 border-b"
      style={{
        backgroundColor: surfaceColor,
        borderBottomColor: borderColor,
      }}
    >
      <TouchableOpacity
        onPress={onGoBack}
        className="p-3 -ml-3 rounded-full"
        style={{ backgroundColor: `${iconColor}10` }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="arrow-back" size={24} color={iconColor} />
      </TouchableOpacity>
      <Text className="text-xl font-bold" style={{ color: textPrimary }}>
        Order Details
      </Text>
      <View className="w-12" />
    </View>
  );
};
