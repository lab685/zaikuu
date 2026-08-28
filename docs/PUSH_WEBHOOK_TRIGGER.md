# Push Webhook Trigger — Incident, Root Cause, and Fix

## TL;DR

After a local `npx supabase db reset`, the `convert_cart_to_order_atomic` RPC started failing with:

```
{
  "code": "3F000",
  "message": "schema \"net\" does not exist"
}
```

**Root cause chain:**
1. `convert_cart_to_order_atomic` inserts an order
2. `orders` AFTER INSERT trigger fires → inserts a notification
3. `notifications` AFTER INSERT trigger `"send push notifications"` fires
4. That trigger calls `supabase_functions.http_request` → `net.http_post`
5. **`pg_net` extension was missing** — it existed in the local DB as untracked manual state, wiped by `db reset`
5. **Bonus issue**: the trigger hardcoded the **production** edge function URL + a **production service-role JWT** (committed in the base schema dump). Local events were leaking HTTP calls to prod.

---

## Incident Timeline

| Date | Event |
|------|-------|
| 2025-11-16 | Base schema dump (`20251116130956_remote_schema.sql`) captured the `send push notifications` trigger with hardcoded prod URL + JWT |
| ~2025-2026 | Someone manually ran `CREATE EXTENSION pg_net;` in local DB (likely via Supabase Dashboard → Database Webhooks UI). Never captured in a migration. |
| 2026-08-29 | Developer ran `npx supabase db reset` to apply new RLS policies → wiped `pg_net` → checkout RPC failed |
| 2026-08-29 | Investigation revealed the hardcoded prod URL/JWT leak |

---

## Root Cause Analysis

```
┌─────────────────────────────────────────────────────────────────────┐
│ convert_cart_to_order_atomic()                                      │
│   └─► INSERT INTO orders ...                                        │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ orders AFTER INSERT trigger (orders_notifications_trigger)          │
│   └─► INSERT INTO notifications (user_id, type=1, ...)              │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ notifications AFTER INSERT trigger "send push notifications"        │
│   EXECUTE FUNCTION supabase_functions.http_request(                 │
│     'https://wnjxxekxcbcvhxfhreht.supabase.co/functions/v1/push',  │
│     'POST',                                                         │
│     '{Authorization: Bearer <PROD_SERVICE_ROLE_JWT>}',             │
│     '{}', '5000')                                                   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ supabase_functions.http_request (SECURITY DEFINER)                  │
│   └─► net.http_post(url, payload, params, headers, timeout)        │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│ ERROR: schema "net" does not exist                                  │
│ (pg_net extension missing — never in any migration, wiped by reset) │
└─────────────────────────────────────────────────────────────────────┘
```

**Why it worked before:**
- The `pg_net` extension was manually installed in the local Postgres container
- `db reset` recreates the database from migrations only → any untracked state (manually installed extensions, schema changes, data) is lost
- The hardcoded prod URL meant local notifications were actually sent to prod's edge function with a prod service-role key — a cross-environment leak and credential exposure

---

## The Fix (This Session's Migrations)

| Migration | Purpose |
|-----------|---------|
| `20260829000003_add_pg_net_extension.sql` | `CREATE EXTENSION IF NOT EXISTS pg_net;` — makes the extension reproducible |
| `20260829000004_make_push_webhook_env_aware.sql` | Replaces the hardcoded trigger with an env-aware function reading URL from `app_settings` |
| `supabase/seed.sql` (new) | Local override: enables local webhook pointing at local edge runtime |

**Also in this session (related but separate):**
- `20260829000001_fix_buyer_cancel_order_history.sql` — RLS policies for buyer order cancellation
- `20260829000002_fix_security_invoker_views.sql` — Views with `SECURITY INVOKER` to fix Supabase linter warnings

---

## How It Works Now

### Environment Matrix

| Environment | `push_webhook_url` | Behavior |
|-------------|---------------------|----------|
| **Local (after `db reset`)** | `http://kong:8000/functions/v1/push` | Webhook enabled → local edge runtime; no outbound HTTP to prod |
| **Production (after `db push`)** | Prod URL (seeded by migration); **auth key set manually via dashboard** | Pushes work; auth key never in repo |
| **Local (optional disable)** | Set to `''` | Webhook disabled; checkout works |

### Data Flow After Fix

```
INSERT INTO notifications
      │
      ▼
notify_push_webhook() (SECURITY DEFINER)
      │
      ├─► SELECT value FROM app_settings WHERE key='push_webhook_url'
      │
      ├─► IF url IS NULL OR url = '' → RETURN NEW (silent no-op)
      │
      └─► net.http_post(url, payload, headers, 5000) → edge function
```

---

## Operations Runbook

### 1. Local Development (Default)

```bash
npx supabase start
npx supabase db reset  # applies migrations + seed.sql → webhook ENABLED at local edge runtime
```

Local push notifications are **enabled by default** — the webhook fires at the local edge runtime (`http://kong:8000/functions/v1/push`). No outbound calls to prod.

### 2. Local Webhook (Default Behavior)

On `db reset`, `supabase/seed.sql` runs and sets:
- `push_webhook_url` → `http://kong:8000/functions/v1/push` (local edge runtime via Kong)
- `push_webhook_auth` → local secret key (value doesn't matter locally — nothing verifies it)

The local edge runtime is served automatically by `supabase start` (config.toml: `[edge_runtime] enabled = true`). Functions in `supabase/functions/` are auto-served.

**Connectivity from DB container:** Postgres container reaches the edge runtime via Docker network alias `kong` (port 8000). Fallbacks if `kong` alias doesn't resolve:
- Full container name: `http://supabase_kong_zaikuu:8000/functions/v1/push`
- Host bridge (Docker Desktop): `http://host.docker.internal:54321/functions/v1/push`

> **Note**: The local Postgres runs in a Docker container. `localhost` / `127.0.0.1` inside that container is the container itself, not your host. Use `kong` (network alias), the full container name, or `host.docker.internal` (Docker Desktop).

### 3. Disabling Local Webhook (Optional)

If you need to disable the webhook locally:

```sql
UPDATE public.app_settings SET value = '' WHERE key = 'push_webhook_url';
```

### 4. Production — Secure Setup (No Secrets in Repo)

The migration seeds the **URL only** (public endpoint). The **auth key is NEVER in the repo** — set it once via the Supabase Dashboard after your first `db push`.

**Recommended sequence for production:**

```bash
# 1. (Optional, ideal) Rotate service key NOW → old leaked key (git history) dies
#    Supabase Dashboard → Settings → API → Rotate JWT secret / legacy keys
#    Warning: rotating the JWT secret ALSO invalidates the app's `anon` key
#    → shipped builds need the new key (or migrate to new `sb_secret_`-style keys for individual revocation)

# 2. Push migrations to prod
npx supabase db push

# 3. One-time SQL in prod dashboard (SQL Editor):
INSERT INTO public.app_settings (key, value)
VALUES ('push_webhook_auth', '<key from Dashboard → Settings → API>')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
```

**What if you forget step 3?** The webhook 401s (visible in `net._http_response` / function logs). Realtime in-app notifications are unaffected. A forgotten step fails visibly, not silently.

**Future rotations:** Same one-line UPDATE. Nothing else.

### 5. Production — Rotate Service Role Key (Recommended)

The original service-role JWT is committed in git history (base schema dump + our old migration). **Rotate it eventually.**

```sql
-- In Supabase Dashboard → SQL Editor (on prod project):
UPDATE public.app_settings
SET value = '<NEW_SERVICE_ROLE_KEY_FROM_DASHBOARD>'
WHERE key = 'push_webhook_auth';
```

No code/migration changes needed — the trigger reads the key at runtime.

> **Blast-radius note:** Rotating the JWT secret invalidates **both** legacy keys — your shipped app's `anon` key breaks until you update it (or migrate to the new `sb_secret_`-style keys for individual revocation). Since your repo is (presumably) private, this is a "do it eventually" item, not a fire drill.

---

## Verification Steps

### After Local `db reset`

```bash
# 1. Confirm pg_net is installed
npx supabase db query "SELECT extname FROM pg_extension WHERE extname = 'pg_net';"

# 2. Confirm trigger now uses notify_push_webhook()
npx supabase db query "SELECT tgname, pg_get_triggerdef(oid) FROM pg_trigger WHERE tgrelid='notifications'::regclass AND NOT tgisinternal;"

# 3. Confirm local override applied (URL points to local edge runtime)
npx supabase db query "SELECT key, value FROM public.app_settings WHERE key IN ('push_webhook_url','push_webhook_auth');"

# 4. Connectivity probe — from inside Postgres, hit the local edge runtime
npx supabase db query "SELECT net.http_get('http://kong:8000/functions/v1/push');"
# Then check response:
npx supabase db query "SELECT * FROM net._http_response ORDER BY created_at DESC LIMIT 1;"
# Any HTTP status code = reachability confirmed

# 5. Functional test — full chain: cart → order → notification → webhook
# In app: add item to cart → place order → should complete without 400
# Check webhook fired:
npx supabase db query "SELECT * FROM net._http_response ORDER BY created_at DESC LIMIT 1;"
# Should show a POST to /functions/v1/push with notification payload

# 6. Edge function logs (optional):
docker logs supabase_edge_runtime_zaikuu | tail -20
```

### Expected Outputs

```
# Step 1
 extname
---------
 pg_net

# Step 2
              tgname              |                    pg_get_triggerdef
----------------------------------+----------------------------------------------------------
 send push notifications          | CREATE TRIGGER "send push notifications" AFTER INSERT ON public.notifications FOR EACH ROW EXECUTE FUNCTION public.notify_push_webhook()

# Step 3
         key         | value
---------------------+------------------------------------------------
 push_webhook_url    | http://kong:8000/functions/v1/push
 push_webhook_auth   | sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz

# Step 4
 id | status_code | ... | body
----+-------------+-----+------
  1 |         405 | ... | {"message":"Method Not Allowed"}
# (405 = reachable; edge function only accepts POST)
```

### Your Manual Device Check (Push on Device)

To actually SEE a push notification on a device locally:

1. **Development build** — Expo Go does NOT support push notifications. Build: `eas build --profile development`
2. **Local env** — `ACTIVE_DB_ENV = "local"` in `config/database.ts` (or `.env`) so the app registers its Expo push token in the **local** `push_notification_tokens`
3. **App in BACKGROUND** at send time — the edge function skips foreground devices (see `is_app_in_foreground` logic in `supabase/functions/push/index.ts:45`)
4. Place an order (or any notification-triggering action) → push arrives on device

If push doesn't arrive, check `net._http_response` for the POST result and `docker logs supabase_edge_runtime_zaikuu` for the edge function's console output.

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| `schema "net" does not exist` | `pg_net` not installed | `CREATE EXTENSION pg_net;` or run `db reset` |
| Push notifications not arriving on prod | `app_settings` missing prod URL/key | Run prod setup SQL (see "Production — Secure Setup") |
| Local `db reset` then checkout fails with 400 | `seed.sql` didn't run / `app_settings` has wrong URL | Re-run `npx supabase db reset`; check `seed.sql` exists |
| `PGRST200` on reviews | Join using `profiles` instead of `users` | Fixed in `api/reviews/ReviewsClient.ts` → `buyer:users!reviews_buyer_id_fkey` |
| 403 RLS on order cancel | Missing buyer cancel policies | Migration `20260829000001_fix_buyer_cancel_order_history.sql` |
| Local `db reset` → `kong` alias not resolving | Docker network alias issue | Edit `seed.sql` to use fallback: `host.docker.internal:54321` or full container name |
| Push sent but device doesn't receive | Device was in foreground at send time | Background the app before the action; check `is_app_in_foreground` |
| Push works on prod but not local | Using Expo Go / not dev build | Use `eas build --profile development`; Expo Go doesn't support push |
| Webhook fires but edge function logs show nothing | Edge function not running | Check `supabase status` → Edge Functions running? `supabase functions logs push` |

---

## Files Changed in This Fix

| File | Type | Description |
|------|------|-------------|
| `supabase/migrations/20260829000003_add_pg_net_extension.sql` | Migration | Installs `pg_net` |
| `supabase/migrations/20260829000004_make_push_webhook_env_aware.sql` | Migration | New env-aware trigger + `app_settings` table + prod URL seed (no auth key) |
| `supabase/seed.sql` | Seed (local-only) | Enables local webhook pointing at local edge runtime |
| `docs/PUSH_WEBHOOK_TRIGGER.md` | Doc | This document |
| `README.md` | Doc | Added Supabase/Database section with link |

---

## Security Notes

- The original service-role JWT was hardcoded in the base schema dump (`20251116130956_remote_schema.sql` line 2380) — **it exists in git history**. The rotation step above is recommended.
- `app_settings` table has RLS enabled with **no policies** → not readable via anon/authenticated PostgREST API. Only the SECURITY DEFINER trigger function (runs as `postgres`) and service role can read it.
- Local webhook is enabled by default but fires at the **local** edge runtime — no cross-environment calls.
- Prod auth key is **never in the repo** — set once via Dashboard → SQL Editor. Rotation = same one-line UPDATE.

---

## Optional Future Upgrade (Not Done)

Deploy the push function with `verify_jwt = false` (in `config.toml` under `[functions.push]`) and add a dedicated webhook secret checked inside the function. Then the service key plays no role in the webhook chain, and rotations never touch it.

---

## Related Documentation

- `docs/MULTI_DEVICE_SUPPORT.md` — `is_app_in_foreground` logic used by push edge function
- `docs/SMART_NOTIFICATION_SYSTEM.md` — Notification architecture overview
- `docs/DEVICE_TRACKING_FIX.md` — App state tracking implementation
- `supabase/functions/push/index.ts` — Push edge function source (filters foreground devices)
- `AGENTS.md` — Project conventions, env selection, commands