---
name: supabase-ops
description: Comprehensive operational workflows for Supabase in the Zaikuu project. Use when creating or applying database migrations, generating TypeScript types from the database schema, deploying/testing Supabase Edge Functions, verifying Row Level Security (RLS) policies, or troubleshooting database connections.
---

# Supabase Operations Specialist (`supabase-ops`)

This skill provides standard operating procedures, commands, and best practices for managing Supabase database migrations, TypeScript type generation, Row Level Security (RLS) policies, and Edge Functions in the **Zaikuu** project.

---

## 1. Project Supabase Architecture

- **Config & Schema**: `supabase/config.toml`
- **Migrations Directory**: `supabase/migrations/`
- **Edge Functions**: `supabase/functions/` (e.g., `push/index.ts` for Expo push notifications)
- **Client Configuration**: `utils/supabase.ts` (uses `@supabase/supabase-js` with AsyncStorage for React Native auth session persistence)
- **TypeScript Models**: `models/database.ts` & domain models (`models/*Models.ts`)

---

## 2. Common Workflows

### A. Creating & Applying Migrations

1. **Create a new migration file**:
   ```bash
   npx supabase migration new <migration_name>
   ```
   *Creates a timestamped SQL file in `supabase/migrations/` (e.g., `YYYYMMDDHHMMSS_<migration_name>.sql`).*

2. **Apply migrations to local database**:
   ```bash
   npx supabase migration up
   ```
   Or reset local database to a clean state with all migrations:
   ```bash
   npx supabase db reset
   ```

3. **Push migrations to remote project**:
   ```bash
   npx supabase db push
   ```

For detailed migration patterns and RLS policy guidelines, see [references/migrations.md](./references/migrations.md).

---

### B. Generating TypeScript Types

Keep TypeScript entity models in sync with the database schema:

1. **Generate types from local instance**:
   ```bash
   npx supabase gen types typescript --local > models/database.types.ts
   ```

2. **Generate types from linked remote project**:
   ```bash
   npx supabase gen types typescript --linked > models/database.types.ts
   ```

3. **Update model interfaces**:
   Review generated types and ensure `models/database.ts` and domain models (such as `models/ordersModels.ts`, `models/productsModels.ts`, `models/notificationsModels.ts`) reflect any new tables, columns, or relations.

For more details on types integration, see [references/types.md](./references/types.md).

---

### C. Developing & Deploying Edge Functions

The project includes edge functions for background tasks (e.g., Expo push notifications processing in `supabase/functions/push`).

1. **Serve functions locally**:
   ```bash
   npx supabase functions serve push --no-verify-jwt
   ```

2. **Deploy function to Supabase**:
   ```bash
   npx supabase functions deploy push
   ```

3. **Set function environment secrets**:
   ```bash
   npx supabase secrets set EXPO_ACCESS_TOKEN=your_token
   ```

For edge functions guidelines, see [references/edge-functions.md](./references/edge-functions.md).

---

## 3. Best Practices & Safety Checklist

- [ ] **Always enable RLS** on new tables (`ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`).
- [ ] **Follow existing schema naming conventions**: `snake_case` for columns and tables, UUID primary keys (`id UUID PRIMARY KEY DEFAULT gen_random_uuid()`), and `TIMESTAMPTZ` for timestamps.
- [ ] **Never hardcode secrets** in migration files or client code. Use `process.env.EXPO_PUBLIC_SUPABASE_URL` and `process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- [ ] **Test Realtime & Push channels** when adding triggers or webhook notifications.
