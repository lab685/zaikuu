// ==================================================================
// NOTIFICATION SETUP HOOK
// ==================================================================

import { notificationService } from "@/utils/notificationService";
import { useEffect } from "react";
import { useCurrentUser, useGetToken } from "./useAuth";

export function useNotificationSetup() {
  const { authState: isAuthenticated } = useGetToken();
  const { data } = useCurrentUser();
  const user = data?.user;

  useEffect(() => {
    if (isAuthenticated && user?.user_id) {
      // Initialize notification service for the authenticated user
      notificationService.initialize(user.user_id).catch((error) => {
        console.error("Failed to initialize notification service:", error);
      });

      // Cleanup function
      return () => {
        notificationService.cleanup().catch((error) => {
          console.error("Failed to cleanup notification service:", error);
        });
      };
    }
  }, [isAuthenticated, user?.user_id]);

  // Return notification service methods for manual use if needed
  return {
    notificationService,
  };
}
