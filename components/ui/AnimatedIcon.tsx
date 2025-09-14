import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
// Animation library removed for performance optimization
import { IconSymbol } from "./IconSymbol";

interface AnimatedIconProps {
  name: any;
  size?: number;
  color?: string;
  animation?: string;
  duration?: number;
  delay?: number;
  iterationCount?: number | "infinite";
  style?: any;
}

export function AnimatedIcon({
  name,
  size = 24,
  color,
  animation = "fadeIn",
  duration = 1000,
  delay = 0,
  iterationCount = 1,
  style,
}: AnimatedIconProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const iconColor = color || colors.icon;

  return (
    <Animatable.View
      animation={animation}
      duration={duration}
      delay={delay}
      iterationCount={iterationCount}
      style={style}
    >
      <IconSymbol name={name} size={size} color={iconColor} />
    </Animatable.View>
  );
}

// Predefined animated icons for common use cases
export const AnimatedIcons = {
  Bounce: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon
      {...props}
      animation="bounce"
      iterationCount="infinite"
      duration={2000}
    />
  ),
  Pulse: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon
      {...props}
      animation="pulse"
      iterationCount="infinite"
      duration={1500}
    />
  ),
  Shake: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon {...props} animation="shake" />
  ),
  FadeIn: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon {...props} animation="fadeIn" />
  ),
  SlideInUp: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon {...props} animation="slideInUp" />
  ),
  ZoomIn: (props: Omit<AnimatedIconProps, "animation">) => (
    <AnimatedIcon {...props} animation="zoomIn" />
  ),
};
