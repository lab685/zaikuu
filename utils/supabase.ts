import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
import { getActiveDatabaseConfig } from "@/config/database";

const {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  env,
} = getActiveDatabaseConfig();

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(`Missing Supabase config for environment "${env}"`);
}

if (__DEV__) {
  console.log(`[supabase] Using ${env} database: ${supabaseUrl}`);
}

// The API gateway sometimes returns plain text (e.g. "Too Many Requests")
// instead of JSON; without this guard supabase-js throws an unparseable
// "JSON parse error: unexpected character" at the user.
const fetchWithJsonGuard: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  const contentType = res.headers.get("content-type") ?? "";
  if (!res.ok && !contentType.includes("application/json")) {
    const text = (await res.text()).trim();
    return new Response(
      JSON.stringify({
        code: res.status,
        error_code: "gateway_error",
        msg: text.slice(0, 200) || `HTTP ${res.status}`,
      }),
      { status: res.status, headers: { "Content-Type": "application/json" } }
    );
  }
  return res;
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: fetchWithJsonGuard,
  },
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
