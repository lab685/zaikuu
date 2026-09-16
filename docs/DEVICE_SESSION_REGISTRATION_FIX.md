# Fix: Logged-In Devices Not Being Registered

**Date:** August 26, 2026
**Branch:** `deepanshu/fix-device-registration` (from `deepanshu/codeOptimization1.0`)
**Status:** ✅ Fixed — pending manual verification on device

---

> **Round 2 (same day):** after live testing, three more issues were found and
> fixed — slow/reactivation-failing registration (fast-path rewrite), no
> remote sign-out of removed devices (realtime + foreground validation), and
> missing security guardrails on the remove action (password confirmation,
> current-device protection). See "Round 2 Changes" below.

---

## The Problem

When logging in, no row was written to `push_notification_tokens`, so the
"Logged In Devices" screen (`app/profile/devices.tsx`) always showed
"No devices found". Database evidence confirmed it: all 4 existing rows had
`is_active = false` and `last_active_at` months stale.

## Root Cause

Two independent problems were found:

### Root Cause #1 — Stale LAN IP (why the first on-device test still failed)

`config/database.ts` pointed the local environment at
`http://10.35.61.247:54321`, an old Wi-Fi IP that is no longer assigned to the
PC (`ipconfig` showed the current IP as `192.168.138.92`). Every Supabase
request from the phone failed with `TypeError: Network request failed`
(including supabase-auth token refreshes). Database checks confirmed nothing
was ever written: not even the default `notification_preferences` row that
`initialize()` creates as its first step existed for the test user.

**Fix:** updated `local.url` in `config/database.ts` to
`http://192.168.138.92:54321`. Note this must be re-checked whenever the PC's
Wi-Fi IP changes (see AGENTS.md). The user data visible in `withAuth` logs came
from cached/offline react-query and auth storage, which masked the network
failure.

### Root Cause #2 — Device registration was coupled to push notifications

The only code path that inserted a device row was
`NotificationService.registerForPushNotifications()`, which silently bailed out
(returned `null`, inserting nothing) whenever any of these happened:

1. **Not a physical device** — `!Device.isDevice` returned early (emulator,
   simulator, web).
2. **Permissions denied** — early return.
3. **Expo push token failed** — e.g. FCM not initialized / missing
   `google-services.json` on an Android build, or running in Expo Go. This case
   even logged a warning ("Push notifications skipped…") but skipped the device
   insert entirely.

Result: the "Logged In Devices" feature died whenever push did, even though the
two are functionally independent. A secondary bug made things worse: when a new
token *was* inserted, `NotificationsClient.registerPushToken()` deactivated all
other tokens for the same user + platform, so at most one Android device could
ever appear active — breaking multi-device listing by design.

## Changes Made

### 1. `utils/notificationService.ts`

| Change | Reason | Problem solved |
|---|---|---|
| Renamed `registerForPushNotifications()` → `registerDeviceSession()` and restructured it so a device row is **always** written; push-token acquisition is now best-effort inside it | Device tracking must not depend on push working | Devices now register on emulators, Expo Go, denied permissions, and builds without FCM |
| Added `deviceIdentifier` field (set during registration) | Needed to key app-state updates on the stable device identity instead of the push token | Sessions without a push token can still report foreground/background state |
| `updateAppState()` now guards on `userId && deviceIdentifier` (previously required `pushToken`) and matches rows via `.eq("device_identifier", …)` | With no push token, `pushToken` is null and the old guard silently skipped every update; token matching would also fail | "Active Now" badge works for sessions registered without a push token |
| Removed private `updateDeviceInfo()` | Its job (patching device columns onto the row) is now done atomically in `registerDeviceSession()` on the client — one write instead of insert-then-update | No orphaned half-registered rows if the second update failed |

### 2. `api/notifications/NotificationsClient.ts`

| Change | Reason | Problem solved |
|---|---|---|
| Added new `registerDeviceSession(userId, request)` method: finds the existing row for `(user_id, device_identifier)` and reactivates/updates it, otherwise inserts a fresh one. Uses a synthetic fallback token `` `device-${userId}-${identifier}` `` when no Expo token is available, satisfying the `NOT NULL`/`UNIQUE` constraints on `token`. Handles unique-violation (23505) by clearing stale same-user rows holding that token and retrying once | A single idempotent upsert-by-device operation | One stable row per user per physical device; repeated logins reactivate instead of duplicating or doing nothing |
| Removed the mass-deactivate block in `registerPushToken()` (`UPDATE … SET is_active = false WHERE user_id = … AND platform = … AND token != …`) | It contradicted the multi-device feature: every new registration killed all other same-platform devices | Multiple devices per platform can now be active simultaneously (90-day staleness is already handled by the DB's `cleanup_old_push_tokens()`) |
| Added `MAX_ACTIVE_DEVICE_SESSIONS = 5` constant and private `enforceSessionLimit(userId)` method, called after every successful device-session registration. It counts active sessions for the user (ordered by `last_active_at` ascending) and deactivates the oldest ones beyond the cap | Requirement: limit concurrent sessions per account to 5 devices | A 6th login automatically logs out ("removes") the least-recently-active device session; the just-registered device can never evict itself since its `last_active_at` was just bumped |

### 3. `models/notificationsModels.ts`

Added `RegisterDeviceSessionRequest` interface (`expoPushToken?`, `platform`,
`device_name/model/brand/os_version`, `device_identifier`) — typed request for
the new client method.

### 4. `api/notifications/INotificationsClient.ts`

Added `registerDeviceSession` to the interface so the client keeps honoring its
contract.

### 5. `app/test-notifications.tsx`

Updated the call from the removed `registerForPushNotifications()` to
`registerDeviceSession()`.

## Session Limit

- **Before:** unlimited — nothing capped how many device rows a single account
  could accumulate.
- **Now:** `MAX_ACTIVE_DEVICE_SESSIONS = 5` (defined in
  `api/notifications/NotificationsClient.ts`). On every login/device
  registration, if the account already has 5 active sessions, the oldest one(s)
  by `last_active_at` are deactivated (`is_active = false`) — i.e., logged out —
  before/alongside the new session becoming active. Eviction failures are
  logged but never block registration.

## What Was NOT Changed

- **Database schema** — no migration needed. The synthetic fallback token means
  the existing `token text NOT NULL UNIQUE` column still works as-is.
- **RLS policies** — inserts/updates still use `user_id = auth.uid()`, unchanged.
- **`useRegisterPushToken` hook** — pre-existing dead code (never invoked);
  left untouched to keep this fix focused.

## Verification Performed

- `npx tsc --noEmit` — no errors in any touched file.
- `npx eslint` on all touched files — 0 errors, 0 warnings.

## How to Verify Manually

> **Important:** the LAN IP in `config/database.ts` must match the PC's current
> Wi-Fi IP (`ipconfig`). After changing it, reload the app on the device (press
> `r` in Metro). Confirm reachability first: the login itself failing or
> `TypeError: Network request failed` in Metro logs means the phone still
> cannot reach the DB — no amount of app code fixes that.

1. Run the app and log in → check Metro logs for
   `[NotificationService] ✅ Device session registered`.
2. Profile → Settings → Privacy & Security → "Logged In Devices" — your current
   device should now be listed with correct name/model/platform.
3. In Supabase Studio, confirm the row in `push_notification_tokens`
   (`is_active = true`, `device_identifier` populated). On emulator/Expo Go the
   `token` will look like `device-<userId>-<identifier>` — expected.
4. Background/foreground the app → confirm `is_app_in_foreground` and
   `last_active_at` update in the DB.
5. Log in on a second device with the same account → both devices should list,
   neither deactivating the other.
6. Remove a device from the screen → its `is_active` flips to false; logging in
   on it again reactivates the same row (not a duplicate).
7. **Session cap:** log the account in on a 6th device (or temporarily fake 5
   active rows for the user in SQL, then register) → the oldest active session
   flips to `is_active = false` and Metro logs
   `Evicted 1 oldest device session(s)`.

## Known Trade-offs

- Rows created without a push token carry a synthetic `token`; the push edge
  function will simply fail delivery to them harmlessly (they're filtered by
  background state, and Expo rejects invalid tokens per-message).
- If two accounts share one physical install, each user gets their own session
  row keyed by their `user_id` + shared `device_identifier` — intentional, since
  "who is logged in where" is tracked per account.

---

# Round 2: Remote Sign-Out, Password Confirmation & Instant Reactivation

## What live testing revealed

1. **Reactivation after "Remove" was unreliable.** Registration previously ran
   *after* permission prompts + Expo push-token acquisition, which can take
   many seconds (or stall) on Android. DB evidence: the removed row's
   `updated_at` was frozen at removal time — re-login never reached the
   reactivation write.
2. **Removed devices were never signed out remotely.** Deactivating a row only
   stopped pushes; the device stayed logged in forever.
3. **The remove action had no guardrails** — no password confirmation, and you
   could remove the very device you were holding.

Note: two different accounts (`scientist.deepanshu@gmail.com` and
`deepanshupargain718@gmail.com`) had been used on the same physical Redmi 9
during testing, each with its own session row — worth knowing when comparing
screenshots.

## Round 2 Changes

### 1. `utils/notificationService.ts`

| Change | Reason | Problem solved |
|---|---|---|
| **Fast-path registration**: `registerDeviceSession()` now writes/reactivates the session row *first* (one network call), then attempts push-token acquisition, attaching the token to the same row afterwards | The row must exist instantly on login; push setup is slow/fragile and must never delay or block session registration | Removed devices reactivate immediately on re-login; devices appear in the list even when FCM/push fails |
| Added `sessionRegistered` flag; foreground app-state updates that affect 0 rows now trigger forced local sign-out, but only when this login actually registered successfully | A transient network failure during registration must not cause a false "you were removed" logout | Reliable revocation detection without false positives |
| Added `setupRevocationListener()` — realtime Postgres-changes subscription on `push_notification_tokens` filtered to the current user; if this device's row flips `is_active = false`, forced sign-out fires immediately | Requirement: removing a device signs its user out on that device *immediately*, not at next app open | Real-time revocation while the target device is in use |
| Foreground validation fallback: every background→foreground transition verifies the session row is still active | Covers environments where realtime isn't available yet (e.g., prod before migration is applied) and catches missed events | Revocation always takes effect at latest when the user returns to the app |
| Added `setDeviceRevokedHandler()` / `getCurrentDeviceIdentifier()`; listener + handler cleared in `cleanup()` | Wiring without circular imports; prevents stale handlers across logout/login | Clean lifecycle |
| `getUserDevices()` select now includes `device_identifier` | Needed so the UI can identify which row is the current device | Enables "(This device)" tag + self-removal protection |

### 2. `supabase/migrations/20260826120000_push_tokens_realtime.sql` (new)

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.push_notification_tokens;
```

| Reason | Problem solved |
|---|---|
| Realtime requires tables to be in the `supabase_realtime` publication; `push_notification_tokens` wasn't | Makes the immediate remote-sign-out listener work (verified applied on local DB). Must be applied to prod when this ships |

### 3. `hooks/useNotificationSetup.ts`

| Change | Reason | Problem solved |
|---|---|---|
| Sets `notificationService.setDeviceRevokedHandler(...)` per logged-in user; shows a "Session ended" alert, runs the standard logout mutation (clears cache/realtime), routes to `/auth/login`; clears the handler on cleanup | Revocation must end in a full, clean sign-out using existing auth plumbing | Removed device ends up signed out at the login screen |

### 4. `app/profile/devices.tsx`

| Change | Reason | Problem solved |
|---|---|---|
| Password confirmation modal before any removal — re-authenticates via `authClient.signIn({email, password})` (Supabase `signInWithPassword`) | Security-sensitive action must verify identity, like Google/WhatsApp account-removal flows | A thief with an unlocked phone cannot remove the real owner's other sessions |
| Current device tagged "(This device)" and its delete button hidden (with a defensive alert if triggered) | You cannot revoke your own active session from itself; matches mainstream UX | Prevents self-lockout confusion |
| Removed devices still listed with the "Removed" badge (kept from previous design) | Per product decision | History of known devices stays visible |

## Round 2 Verification

- `npx tsc --noEmit` / eslint — clean on all touched files.
- Migration applied to the local DB (publication verified).
- Manual test flow:
  1. Device A + B logged into the same account → both listed, current one tagged.
  2. Remove B from A → B gets "Session ended" alert → lands on login screen.
  3. Removing asks for account password first; wrong password = rejected.
  4. Log back in on B → its same row flips back to active instantly.
  5. Try removing the current device → not possible.

## Known Trade-offs (Round 2)

- If prod hasn't run the new publication migration, realtime revocation won't
  fire there, but the foreground-validation fallback still signs the device out
  on next app open.
- Password verification rotates the current session's tokens (standard
  Supabase `signInWithPassword` behavior) — harmless since it's the same user.

---

# Round 3: UI Polish & Push-Token Hygiene (wrap-up)

| # | Issue | Fix | File |
|---|---|---|---|
| 1 | Current device could appear anywhere in the list | List now sorts: current device always first, then by most recent activity | `app/profile/devices.tsx` (`sortedDevices`) |
| 2 | "This device" / "Active Now" tags overflow the card when the device name is long | Name row uses `flex-wrap` + `flexShrink: 1` and `numberOfLines={1}` on the name, so tags wrap to the next line instead of clipping | `app/profile/devices.tsx` |
| 3 | Removed (greyed-out) devices still showed the "Active Now" badge | Badge/icon now require `is_active && is_app_in_foreground` (the foreground flag goes stale after removal); `deactivateDevice()` also resets `is_app_in_foreground = false` in the DB so stale state is cleaned up at the source | `app/profile/devices.tsx`, `utils/notificationService.ts` |
| 4 | Push edge function sent notifications to *every* active token, including synthetic placeholders from sessions registered without push (e.g., emulator), producing per-message Expo API errors | Edge function now filters tokens to valid Expo push token format (`ExpoPushToken[…` / `ExponentPushToken[…`) before sending; response payload reports `push_capable_devices` | `supabase/functions/push/index.ts` |

## Token reference — what's stored in `push_notification_tokens.token`

| Token shape | Meaning | Used for push? |
|---|---|---|
| `ExpoPushToken[...]` / `ExponentPushToken[...]` | Real Expo push token from a physical device with working FCM/APNs setup | ✅ Yes — the `push` edge function sends via Expo's push service |
| `device-<userId>-<deviceIdentifier>` | Synthetic placeholder for sessions registered without push (emulator, Expo Go, denied permission, missing FCM config) | ❌ No — exists only so the device session can be tracked/listed; now explicitly excluded by the edge function |

Push notifications for real devices are unaffected: the same session row holds
the real Expo token once acquired, and the edge function still queries
`is_active = true` rows as before.
