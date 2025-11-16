// ==================================================================
// PUSH NOTIFICATION SUPABASE EDGE FUNCTION
// ==================================================================

import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";

interface PushNotificationRequest {
  user_ids?: string[];
  tokens?: string[];
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: boolean | string;
  badge?: number;
  priority?: "normal" | "high";
  channelId?: string;
}

interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: boolean | string;
  badge?: number;
  priority?: "normal" | "high";
  channelId?: string;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
          "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Parse request body
    const requestBody: PushNotificationRequest = await req.json();
    const {
      user_ids,
      tokens,
      title,
      body,
      data,
      sound = "default",
      badge,
      priority = "high",
      channelId,
    } = requestBody;

    let pushTokens: string[] = [];

    // Get tokens from database if user_ids provided
    if (user_ids && user_ids.length > 0) {
      const { data: tokenData, error } = await supabaseClient
        .from("push_notification_tokens")
        .select("token")
        .in("user_id", user_ids)
        .eq("is_active", true);

      if (error) {
        throw new Error(`Failed to fetch push tokens: ${error.message}`);
      }

      pushTokens = tokenData?.map((t) => t.token) || [];
    }

    // Use provided tokens if no user_ids
    if (tokens && tokens.length > 0) {
      pushTokens = [...pushTokens, ...tokens];
    }

    if (pushTokens.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "No push tokens found",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Prepare push messages
    const messages: ExpoPushMessage[] = pushTokens.map((token) => ({
      to: token,
      title,
      body,
      data,
      sound,
      badge,
      priority,
      channelId,
    }));

    // Send to Expo Push API
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(messages),
    });

    const result = await response.json();

    // Log the notification for debugging
    console.log(`Sent ${messages.length} push notifications:`, {
      title,
      body,
      tokens: pushTokens.length,
      result: result.data?.length || 0,
    });

    return new Response(
      JSON.stringify({
        success: true,
        sent_count: messages.length,
        expo_response: result,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    console.error("Push notification error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/push' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
