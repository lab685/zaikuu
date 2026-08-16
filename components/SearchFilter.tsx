import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useState } from "react";
import { ScrollView, TextInput, TouchableOpacity, View } from "react-native";
// Animation library removed for performance optimization
import { getProductCategoryLabel } from "@/utils/commonUtils";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";
import { AnimatedIcons } from "./ui/AnimatedIcon";
import { ProductCategoryEnum } from "@/models/enums";

interface SearchFilterProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: number | null;
  onCategoryChange: (category: number | null) => void;
  // categories: string[];
}

export function SearchFilter({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  // categories,
}: SearchFilterProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);

  return (
    <ThemedView className="px-4 py-3">
      {/* Search Bar */}
      <View>
        <View
          className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 mb-3"
          style={{ gap: 12 }}
        >
          <AnimatedIcons.Pulse name="home" size={20} color={colors.icon} />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search products, vendors..."
            placeholderTextColor={colors.icon}
            className="flex-1 text-base"
            style={{ color: colors.text }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange("")}>
              <AnimatedIcons.ZoomIn name="home" size={20} color={colors.icon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Toggle */}
      <TouchableOpacity
        onPress={() => setIsFilterExpanded(!isFilterExpanded)}
        className="flex-row items-center justify-between mb-3"
        activeOpacity={0.7}
      >
        <ThemedText type="defaultSemiBold">Categories</ThemedText>
        <AnimatedIcons.ZoomIn
          name="chevron-right"
          size={20}
          color={colors.icon}
          style={{
            transform: [{ rotate: isFilterExpanded ? "90deg" : "0deg" }],
          }}
        />
      </TouchableOpacity>

      {/* Categories */}
      {isFilterExpanded && (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-2"
            contentContainerStyle={{ gap: 12 }}
          >
            <TouchableOpacity
              onPress={() => onCategoryChange(null)}
              className={`px-4 py-2 rounded-full border ${
                selectedCategory === null
                  ? "bg-primary-500 border-primary-500"
                  : "bg-transparent border-gray-300 dark:border-gray-600"
              }`}
            >
              <ThemedText
                className={`font-medium ${
                  selectedCategory === null ? "text-white" : ""
                }`}
              >
                All
              </ThemedText>
            </TouchableOpacity>

            {Object.values(ProductCategoryEnum)
              .filter((value) => typeof value === "number")
              .map((categoryValue) => {
                const categoryNumber = categoryValue as number;
                return (
                  <TouchableOpacity
                    key={categoryNumber}
                    onPress={() => onCategoryChange(categoryNumber)}
                    className={`px-4 py-2 rounded-full border ${
                      selectedCategory === categoryNumber
                        ? "bg-primary-500 border-primary-500"
                        : "bg-transparent border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <ThemedText
                      className={`font-medium ${
                        selectedCategory === categoryNumber ? "text-white" : ""
                      }`}
                    >
                      {getProductCategoryLabel(categoryNumber)}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
          </ScrollView>
        </View>
      )}
    </ThemedView>
  );
}
