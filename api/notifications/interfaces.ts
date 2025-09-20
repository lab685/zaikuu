// ==================================================================
// NOTIFICATIONS API INTERFACES
// ==================================================================

export * from "@/models";

// Additional API-specific interfaces can be added here if needed
export interface NotificationBatchRequest {
  user_ids: string[];
  type: import("@/models").NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface NotificationBatchResponse {
  success_count: number;
  failure_count: number;
  failed_user_ids: string[];
}

export interface RegisterPushTokenRequest {
  token: string;
  platform: "ios" | "android" | "web";
}

export interface RegisterPushTokenResponse {
  success: boolean;
  token_id: string;
}
