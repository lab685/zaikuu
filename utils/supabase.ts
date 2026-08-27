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

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
