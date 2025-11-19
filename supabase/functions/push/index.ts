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

    // Get user's push token and app state
    const { data: tokenData, error: tokenError } = await supabase
      .from("push_notification_tokens")
      .select("token, is_app_in_foreground, platform")
      .eq("user_id", userId)
      .eq("is_active", true)
      .single();

    if (tokenError || !tokenData) {
      console.log("No active push token found for user:", userId);
      return new Response(
        JSON.stringify({
          success: false,
          message: "No active push token",
        }),
        {
          headers: { "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    console.log("Token data:", tokenData);

    // Check if app is in foreground
    // If app is in foreground, skip push notification (realtime will handle it)
    if (tokenData.is_app_in_foreground === true) {
      console.log("App is in foreground, skipping push notification");
      return new Response(
        JSON.stringify({
          success: true,
          message: "Skipped - app in foreground, using realtime instead",
        }),
        {
          headers: { "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    // App is in background or closed, send push notification
    console.log("App is in background, sending push notification");

    const pushPayload = {
      to: tokenData.token,
      sound: "default",
      title: notificationRecord.title || "New Notification",
      body: notificationRecord.body,
      data: {
        type: notificationRecord.type,
        notification_id: notificationRecord.id,
        ...(notificationRecord.data || {}),
      },
      priority: "high",
      channelId: getChannelId(notificationRecord.type),
    };

    const pushResponse = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(pushPayload),
    });

    const result = await pushResponse.json();
    console.log("Push notification result:", result);

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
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
function getChannelId(type: string): string {
  switch (type) {
    case "new_order":
    case "order_update":
      return "orders";
    case "chat_message":
      return "chat";
    default:
      return "system";
  }
}
