import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";

import { BottomSheet } from "./BottomSheet";

interface ImagePickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onImageSelected: (uri: string, type: string, name: string) => void;
  title?: string;
  allowsEditing?: boolean;
}

export const ImagePickerSheet: React.FC<ImagePickerSheetProps> = ({
  visible,
  onClose,
  onImageSelected,
  title = "Select Image",
  allowsEditing = true,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const handleCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permission Required",
          text2: "Please grant camera access to take a photo",
        });
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        onImageSelected(
          result.assets[0].uri,
          "image/jpeg",
          `photo_${Date.now()}.jpg`
        );
        onClose();
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to take photo. Please try again.",
      });
    }
  };

  const handleGallery = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permission Required",
          text2: "Please grant photo library access to select a photo",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        onImageSelected(
          result.assets[0].uri,
          "image/jpeg",
          `photo_${Date.now()}.jpg`
        );
        onClose();
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to pick image. Please try again.",
      });
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.container}>
        <TouchableOpacity
          style={[styles.option, { borderBottomColor: colors.border }]}
          onPress={handleCamera}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: colors.success + "1A" },
            ]}
          >
            <Ionicons name="camera" size={24} color="#4CAF50" />
          </View>
          <Text style={[styles.optionText, { color: colors.text }]}>
            Take Photo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { borderBottomColor: colors.border }]}
          onPress={handleGallery}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: colors.success + "1A" },
            ]}
          >
            <Ionicons name="images" size={24} color="#4CAF50" />
          </View>
          <Text style={[styles.optionText, { color: colors.text }]}>
            Choose from Gallery
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
});
