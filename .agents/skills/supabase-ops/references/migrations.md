# Supabase Migrations & RLS Guidelines for Zaikuu

## 1. Migration File Structure & Naming

Migrations reside in `supabase/migrations/`.
- Naming format: `YYYYMMDDHHMMSS_<feature_or_fix>.sql`
- Example: `20260301000001_add_order_cancellation_reason.sql`

## 2. Standard Table Template with RLS

When creating new database entities, follow this standard pattern:

```sql
-- 1. Create table
CREATE TABLE IF NOT EXISTS public.user_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Users can view only their own logs
CREATE POLICY "Users can view own activity logs"
ON public.user_activity_logs
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can insert their own logs
CREATE POLICY "Users can insert own activity logs"
ON public.user_activity_logs
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 4. Create Indexes for foreign keys and query filters
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_user_id ON public.user_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_created_at ON public.user_activity_logs(created_at DESC);
```

## 3. Handling User Roles (Student vs Vendor)

Zaikuu uses user roles defined in `profiles` and custom enums. When writing policies that distinguish between students and vendors:

```sql
-- Example: Vendors can update only products belonging to their store
CREATE POLICY "Vendors can update store products"
ON public.products
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.stores
        WHERE stores.id = products.store_id
          AND stores.vendor_id = auth.uid()
    )
);
```

## 4. Useful Supabase CLI Commands

- `npx supabase status` : Check local Docker container status (API, DB, Studio).
- `npx supabase db diff -f <migration_name>` : Generate migration file from changes made via Supabase Studio UI.
- `npx supabase db lint` : Check SQL files for schema issues or missing indexes.
