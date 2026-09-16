import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

interface UserAvatarProps {
  uri?: string | null;
  name?: string | null;
  size: number;
  iconFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  ring?: { width: number; color: string };
}

const getInitials = (name?: string | null) => {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  return `${words[0][0]}${
    words.length > 1 ? words[words.length - 1][0] : ""
  }`.toUpperCase();
};

const UserAvatar: React.FC<UserAvatarProps> = ({
  uri,
  name,
  size,
  iconFallback = false,
  style,
  ring,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const initials = getInitials(name);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ring?.width ?? 0,
          borderColor: ring?.color,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: `${colors.tint}26`,
        },
        style,
      ]}
    >
      {uri && failedUri !== uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          onError={() => setFailedUri(uri)}
        />
      ) : iconFallback ? (
        <Ionicons
          name="person-outline"
          size={Math.round(size * 0.5)}
          color={colors.textSecondary}
        />
      ) : (
        <Text
          style={{
            fontSize: Math.round(size * 0.35),
            fontWeight: "600",
            color: colors.tint,
          }}
        >
          {initials || "?"}
        </Text>
      )}
    </View>
  );
};

export default UserAvatar;
