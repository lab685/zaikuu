import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Modal, Pressable, StatusBar, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FullScreenImageViewerProps {
  visible: boolean;
  imageUrl: string | null;
  onClose: () => void;
  caption?: string;
}

const FullScreenImageViewer: React.FC<FullScreenImageViewerProps> = ({
  visible,
  imageUrl,
  onClose,
  caption,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <View className="flex-1 bg-black">
        <Pressable style={{ flex: 1 }} onPress={onClose}>
          {imageUrl && (
            <Image
              source={{ uri: imageUrl }}
              style={{ flex: 1 }}
              contentFit="contain"
            />
          )}
        </Pressable>
        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            top: insets.top + 8,
            right: 16,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "rgba(0,0,0,0.5)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="close" size={24} color="#fff" />
        </Pressable>
        {caption ? (
          <Text
            numberOfLines={3}
            style={{
              position: "absolute",
              bottom: insets.bottom + 16,
              left: 24,
              right: 24,
              textAlign: "center",
              fontSize: 14,
              color: "rgba(255,255,255,0.8)",
            }}
          >
            {caption}
          </Text>
        ) : null}
      </View>
    </Modal>
  );
};

export default FullScreenImageViewer;
