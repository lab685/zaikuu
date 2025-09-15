import { useThemeColor } from "@/hooks/useThemeColor";
import React from "react";
import { Text, TouchableOpacity } from "react-native";

interface FilterButtonProps {
  type: "all" | "product" | "store";
  label: string;
  active: boolean;
  onPress: (type: "all" | "product" | "store") => void;
}

export const FilterButton: React.FC<FilterButtonProps> = ({
  type,
  label,
  active,
  onPress,
}) => {
  const primaryColor = useThemeColor({}, "primary");
  const cardColor = useThemeColor({}, "card");
  const borderColor = useThemeColor({}, "border");
  const textColor = useThemeColor({}, "text");

  return (
    <TouchableOpacity
      onPress={() => onPress(type)}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 12,
        backgroundColor: active ? primaryColor : cardColor,
        borderWidth: 1,
        borderColor: active ? primaryColor : borderColor,
      }}
      activeOpacity={0.7}
    >
      <Text
        style={{
          fontWeight: "600",
          color: active ? "#FFFFFF" : textColor,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};
