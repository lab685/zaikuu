// src/components/OrderHistory/Header.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { Order } from "@/models/order";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";

interface HeaderProps {
  filteredOrders: Order[];
}

const Header: React.FC<HeaderProps> = ({ filteredOrders }) => {
  const primary = useThemeColor({}, "primary"); // main theme color
  const secondary = useThemeColor({}, "secondary"); // secondary gradient color
  const text = useThemeColor({}, "text"); // general text

  return (
    <LinearGradient
      colors={[primary, secondary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      className="px-4 pt-6 pb-4 rounded-b-2xl"
    >
      <Animated.View entering={FadeInUp.delay(100)}>
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-white">Order History</Text>
            <Text className="text-white/90 mt-1">
              Track and manage your orders
            </Text>
          </View>

          <View className="px-3 py-1 rounded-full bg-white/20 justify-center items-center shadow-md">
            <Text className="text-white font-semibold text-sm">
              {filteredOrders.length} orders
            </Text>
          </View>
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

export default Header;
