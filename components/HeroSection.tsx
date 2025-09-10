import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import * as Animatable from "react-native-animatable";
import { ThemedText } from "./ThemedText";
import { AnimatedIcons } from "./ui/AnimatedIcon";

const { width } = Dimensions.get("window");

interface HeroSectionProps {
  onExplorePress: () => void;
}

export function HeroSection({ onExplorePress }: HeroSectionProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  return (
    <View className="mx-4 mb-6">
      <Animatable.View
        animation="fadeInUp"
        duration={800}
        className="rounded-3xl overflow-hidden"
      >
        <LinearGradient
          colors={["#FF6B35", "#FF8A65", "#FFB74D"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="p-6"
        >
          <View
            className="flex-row items-center justify-between"
            style={{ gap: 16 }}
          >
            <View className="flex-1">
              <Animatable.View animation="slideInLeft" delay={300}>
                <ThemedText
                  type="title"
                  className="text-white mb-2 text-2xl font-bold"
                >
                  Welcome to Zaikuu
                </ThemedText>
              </Animatable.View>

              <Animatable.View animation="slideInLeft" delay={500}>
                <ThemedText className="text-white/90 mb-4 text-base">
                  Connecting students with local vendors for fresh, affordable
                  meals
                </ThemedText>
              </Animatable.View>

              <Animatable.View animation="slideInUp" delay={700}>
                <TouchableOpacity
                  onPress={onExplorePress}
                  className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-2xl flex-row items-center self-start"
                  activeOpacity={0.8}
                >
                  <ThemedText className="text-white font-semibold mr-2">
                    Explore Now
                  </ThemedText>
                  <AnimatedIcons.Bounce
                    name="paperplane.fill"
                    size={18}
                    color="white"
                  />
                </TouchableOpacity>
              </Animatable.View>
            </View>

            <Animatable.View animation="bounceIn" delay={400}>
              <View className="bg-white/20 p-4 rounded-full">
                <AnimatedIcons.Pulse
                  name="house.fill"
                  size={40}
                  color="white"
                />
              </View>
            </Animatable.View>
          </View>

          {/* Decorative Elements */}
          <Animatable.View
            animation="rotate"
            iterationCount="infinite"
            duration={20000}
            className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full"
          />
          <Animatable.View
            animation="rotate"
            iterationCount="infinite"
            duration={15000}
            className="absolute -bottom-2 -left-2 w-12 h-12 bg-white/10 rounded-full"
          />
        </LinearGradient>
      </Animatable.View>
    </View>
  );
}
