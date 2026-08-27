import { Ionicons } from "@expo/vector-icons";
import { NotificationType } from "@/models/enums";

export const getNotificationIcon = (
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
    case NotificationType.REVIEW_RECEIVED:
      return "star";
    case NotificationType.PROMOTION:
      return "pricetag";
    default:
      return "notifications";
  }
};

export const getNotificationColor = (type: NotificationType): string => {
  switch (type) {
    case NotificationType.NEW_ORDER:
      return "#10B981";
    case NotificationType.ORDER_UPDATE:
      return "#3B82F6";
    case NotificationType.CHAT_MESSAGE:
      return "#8B5CF6";
    case NotificationType.PAYMENT_UPDATE:
      return "#F59E0B";
    case NotificationType.STORE_UPDATE:
      return "#EF4444";
    case NotificationType.SYSTEM_ANNOUNCEMENT:
      return "#6B7280";
    case NotificationType.REVIEW_RECEIVED:
      return "#FBBF24";
    case NotificationType.PROMOTION:
      return "#EC4899";
    default:
      return "#FF231F";
  }
};

export const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return "Just now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays < 7) return `${diffInDays}d ago`;

  return date.toLocaleDateString();
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};