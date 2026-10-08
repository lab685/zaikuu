// ============================================================================
// DATABASE ENVIRONMENT SWITCH
//
// Local development: change the ONE line below ("local" <-> "prod") and the
// running app reloads automatically - no dev server restart needed.
//
// EAS builds: this line is ignored because EXPO_PUBLIC_ACTIVE_ENV (set per
// profile in eas.json) takes priority. See eas.json.
// ============================================================================

export type DbEnv = "local" | "prod";

export const ACTIVE_DB_ENV: DbEnv = "local";

interface DatabaseConfig {
  url: string;
  anonKey: string;
}

const DATABASES: Record<DbEnv, DatabaseConfig> = {
  // `supabase start` - LAN IP so phones on the same Wi-Fi can reach it.
  // 127.0.0.1 only works for iOS sims / web. Update the IP if your PC's
  // Wi-Fi address changes (`ipconfig`). Android emulators would use 10.0.2.2.
  local: {
    url: "https://5700-117-255-178-174.ngrok-free.app",
    anonKey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0",
  },
  prod: {
    url: "https://wnjxxekxcbcvhxfhreht.supabase.co",
    anonKey:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Induanh4ZWt4Y2Jjdmh4ZmhyZWh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMzU0NDcsImV4cCI6MjA3MzcxMTQ0N30.LmObJOBqzCzDFZoBNEkmZqlBx0sAAuG9YbuliJpxwig",
  },
};

/**
 * Resolves the active database config. Build-time env override (eas.json)
 * wins over the file-level constant so shipped builds are always explicit.
 */
export function getActiveDbEnv(): DbEnv {
  const envOverride = process.env.EXPO_PUBLIC_ACTIVE_ENV?.toLowerCase();
  if (envOverride === "local" || envOverride === "prod") {
    return envOverride;
  }
  return ACTIVE_DB_ENV;
}

export function getActiveDatabaseConfig(): DatabaseConfig & { env: DbEnv } {
  const env = getActiveDbEnv();
  return { ...DATABASES[env], env };
}
