import { useThemeColor } from "@/hooks/useThemeColor";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export const EmptyState: React.FC = () => {
  const cardColor = useThemeColor({}, "card");
  const textColor = useThemeColor({}, "text");
  const iconColor = useThemeColor({}, "icon");
  const primaryColor = useThemeColor({}, "primary");

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 80,
      }}
    >
      <View
        style={{
          backgroundColor: cardColor,
          width: 96,
          height: 96,
          borderRadius: 48,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 24,
        }}
      >
        <Ionicons name="heart-outline" size={40} color={iconColor} />
      </View>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "600",
          color: textColor,
          marginBottom: 8,
        }}
      >
        No Favorites Yet
      </Text>
      <Text
        style={{
          color: iconColor,
          textAlign: "center",
          paddingHorizontal: 32,
          marginBottom: 24,
        }}
      >
        Start adding your favorite products and stores to see them here
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: primaryColor,
          paddingHorizontal: 24,
          paddingVertical: 12,
          borderRadius: 24,
        }}
        onPress={() => router.push("/(tabs)")}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Explore Now</Text>
      </TouchableOpacity>
    </View>
  );
};
