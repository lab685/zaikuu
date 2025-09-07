import { Clipboard } from "react-native";
import Toast from "react-native-toast-message";

export const handleCopyPhone = (phone: string | undefined) => {
  if (phone) {
    Clipboard.setString(phone);
    Toast.show({
      type: "success",
      text1: "Copied",
      text2: "Phone number copied to clipboard",
    });
  }
};

export const handleCopyEmail = (email: string | undefined) => {
  if (email) {
    Clipboard.setString(email);
    Toast.show({
      type: "success",
      text1: "Copied",
      text2: "Email copied to clipboard",
    });
  }
};

export const formatCategoryName = (category: string) => {
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};
