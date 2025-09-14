import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { NotificationType } from "@/models/common";
import type { InAppNotification } from "@/models/notification";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";

interface InAppNotificationProps {
  notification: InAppNotification;
  onDismiss: () => void;
  onPress?: () => void;
}

export default function InAppNotificationComponent({
  notification,
  onDismiss,
  onPress,
}: InAppNotificationProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in animation
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-hide if enabled
    if (notification.autoHide) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, notification.duration || 5000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
    });
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (notification.onPress) {
      notification.onPress();
    }
    handleDismiss();
  };

  const getNotificationIcon = (
    type: NotificationType
  ): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case NotificationType.NEW_ORDER:
        return "bag-add";
      case NotificationType.ORDER_UPDATE:
        return "checkmark-circle";
      case NotificationType.CHAT_MESSAGE:
        return "chatbubble";
      case NotificationType.PAYMENT_UPDATE:
        return "card";
      case NotificationType.STORE_UPDATE:
        return "storefront";
      case NotificationType.SYSTEM_ANNOUNCEMENT:
        return "megaphone";
      default:
        return "notifications";
    }
  };

  const getNotificationColor = (type: NotificationType): string => {
    switch (type) {
      case NotificationType.NEW_ORDER:
        return "#10B981"; // Green
      case NotificationType.ORDER_UPDATE:
        return "#3B82F6"; // Blue
      case NotificationType.CHAT_MESSAGE:
        return "#8B5CF6"; // Purple
      case NotificationType.PAYMENT_UPDATE:
        return "#F59E0B"; // Amber
      case NotificationType.STORE_UPDATE:
        return "#EF4444"; // Red
      case NotificationType.SYSTEM_ANNOUNCEMENT:
        return "#6B7280"; // Gray
      default:
        return colors.tint;
    }
  };

  const iconName = getNotificationIcon(notification.type);
  const iconColor =
    notification.color || getNotificationColor(notification.type);

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 50,
        left: 16,
        right: 16,
        zIndex: 1000,
        transform: [{ translateY }],
        opacity,
      }}
    >
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        className="flex-row items-center p-4 rounded-2xl shadow-lg"
        style={{
          backgroundColor: colors.surface,
          borderLeftWidth: 4,
          borderLeftColor: iconColor,
        }}
      >
        {/* Icon */}
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: iconColor + "20" }}
        >
          <Ionicons name={iconName} size={20} color={iconColor} />
        </View>

        {/* Content */}
        <View className="flex-1">
          <Text
            className="font-semibold text-base mb-1"
            style={{ color: colors.text }}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
          <Text
            className="text-sm"
            style={{ color: colors.textSecondary }}
            numberOfLines={2}
          >
            {notification.body}
          </Text>
        </View>

        {/* Dismiss Button */}
        <TouchableOpacity
          onPress={handleDismiss}
          className="ml-2 p-1"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}
