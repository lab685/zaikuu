import { imageUpload } from "@/clients/imageClient";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

export const useImageUpload = () => {
  return useMutation({
    mutationFn: ({ userId, uri }: { userId: string; uri: string }) =>
      imageUpload(userId, uri),
    onError: (error) => {
      console.error("Error uploading image:", error);
      Toast.show({
        type: "error",
        text1: "Error uploading image",
        text2: error.message,
      });
    },
  });
};
