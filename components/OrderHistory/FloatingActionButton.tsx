// src/components/OrderHistory/FloatingActionButton.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { TouchableOpacity } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

const FloatingActionButton: React.FC = () => (
  <Animated.View
    entering={FadeInUp.delay(800)}
    className="absolute bottom-6 right-6"
  >
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        console.log("Quick actions");
      }}
      className="w-14 h-14 bg-blue-500 rounded-full items-center justify-center shadow-lg"
      style={{
        shadowColor: "#3B82F6",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      <Ionicons name="add" size={24} color="white" />
    </TouchableOpacity>
  </Animated.View>
);

export default FloatingActionButton;
