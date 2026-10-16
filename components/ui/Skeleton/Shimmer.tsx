import { useEffect } from "react";
import {
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useColorScheme } from "@/hooks/useColorScheme";

const DEFAULT_BORDER_RADIUS = 8;
const DEFAULT_DURATION_MS = 1200;

// Not derived from theme: every semantic token that could carry a shimmer
// fill (background, surface, card) is the exact colour of a surface the
// skeleton is drawn on, so a themed fill collides at 1.00:1 contrast.
const BASE_LIGHT = "#E2E2E2";
const HIGHLIGHT_LIGHT = "#F4F4F4";
const BASE_DARK = "#333333";
const HIGHLIGHT_DARK = "#4A4A4A";

export function Shimmer({
  width,
  height,
  borderRadius = DEFAULT_BORDER_RADIUS,
  circle = false,
  style,
  durationMs = DEFAULT_DURATION_MS,
}: {
  width: DimensionValue;
  height: DimensionValue;
  borderRadius?: number;
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
  durationMs?: number;
}) {
  const colorScheme = useColorScheme();
  const isDark = (colorScheme ?? "light") === "dark";

  const baseColor = isDark ? BASE_DARK : BASE_LIGHT;
  const highlightColor = isDark ? HIGHLIGHT_DARK : HIGHLIGHT_LIGHT;

  const radius = circle
    ? typeof height === "number"
      ? height / 2
      : DEFAULT_BORDER_RADIUS
    : borderRadius;

  const progress = useSharedValue(0);
  const containerWidth = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: durationMs, easing: Easing.linear }),
      -1,
      false
    );
  }, [progress, durationMs]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: (progress.value * 2 - 1) * containerWidth.value },
    ],
  }));

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          overflow: "hidden",
          backgroundColor: baseColor,
        },
        style,
      ]}
      onLayout={(event) => {
        containerWidth.value = event.nativeEvent.layout.width;
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        <LinearGradient
          colors={[baseColor, highlightColor, baseColor]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ width: "100%", height: "100%" }}
        />
      </Animated.View>
    </View>
  );
}
