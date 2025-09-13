import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface AnimatedTabIconProps {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  color: string;
  size?: number;
  style?: "bounce" | "scale" | "discord" | "pulse";
}

/**
 * Unified animated tab icon (supports bounce, scale, discord, pulse + ripple + optional shadow)
 */
export function AnimatedTabIcon({
  name,
  focused,
  color,
  size = 26,
  style = "discord",
}: AnimatedTabIconProps) {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const shadowOpacity = useSharedValue(0);

  const rippleScale = useSharedValue(0);
  const rippleOpacity = useSharedValue(0);

  useEffect(() => {
    if (focused) {
      runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);

      switch (style) {
        case "discord":
          scale.value = withSequence(
            withSpring(1.35, { damping: 8, stiffness: 400, mass: 0.5 }),
            withSpring(1.15, { damping: 12, stiffness: 300, mass: 0.8 })
          );

          rotate.value = withSequence(
            withSpring(-8, { damping: 12, stiffness: 350 }),
            withSpring(3, { damping: 15, stiffness: 300 }),
            withSpring(0, { damping: 20, stiffness: 400 })
          );

          translateY.value = withSequence(
            withSpring(-4, { damping: 10, stiffness: 400 }),
            withSpring(1, { damping: 15, stiffness: 350 }),
            withSpring(0, { damping: 20, stiffness: 400 })
          );

          opacity.value = withSpring(1);
          shadowOpacity.value = withSpring(0.3);
          break;

        case "bounce":
          scale.value = withSequence(
            withSpring(1.4, { damping: 8, stiffness: 400 }),
            withSpring(1.2, { damping: 12, stiffness: 300 })
          );
          translateY.value = withSequence(
            withSpring(-5, { damping: 12, stiffness: 400 }),
            withSpring(0, { damping: 15, stiffness: 300 })
          );
          break;

        case "pulse":
          scale.value = withSequence(
            withTiming(1.3, { duration: 120 }),
            withTiming(1.1, { duration: 150 })
          );
          opacity.value = withSequence(
            withTiming(0.8, { duration: 120 }),
            withTiming(1, { duration: 150 })
          );
          break;

        case "scale":
        default:
          scale.value = withSpring(1.2, { damping: 15, stiffness: 300 });
          break;
      }

      // Ripple
      rippleScale.value = 0;
      rippleOpacity.value = 0.35;
      rippleScale.value = withTiming(2.5, { duration: 450 });
      rippleOpacity.value = withTiming(0, { duration: 450 });
    } else {
      // Reset
      scale.value = withSpring(1);
      rotate.value = withSpring(0);
      translateY.value = withSpring(0);
      opacity.value = withSpring(0.7);
      shadowOpacity.value = withSpring(0);
    }
  }, [focused, style]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    position: "absolute" as const,
    top: 2,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: shadowOpacity.value,
    transform: [
      { scale: interpolate(scale.value, [1, 1.35], [1, 1.2]) },
      { translateY: 2 },
    ],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    position: "absolute",
    width: size * 2,
    height: size * 2,
    borderRadius: size,
    backgroundColor: color,
    opacity: rippleOpacity.value,
    transform: [{ scale: rippleScale.value }],
  }));

  const getIconName = (): keyof typeof Ionicons.glyphMap => {
    if (focused) {
      switch (name) {
        case "home-outline":
          return "home";
        case "compass-outline":
          return "compass";
        case "list-outline":
          return "list";
        case "person-outline":
          return "person";
        default:
          return name;
      }
    }
    return name;
  };

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={rippleStyle} />

      {style === "discord" && (
        <Animated.View style={shadowStyle}>
          <Ionicons
            name={getIconName()}
            size={size}
            color={color}
            style={{ opacity: 0.3 }}
          />
        </Animated.View>
      )}

      <Animated.View style={iconStyle}>
        <Ionicons name={getIconName()} size={size} color={color} />
      </Animated.View>
    </View>
  );
}
