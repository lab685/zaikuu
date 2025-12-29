import Toast from "react-native-toast-message";
import * as ClipboardUtils from "./clipboardUtils";

const handleCopyText = async (
  value: string | undefined,
  successMessage: string,
  errorMessage: string
) => {
  if (value) {
    const success = await ClipboardUtils.setString(value);
    if (success) {
      Toast.show({
        type: "success",
        text1: "Copied",
        text2: successMessage,
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Failed to copy",
        text2: errorMessage,
      });
    }
  }
};

export const handleCopyPhone = async (phone: string | undefined) => {
  return handleCopyText(
    phone,
    "Phone number copied to clipboard",
    "Unable to copy phone number to clipboard"
  );
};

export const handleCopyEmail = async (email: string | undefined) => {
  return handleCopyText(
    email,
    "Email copied to clipboard",
    "Unable to copy email to clipboard"
  );
};

export const formatCategoryName = (category: string | null | undefined) => {
  if (typeof category !== "string") {
    return "";
  }

  const trimmed = category.trim();
  if (trimmed.length === 0) {
    return "";
  }

  return trimmed
    .split("_")
    .filter((word) => word.length > 0)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};
