// src/components/OrderHistory/Header.tsx
import { useThemeColor } from "@/hooks/useThemeColor";
import { Order } from "@/models/order";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import Animated, { FadeInUp } from "react-native-reanimated";

interface HeaderProps {
  filteredOrders: Order[];
}

const Header: React.FC<HeaderProps> = ({ filteredOrders }) => {
  const primary = useThemeColor({}, "primary"); // main theme color
  const secondary = useThemeColor({}, "secondary"); // secondary gradient color

  const navigation = useNavigation();

  return (
    <View className="mx-4">
      <Animatable.View
        animation="fadeInUp"
        duration={800}
        className="rounded-3xl overflow-hidden"
      >
        <LinearGradient
          colors={[primary, secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="px-4 pt-6 pb-4 rounded-3xl"
        >
          <Animated.View entering={FadeInUp.delay(100)}>
            <View className="flex-row items-center justify-between">
              {/* Back Button */}
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="mr-3 p-2 rounded-full bg-white/20"
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </TouchableOpacity>

              {/* Title & Subtitle */}
              <View className="flex-1">
                <Text className="text-2xl font-bold text-white">
                  Order History
                </Text>
                <Text className="text-white/90 mt-1">
                  Track and manage your orders
                </Text>
              </View>

              {/* Orders Count */}
              <View className="px-3 py-1 rounded-full bg-white/20 justify-center items-center shadow-md ml-2">
                <Text className="text-white font-semibold text-sm">
                  {filteredOrders.length} orders
                </Text>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>
      </Animatable.View>
    </View>
  );
};

export default Header;
