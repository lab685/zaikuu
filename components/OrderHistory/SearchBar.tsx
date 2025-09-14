// src/components/OrderHistory/SearchBar.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TextInput, View, ViewStyle } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  style?: ViewStyle; // Allow parent to pass style
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  setSearchQuery,
  style,
}) => {
  const background = useThemeColor({}, "card"); // themed card bg
  const text = useThemeColor({}, "text"); // text color
  const placeholder = useThemeColor({}, "icon"); // placeholder/icons
  const accent = useThemeColor({}, "accent"); // optional accent color

  return (
    <Animated.View entering={FadeInUp.delay(200)} style={style}>
      <View
        className="flex-row items-center rounded-2xl px-4 py-1"
        style={{ backgroundColor: background }}
      >
        <Ionicons name="search" size={20} color={accent} />
        <TextInput
          placeholder="Search orders by store or ID..."
          placeholderTextColor={placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          className="flex-1 ml-3 text-base"
          style={{ color: text }}
        />
      </View>
    </Animated.View>
  );
};

export default SearchBar;
