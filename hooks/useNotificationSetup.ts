// ==================================================================
// NOTIFICATION SETUP HOOK
// ==================================================================

import { useAuth } from "@/contexts/AuthContext";
import { notificationService } from "@/utils/notificationService";
import { useEffect } from "react";

export function useNotificationSetup() {
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      // Initialize notification service for the authenticated user
      notificationService.initialize(user.id).catch((error) => {
        console.error("Failed to initialize notification service:", error);
      });

      // Cleanup function
      return () => {
        notificationService.cleanup().catch((error) => {
          console.error("Failed to cleanup notification service:", error);
        });
      };
    }
  }, [isAuthenticated, user?.id]);

  // Return notification service methods for manual use if needed
  return {
    notificationService,
  };
}
