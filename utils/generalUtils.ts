import Toast from "react-native-toast-message";
import * as ClipboardUtils from "./clipboardUtils";

export const handleCopyPhone = async (phone: string | undefined) => {
  if (phone) {
    const success = await ClipboardUtils.setString(phone);
    if (success) {
      Toast.show({
        type: "success",
        text1: "Copied",
        text2: "Phone number copied to clipboard",
      });
    }
  }
};

export const handleCopyEmail = async (email: string | undefined) => {
  if (email) {
    const success = await ClipboardUtils.setString(email);
    if (success) {
      Toast.show({
        type: "success",
        text1: "Copied",
        text2: "Email copied to clipboard",
      });
    }
  }
};

export const formatCategoryName = (category: string) => {
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};
