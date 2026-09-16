-- ============================================================================
-- make_push_webhook_env_aware
--
-- Replace the hardcoded prod push webhook trigger with an environment-aware
-- version that reads its URL from app_settings.
--
-- Problem: the original trigger called supabase_functions.http_request with a
-- hardcoded production URL and service-role JWT. After a local db reset, the
-- pg_net extension was missing (never in migrations), causing "schema net does
-- not exist" errors on checkout. Also, local events were leaking to prod.
--
-- Solution:
-- 1. Create app_settings table for runtime config (RLS locked, only trigger reads)
-- 2. New trigger function reads URL from settings; disabled when URL empty
-- 3. Seed prod URL in migration (zero-touch prod URL); local seed.sql enables
--    local webhook; auth key is NEVER seeded — set once via prod dashboard
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Runtime settings table (locked to service role / postgres via RLS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
-- No policies = no anon/authenticated access via API. Trigger (SECURITY DEFINER)
-- and service role can still read.

-- ----------------------------------------------------------------------------
-- 2. New trigger function (env-aware, silent no-op when disabled)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_push_webhook()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_url   text;
  v_auth  text;
  v_headers jsonb;
  v_payload jsonb;
BEGIN
  -- Read webhook URL
  SELECT value INTO v_url
  FROM public.app_settings
  WHERE key = 'push_webhook_url';

  -- Disabled / not configured → silent no-op
  IF v_url IS NULL OR v_url = '' THEN
    RETURN NEW;
  END IF;

  -- Read auth token (may be null/empty)
  SELECT value INTO v_auth
  FROM public.app_settings
  WHERE key = 'push_webhook_auth';

  v_headers := jsonb_build_object(
    'Content-type', 'application/json',
    'Authorization', 'Bearer ' || COALESCE(v_auth, '')
  );

  -- Same payload shape the push edge function expects:
  -- {old_record, record, type, table, schema}
  v_payload := jsonb_build_object(
    'old_record', to_jsonb(OLD),    -- NULL on INSERT (AFTER INSERT trigger)
    'record',     to_jsonb(NEW),
    'type',       TG_OP,
    'table',      TG_TABLE_NAME,
    'schema',     TG_TABLE_SCHEMA
  );

  -- Fire-and-forget HTTP POST (matches supabase_functions.http_request timeout)
  PERFORM net.http_post(
    v_url,
    v_payload,
    '{}'::jsonb,         -- params
    v_headers,
    5000                 -- timeout_ms (matches original '5000' string)
  );

  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. Swap the trigger to use our function
-- ----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS "send push notifications" ON public.notifications;

CREATE TRIGGER "send push notifications"
  AFTER INSERT ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_push_webhook();

-- ----------------------------------------------------------------------------
-- 4. Seed prod URL only (URL is public; auth key NEVER goes in repo)
--    ON CONFLICT DO NOTHING so local seed.sql's override survives
--    on local db reset (migrations run first, then seed.sql).
-- ----------------------------------------------------------------------------
INSERT INTO public.app_settings (key, value) VALUES
  (
    'push_webhook_url',
    'https://wnjxxekxcbcvhxfhreht.supabase.co/functions/v1/push'
  )
ON CONFLICT (key) DO NOTHING;

-- ----------------------------------------------------------------------------
-- Prod auth key setup (one-time, run in Supabase Dashboard → SQL Editor):
-- INSERT INTO public.app_settings (key, value)
-- VALUES ('push_webhook_auth', '<key from Dashboard → Settings → API>')
-- ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
-- ----------------------------------------------------------------------------