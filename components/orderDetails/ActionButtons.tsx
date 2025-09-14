import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ActionButtonsProps {
  onReorder: () => void;
  onHelp: () => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onReorder,
  onHelp,
}) => {
  const surfaceColor = useThemeColor({}, "background");
  const textPrimary = useThemeColor({}, "text");

  return (
    <View
      className="flex-row justify-between rounded-3xl p-4 shadow-sm border border-gray-100"
      style={{ backgroundColor: surfaceColor }}
    >
      <TouchableOpacity
        className="flex-1 flex-row items-center justify-center mr-2 py-3 rounded-2xl bg-green-500"
        onPress={onReorder}
      >
        <Ionicons name="repeat" size={18} color="white" />
        <Text className="text-white font-semibold ml-2">Reorder</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="flex-1 flex-row items-center justify-center ml-2 py-3 rounded-2xl bg-blue-500"
        onPress={onHelp}
      >
        <Ionicons name="help-circle" size={18} color="white" />
        <Text className="text-white font-semibold ml-2">Get Help</Text>
      </TouchableOpacity>
    </View>
  );
};
