import { imageUpload } from "@/api/imagesClient";
import { useMutation } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

export const useImageUpload = () => {
  return useMutation({
    mutationFn: ({ file, userId }: { file: File; userId: string }) =>
      imageUpload(file, userId),
    onError: (error) => {
      console.error("Error uploading image:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message,
      });
    },
  });
};
