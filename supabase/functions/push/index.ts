// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.
import { createClient } from "jsr:@supabase/supabase-js@2";

console.log("Push notification edge function started");

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    console.log("Notification payload:", payload);

    const notificationRecord = payload.record;
    const userId = notificationRecord.user_id;

    // Get ALL active push tokens for this user (supports multiple devices)
    const { data: tokens, error: tokenError } = await supabase
      .from("push_notification_tokens")
      .select("id, token, is_app_in_foreground, platform, device_name")
      .eq("user_id", userId)
      .eq("is_active", true);

    if (tokenError || !tokens || tokens.length === 0) {
      console.log("No active push tokens found for user:", userId);
      return new Response(
        JSON.stringify({
          success: false,
          message: "No active push tokens",
        }),
        {
          headers: { "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log(`Found ${tokens.length} active device(s) for user ${userId}`);

    // Only real Expo push tokens can receive pushes. Session rows registered
    // without a push token store a synthetic placeholder ("device-...") and
    // must be excluded, otherwise Expo's API returns per-message errors.
    const EXPO_TOKEN_PATTERN = /^(ExpoPushToken\[|ExponentPushToken\[)/;
    const pushCapableTokens = tokens.filter((token: any) =>
      EXPO_TOKEN_PATTERN.test(token.token ?? "")
    );

    if (pushCapableTokens.length === 0) {
      console.log("No push-capable tokens found for user:", userId);
      return new Response(
        JSON.stringify({
          success: true,
          message: "No push-capable tokens",
          devices_checked: tokens.length,
        }),
        {
          headers: { "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // Filter tokens: only send to devices where app is NOT in foreground
    const backgroundTokens = pushCapableTokens.filter(
      (token: any) => token.is_app_in_foreground !== true
    );

    if (backgroundTokens.length === 0) {
      console.log("All devices are in foreground, skipping push notifications");
      return new Response(
        JSON.stringify({
          success: true,
          message:
            "Skipped - all devices in foreground, using realtime instead",
          devices_checked: tokens.length,
          foreground_devices: pushCapableTokens.length,
        }),
        {
          headers: { "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log(
      `Sending push notifications to ${backgroundTokens.length} device(s) in background`
    );

    // Prepare push notifications for all background devices
    const pushMessages = backgroundTokens.map((tokenData: any) => ({
      to: tokenData.token,
      sound: "default",
      title: notificationRecord.title || "New Notification",
      body: notificationRecord.body,
      data: {
        ...(notificationRecord.data || {}),
        type: notificationRecord.type,
        notification_id: notificationRecord.id,
      },
      priority: "high",
      channelId: getChannelId(notificationRecord.type),
    }));

    // Send push notifications to Expo
    const pushResponse = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(pushMessages),
    });

    const result = await pushResponse.json();
    console.log("Push notification results:", result);

    return new Response(
      JSON.stringify({
        success: true,
        total_devices: tokens.length,
        push_capable_devices: pushCapableTokens.length,
        foreground_devices: pushCapableTokens.length - backgroundTokens.length,
        notifications_sent: backgroundTokens.length,
        results: result,
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error sending push notification:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});

// Helper function to determine notification channel
// notifications.type is an integer (models/enums.ts NotificationType):
// 0 = ORDER_UPDATE, 1 = NEW_ORDER, 2 = CHAT_MESSAGE, 7 = PROMOTION
function getChannelId(type: number): string {
  switch (type) {
    case 0:
    case 1:
      return "orders";
    case 2:
      return "chat";
    case 7:
      return "promotions";
    default:
      return "system";
  }
}
