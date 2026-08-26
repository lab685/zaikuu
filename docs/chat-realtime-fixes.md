# Chat & Realtime Fixes — Change Log

**Branch:** `agent/chat-and-realtime-fixes-recovery` (cut from `deepanshu/codeOptimization1.0`)
**Date:** 2026-08-27
**Scope:** Vendor chat, Zaikuu support chat, and realtime reliability across all subscribed tables.

---

## 1. Investigation Summary

### What Was Broken

| # | Problem | Root Cause |
|---|---------|-----------|
| 1 | **API-call storm when opening a vendor chat** | `app/chat/[orderId].tsx` had two `useEffect` hooks depending on `markAsRead` — the whole `useMutation()` result object, whose identity changes on every render. Each render re-ran the effects → an `UPDATE` on `chat_messages` + invalidation of `messages`, `rooms`, `unread` queries → refetch → re-render → repeat. |
| 2 | **Realtime channel leak** | `useChatMessagesSubscription` was implemented as a `useQuery` that returned a live `RealtimeChannel`. React Query never unsubscribes channels, so every visit to a chat stacked another `chat-{roomId}` channel with duplicate callbacks. Same anti-pattern existed in `useOrderUpdatesSubscription` / `useOrderStatusSubscription`. |
| 3 | **Incoming messages didn't appear in real time** | The realtime INSERT callback only scrolled the list and marked read — it never wrote the new message into the query cache, so messages from the other party only appeared after a remount/refetch. Realtime was effectively decorative in chats. |
| 4 | **Stale subscription callback** | With `staleTime: Infinity`, the callback captured at first subscribe stayed forever; later closures (new user/room) never reached the listener. |
| 5 | **Chat unread badge always empty** | `ChatClient.getChatRooms` hardcoded `unread_count: 0`, while `ChatNotificationBadge` mounted the expensive multi-join rooms query on home + dashboard just to sum a constant zero. |
| 6 | **Support chat had no realtime at all** | No subscription existed for `support_messages`; replies from support only appeared after sending your own message (invalidation) or remounting. |
| 7 | **`realtimeService.subscribeToChatMessages` filtered on a non-existent column** (`chat_room_id`, actual column is `room_id`) — would silently deliver nothing if ever used. |
| 8 | **Shared realtime channel name collision** — `OrdersClient.subscribeToOrderUpdates` used fixed name `"order-updates"` for every seller; two subscriptions merge configs unpredictably. |
| 9 | **Vendor dashboard triple-fires invalidations** — `usePendingOrders`, `useVendorDashboardStats`, and `dashboard.tsx` each registered callbacks on the same channel; one order event triggered overlapping invalidate cascades (`orders/vendor`, `pending`, `dashboard/vendor`, `orders/stats`). |
| 10 | **`order_status_history` subscriptions could never fire** — the table wasn't in the `supabase_realtime` publication (checked remote DB). |
| 11 | **`payload.old.*` always empty on orders UPDATE events** — `orders` had default replica identity (PK-only). `dashboard.tsx:110` compares `payload.old.order_status`, which was `undefined`, so *every* order UPDATE fired a spurious "status updated" toast. |
| 12 | **Realtime config existed nowhere in version control** — remote publication had 5 tables enabled via Dashboard toggles only; **the local dev DB's publication was completely empty**, so realtime never worked locally at all. |

### What Was Verified Working (No Change Needed)

- `notifications`, `products`, `stores` subscriptions are wired correctly via `realtimeService` (deduped channels, ref-counted cleanup).
- `getOrCreateChatRoom` flow works; room lookup is cached by React Query.
- RLS policies on `chat_messages` / `chat_rooms` allow both participants to read/write.

---

## 2. Changes Made (File by File)

| File | Change | Why / Problem Solved |
|------|--------|---------------------|
| `hooks/useChat.ts` | Rewrote `useChatMessagesSubscription` as a plain `useEffect` using `realtimeService` (auto-cleanup on unmount/room change); callback kept in a ref so inline closures don't resubscribe. | Fixes #2, #4 — no more leaked/duplicate channels; fresh callbacks always used. |
| `app/chat/[orderId].tsx` | Destructured stable `mutate`; mark-as-read now runs once per room+user (ref guard); realtime INSERT merges into the query cache via `setQueryData` (deduped by id) instead of refetching. | Fixes #1 (the API-call storm), #3 (live incoming messages without extra API calls). |
| `api/chat/ChatClient.ts` + `IChatClient.ts` | `attachStoreDetails` computes real unread counts in one batched query across all rooms. | Fixes #5 — badge shows correct counts; still one extra lightweight query instead of N per-room count calls. |
| `api/support/SupportClient.ts` + `ISupportClient.ts` | Added `subscribeToSupportMessages(ticketId, cb)` channel on `support_messages` filtered by `ticket_id`. | Fixes #6 — support chat goes live. |
| `hooks/useSupport.ts` | Added `useSupportMessagesSubscription` (effect-based, cleaned up). | Fixes #6. |
| `app/support/chat.tsx` | Wired the support subscription into the screen (merges incoming messages into cache, auto-scrolls); removed stray per-render `console.log`s of full datasets. | Fixes #6; removes log noise/perf overhead. |
| `utils/realtimeService.ts` | Fixed filter column `chat_room_id` → `room_id`. | Fixes #7. |
| `api/orders/OrdersClient.ts` | Channel renamed `order-updates` → `order-updates-${sellerId}`. | Fixes #8. |
| `hooks/useOrders.ts` | Narrowed each hook's realtime callback to invalidate only its own query keys; rewrote `useOrderUpdatesSubscription` / `useOrderStatusSubscription` as effect-based hooks with cleanup. | Fixes #2, #9 — one event causes one targeted refetch per affected query, not three cascades. |
| `supabase/migrations/20260826000000_enable_realtime_support_and_order_history.sql` *(new)* | Idempotently adds `chat_messages`, `notifications`, `orders`, `products`, `stores`, `support_messages`, `order_status_history` to the `supabase_realtime` publication; sets `REPLICA IDENTITY FULL` on `orders`. | Fixes #10, #11, #12 — realtime config is now version-controlled and identical everywhere; old-row payloads available. |
| `AGENTS.md` | Added rule: never modify/remove the remote Supabase DB autonomously; local migrations only, remote changes must be explicitly requested. | Permanent safety rule requested by owner. |
| `utils/queryClient.ts` | Added missing export for shared `queryClient` instance. | Required for `setQueryData` in chat/support screens. |

---

## 3. Verification Performed

- `npx tsc --noEmit`: touched files produce **zero new errors** (only the pre-existing baseline error in `realtimeService.ts`, confirmed identical before changes by stashing).
- `eslint` on all touched files: 0 errors; remaining warnings are pre-existing (prettier).
- Migration applied to the **local** database; publication verified to contain all 8 tables; `orders.relreplident = f`.
- **Live smoke tests against local Supabase:**
  - `support_messages`: SUBSCRIBED → insert (direct SQL *and* via supabase-js REST) → INSERT event received with correct payload. ✅
  - `orders`: UPDATE → event received with `payload.old.order_status` populated (replica identity full works). ✅
- Not manually tested on-device (no dev build attached this session); recommend a manual pass: open the same chat on two devices/simulators and confirm live delivery both ways.

---

## 4. ⚠️ Action Required on the REMOTE Project (Not Done Automatically)

Per the DB-safety rule in AGENTS.md, nothing was changed remotely. Run:

```bash
npx supabase db push        # applies the new migration to remote
```

or apply manually in the remote SQL editor:

```sql
alter publication supabase_realtime add table public.support_messages;
alter publication supabase_realtime add table public.order_status_history;
-- chat_messages, notifications, orders, products, stores are already added
-- remotely; the migration's idempotent guards will skip them.
alter table public.orders replica identity full;
```

Then verify:

```sql
select c.relname from pg_publication_rel pr
join pg_class c on c.oid = pr.prrelid
join pg_namespace n on n.oid = c.relnamespace
join pg_publication p on p.oid = pr.prpubid
where p.pubname='supabase_realtime' and n.nspname='public';
-- expect: chat_messages, notifications, order_status_history, orders,
--         products, stores, support_messages

select relname, relreplident from pg_class c
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and relname='orders';   -- expect relreplident = 'f'
```

**Local dev note:** The migration was already applied directly to your running local stack (including the previously-missing 5 tables), so realtime now works locally too. A future `db reset` reproduces everything from migrations.

---

## 5. Known Follow-ups (Out of Scope, Flagged)

- `useUnreadCount` polls every 30 s but has no consumers — candidate for deletion.
- `uploadChatImage` is unused (image sharing UI stubbed out).
- `getOrCreateChatRoom` performs a write-on-read (INSERT if missing); concurrent first-open by student+vendor can race the unique constraint. Consider a `create or replace` RPC or upsert-on-conflict-do-nothing.

---

## 6. Files Modified (Git Diff Summary)

```
AGENTS.md                                    |  1 +
api/chat/ChatClient.ts                       | 46 +++++++++++++++++++-----
api/chat/IChatClient.ts                      | 10 ++++--
api/orders/OrdersClient.ts                   | 24 ++++++++++---
api/support/ISupportClient.ts                |  7 +++-
api/support/SupportClient.ts                 | 27 ++++++++++++++
app/chat/[orderId].tsx                       | 46 ++++++++++++++++--------
app/support/chat.tsx                         | 37 +++++++++++++++----
hooks/useChat.ts                             | 40 +++++++++++++--------
hooks/useOrders.ts                           | 84 ++++++++++++++++++++-----------------------
hooks/useSupport.ts                          | 28 +++++++++++++++
supabase/migrations/20260826000000_enable_realtime_support_and_order_history.sql  (new)
utils/queryClient.ts                         | 10 ++++++++ (new)
utils/realtimeService.ts                     |  2 +-
```
**12 files changed, 255 insertions(+), 97 deletions(-)**

---

All changes are **uncommitted** on branch `agent/chat-and-realtime-fixes-recovery`. The migration has been applied to the local Supabase database. Remote changes require your explicit action via `npx supabase db push`.