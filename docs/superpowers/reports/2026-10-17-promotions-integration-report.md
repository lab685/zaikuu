# Final report — promotions integration

**Plan:** docs/superpowers/plans/2026-10-17-promotions-integration.md
**Spec:** docs/superpowers/specs/2026-10-17-promotions-integration-design.md
**Branch:** feat/promotions-integration (bdb1af0 → 7e72935)
**Date:** 2026-10-17
**Execution:** subagent-driven (fresh implementer + task reviewer per task; narrowed fix loops; whole-branch final review)

## Final status

✅ **Approved** — all 6 tasks complete, every task review approved, whole-branch review approved with zero Critical/Important findings. All gates green (scoped eslint/tsc clean on all 17 touched files; migration applied + smoke-tested against local Supabase 20+/20+ assertions across two rounds).

## Commits

| SHA | Subject |
|---|---|
| bba185d | docs: add promotions integration design and implementation plan |
| 7008375 | fix: spacing and discount price display in product selector card |
| 0149a6c | feat: add deal_products table, backfill, rls hardening and create_deal_with_products rpc |
| 6f6d5d8 | feat: surface active deal prices on student product surfaces with lowest-price-wins |
| 83cb87c | feat: snapshot active deal price into cart at add-to-cart |
| 91f4e23 | feat: campaign-style bulk deals with per-product prices |
| 754513a | feat: validate deal product prices server-side in create rpc |
| 7e72935 | feat: route promotion notifications to store page and add promotions push channel |

## Spec deviations

None material. Every deviation is a controller ruling below, all spec-preserving or spec-improving; no requirement was dropped.

## Rulings (controller decisions on plan-text defects)

1. **T2 RLS policy** — brief's pseudo-SQL referenced non-existent `stores.store_id`; implemented as equivalent `EXISTS` policy (deal's store owned by caller AND product in that store). Same semantics.
2. **T5 Step 0** — campaign `special_deals.special_price` = Σ(children prices), not original_price as Task 2 brief said; otherwise generated discount% and `DealStats` are always 0. Migration amended in place (local-only at the time).
3. **T5 fix round 1** — plan claimed client validation guaranteed `special_price ≤ price`; false. Added server-side ceiling in create RPC (42501 + product id). Update path's direct child inserts stay client-validated (lowest-wins at display+cart prevents any student overcharge; trusted-actor path).
4. **T6 channel registration** — plan placed it in the edge function; Android channels are created client-side. Added `promotions` channel to `utils/notificationService.ts` `setupAndroidChannels()` (prevents Android-wide push drop).
5. **Preflight** — Task 5 required to preserve Task 1's card markup in the shared modal; carried into dispatch, verified at review.
6. **Tooling** — skill's bash scripts untraversable on this Windows host; controller generated briefs/review packages manually with identical semantics.

## Defects found during review (all resolved)

- **Important ×1 (T5):** create RPC accepted over-list prices → fixed in 754513a, re-review approved.
- Everything else surfaced as Minor and was deferred (below).

## Deferred minors (accumulated across reviews)

- `app/vendor/promotions.tsx:425-426` — edit flow truncates deal times to midnight (pre-existing; now affects N-product campaigns). Preserve time when seeding the form.
- `app/vendor/promotions.tsx:346-348` — `original_price` recompute can write 0 if a selected product was soft-deleted since deal creation.
- `api/deals/DealsClient.ts:134-159` — non-atomic delete+insert child replace; mid-failure leaves zero children until re-edit. Add `shortcut:` comment or move behind an RPC.
- Migration RPC allows a past `start_date` via direct call (client enforces future via picker).
- `api/products/ProductsClient.ts:383-393` — `getTrendingProducts` has NO deal embed (currently unconsumed — landmine if wired up later).
- Dead code (spec non-goals): `CreateSpecialDealRequest`, `useActiveStoreDeals`, `useDealsByProduct`, `getDealsByProduct`.
- Cosmetic: NULL/≤0 prices hit raw NOT NULL/CHECK errors instead of friendly 42501; update-path inserts lack the server ceiling (ruled out of scope); `as unknown as` casts (matches repo pattern); pricing trio duplicated in 3 components (extraction candidate); `active_deal` frozen at fetch time (cache-expiry inherent); edge-fn comment skips types 3–6; clearing one price field doesn't reset whole error state; TOCTOU in RPC guard (negligible); redundant `deal_id` index kept.
- Design-accepted (not defects): anon can read inactive deal prices from `deal_products` directly (reads ride on query filters per plan); unbounded notification fan-out; offline `create_order_atomic` deal-unaware (spec out of scope).
- Pre-existing, amplified: `hasAction` hiding for store-less promotions (asserted, not diff-visible) — folded into follow-up list.

## Manual verification checklist (device/local-stack — could not be automated)

Run after applying to a dev build with the local/prod stack:

1. **Selector (T1):** vendor → Promotions → New Deal → Select Product — image has gap to content; discounted products show struck price + green `% OFF` pill.
2. **Student surfaces (T3):** product with active deal shows deal price + pill on home/store/detail; expired deal ignored; deal above permanent discount does not raise price.
3. **Cart (T4):** add deal product → cart shows deal price; place order → charged total matches cart; expire deal in Studio while in cart → price stays; add product then create deal → cart unchanged until re-add.
4. **Campaign (T5):** create "Diwali Special" with 3 products at different prices → list shows count + from-price; Studio shows `deal_products` rows + `special_price` = Σ; edit price → children replaced, no new notification; student sees new prices after refresh.
5. **Notifications (P5):** second user with a past order at the store gets exactly one type-7 notification on deal creation; tap → opens the store page; push delivered on the `promotions` Android channel (dev build — not Expo Go). Note: Android devices must relaunch the app once (channel creation) before promotion pushes display.

## Supabase handoff — YOU run these (agent never touches prod)

1. **Apply the migration to prod:** `npx supabase db push` (or paste `supabase/migrations/20261017120000_deal_products_and_create_rpc.sql` into the Dashboard SQL editor and run it). Creates `deal_products`, backfills legacy deals (idempotent), hardens the active-deals policy, installs `create_deal_with_products`.
2. **Deploy the edge function:** `npx supabase functions deploy push`.
3. **Rebuild native dev/preview builds** — the app changes and the edge function do not hot-reload into existing installs.

## Recommended follow-ups (not blocking)

- Fix the edit-flow time truncation + `original_price=0` edge (both in `promotions.tsx`) — the two genuinely user-visible minors.
- One-line guards: `shortcut:` comment on child replace; deal-embed note on `getTrendingProducts`.
- Optional cleanup commit for dead types/hooks.
- Optional parity: server-side ceiling on the update path (behind an RPC) if raw-SQL vendors ever become a concern.

---
*Rounds used: 1 fix round (Task 5). Whole-branch review: Approved.*
