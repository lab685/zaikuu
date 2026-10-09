import { showInfoToast } from "@/utils/toastUtils";
import { router } from "expo-router";

export interface MenuOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  action: () => void;
  requiresAuth?: boolean;
}

/**
 * Handle authentication required actions
 */
export const handleAuthAction = (actionName: string) => {
  showInfoToast("Login Required", `Please log in to access ${actionName}`);
  setTimeout(() => router.push("/auth/login"), 1000);
};

/**
 * Get menu options for the profile screen
 */
export const getMenuOptions = (isAuthenticated: boolean): MenuOption[] => [
  {
    id: "1",
    title: "Edit Profile",
    subtitle: "Update your personal information",
    icon: "person",
    action: () =>
      isAuthenticated
        ? router.push("/profile/edit")
        : handleAuthAction("profile editing"),
    requiresAuth: true,
  },
  {
    id: "2",
    title: "Delivery Addresses",
    subtitle: "Manage your delivery locations",
    icon: "location-on",
    action: () =>
      isAuthenticated
        ? router.push("/profile/addresses")
        : handleAuthAction("address management"),
    requiresAuth: true,
  },
  {
    id: "3",
    title: "Order History",
    subtitle: "View your past orders",
    icon: "history",
    action: () => router.push("/(tabs)/orders?tab=history"),
    requiresAuth: true,
  },
  {
    id: "4",
    title: "Favorites",
    subtitle: "Your favorite vendors and items",
    icon: "favorite",
    action: () =>
      isAuthenticated
        ? router.push("/profile/favorites")
        : handleAuthAction("favorites"),
    requiresAuth: true,
  },
  {
    id: "5",
    title: "Notifications",
    subtitle: "Manage notification preferences",
    icon: "notifications",
    action: () =>
      isAuthenticated
        ? router.push("/notifications")
        : handleAuthAction("notifications"),
    requiresAuth: true,
  },
  {
    id: "6",
    title: "Messages",
    subtitle: "Chat with vendors and support",
    icon: "message",
    action: () =>
      isAuthenticated ? router.push("/chat") : handleAuthAction("messages"),
    requiresAuth: true,
  },
  {
    id: "7",
    title: "Settings",
    subtitle: "Account settings and preferences",
    icon: "settings",
    action: () =>
      isAuthenticated
        ? router.push("/profile/settings")
        : handleAuthAction("settings"),
    requiresAuth: true,
  },
  {
    id: "8",
    title: "Help & Support",
    subtitle: "Get help and contact support",
    icon: "help",
    action: () => router.push("/help"),
    requiresAuth: false,
  },
  {
    id: "9",
    title: "About",
    subtitle: "Learn more about Zaikuu",
    icon: "info",
    action: () => router.push("/about"),
    requiresAuth: false,
  },
];

/**
 * Get user initials for avatar
 */
export const getUserInitials = (firstName?: string): string => {
  return firstName?.charAt(0).toUpperCase() ?? "U";
};
