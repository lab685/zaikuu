-- ============================================================================
-- Local development seed (runs ONLY on `npx supabase db reset`)
--
-- Overrides migration-seeded prod URL so local DBs hit the LOCAL edge runtime
-- served by `supabase start`. To test pushes locally, the webhook is enabled
-- by default pointing at the local edge function. To disable locally, set
-- push_webhook_url to ''.
-- ============================================================================

-- Enable push webhook locally (points to local edge runtime via Kong)
UPDATE public.app_settings
SET value = 'http://kong:8000/functions/v1/push'
WHERE key = 'push_webhook_url';

-- Optional fallback if 'kong' alias doesn't resolve in your Docker setup:
-- UPDATE public.app_settings SET value = 'http://supabase_kong_zaikuu:8000/functions/v1/push' WHERE key = 'push_webhook_url';
-- UPDATE public.app_settings SET value = 'http://host.docker.internal:54321/functions/v1/push' WHERE key = 'push_webhook_url';

-- Auth header (value doesn't matter locally — nothing verifies it; seeded for realism)
INSERT INTO public.app_settings (key, value)
VALUES ('push_webhook_auth', 'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- To disable locally: uncomment the next line and comment the URL line above
-- UPDATE public.app_settings SET value = '' WHERE key = 'push_webhook_url';