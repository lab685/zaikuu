// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.
import { createClient } from "jsr:@supabase/supabase-js@2";
console.log("Hello from Functions with webhooks!");
const supabase = createClient(
  Deno.env.get("SUPABASE_URL"),
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
);
Deno.serve(async (req) => {
  const payload = await req.json();
  console.log("payload: ", payload);
  const { data } = await supabase
    .from("push_notification_tokens")
    .select("token")
    .eq("user_id", payload.record.user_id)
    .single();
  console.log("data: ", data);
  const res = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: data?.token,
      sound: "default",
      body: payload.record.body,
    }),
  }).then((res) => res.json());
  return new Response(JSON.stringify(res), {
    headers: {
      "Content-Type": "application/json",
    },
  });
}); // To invoke:
