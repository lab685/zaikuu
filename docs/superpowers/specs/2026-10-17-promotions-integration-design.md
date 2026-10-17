# Promotions & Deals — UI fix, student integration, bulk campaigns, push (design)

Date: 2026-10-17 · Status: awaiting user approval · Repo: zaikuu (Expo SDK 57 / RN, expo-router, Supabase, TanStack Query v5)

> Reviewed by builder-check; all questions resolved (user decisions + marked builder calls).

## Intent / why

Vendors can already create time-boxed deals (`special_deals`), but the feature is an island: no student-facing screen, cart, or checkout ever reads it. The goal is to make promotions real end-to-end: students see and pay deal prices, vendors can run occasion campaigns ("Diwali Special") across many products with per-product prices, and students get a push notification when a new campaign drops. Also fixes a confirmed card bug in the product picker.

## Current state (verified, file refs)

- `special_deals` table exists (`supabase/migrations/20251116130956_remote_schema.sql:272-289`): `product_id` (single), `original_price` snapshot, `special_price`, generated `discount_percentage`, `start_date`/`end_date`, `is_active`. Checks: `start_date < end_date`, prices > 0. RLS: public can read `is_active AND end_date > now()` (note: missing `start_date <= now()`); store owner full manage.
- Vendor CRUD works: `api/deals/DealsClient.ts`, `hooks/useDeals.ts`, `app/vendor/promotions.tsx`. Deals are **vendor-only** — no student code path reads them. Pre-built (UNUSED) response types exist in `models/response.ts` (`ProductResponse.special_deal`, etc.).
- Separate always-on discount on `products`: `discount_percentage` (0–100) → generated stored `discounted_price`; honored by cart (`components/Cart/CartItem.tsx`) and checkout RPC (`20260824112936_atomic_checkout_and_stats_rpcs.sql`, `COALESCE(discounted_price, unit_price)`). Deals are NEVER charged today.
- `components/ProductSelectorModal.tsx` (used only by `app/vendor/promotions.tsx`): product row has no gap between 48px image and content (placeholder branch has `mr-3`, real-image branch has none); price is a 3-line stack with no strikethrough despite a comment saying "Striked price". House discount style lives in `components/VendorProductListItem.tsx:64-91`: `line-through opacity-60` original + `type="defaultSemiBold"` primary-colored effective price + green `% OFF` pill.
- Push pipeline: inserting into `notifications` fires DB trigger → `supabase/functions/push/index.ts`. `NotificationType.PROMOTION` (=7) is display-only scaffolding; nothing sends it.

## Goals

1. **P1** — Fix ProductSelectorModal card: image↔content spacing + house-style price block (strikethrough original when discounted, `% OFF` pill).
2. **P2** — Students see deal prices everywhere products are listed (home `ProductCard`, store list `VendorProductListItem`, product detail `app/product/[id].tsx`), with **lowest-price-wins**.
3. **P3** — Checkout charges the effective (lowest) price, including active deal prices.
4. **P4** — Bulk deal campaigns: one named deal ("Diwali Special") with shared date window/status, N products each with its own `special_price`. Existing single-product flow becomes a 1-product campaign (one code path).
5. **P5** — Push notification to relevant students when a vendor creates a deal/campaign.

## Non-goals / anti-goals

- No student "deals browsing" page — deals surface on existing product surfaces only.
- No `notification_preferences` promotions toggle (all-or-nothing; can add later).
- No fix for the `is_promoted` "appear first in search" false hint (separate issue; note only).
- No cleanup of dead code (`useActiveStoreDeals`, `has_deals`, UNUSED response types) beyond what P2/P4 touches — listed as optional follow-up.
- Anti-goal: never show one price and charge another (display and checkout must use the same rule).

## Decisions (user-confirmed)

- Bulk structure: **one campaign, per-product special prices** (new join table).
- Overlap rule: **lowest price wins** — effective price = `min(products.discounted_price, active deal special_price)`; original price shown struck = `products.price`.
- Push: **yes**, include promotion notifications on deal creation.
- Checkout: **snapshot at add-to-cart** — `CartClient.addToCart`/`bulkAddToCart` write `min(discounted_price, active deal price)` into `cart_items.discounted_price`; checkout RPCs stay untouched, so the order always matches what the student saw. (Deal honored if it expires while in cart; a deal starting after add-to-cart doesn't apply — accepted.)
- Legacy deals: **backfill** — migration copies existing single-product `special_deals` rows into `deal_products`.

## Builder calls (made during review — check while reading)

1. **No new `deal_name` column.** The existing required `deal_title` doubles as the campaign/occasion name ("Diwali Special"); UI label makes that clear. One name field, zero schema churn, notification copy uses it directly.
2. **P5 must be DB-side** (`SECURITY DEFINER` RPC): `notifications` RLS is "own rows only", so clients cannot insert rows for students — every existing notification is trigger/RPC-created. The RPC creates deal + `deal_products` children + notification rows atomically (avoids the "0 children when trigger fires" ordering problem), returning the new deal id.
3. **P5 recipients** = all students with ≥ 1 past order from that store (via `orders.store_id`), one notification each; the existing insert→push trigger fans out. No cap (campus scale); noted risk: pg_net call volume scales with buyer count.
4. **Price filter/sort keeps base `discounted_price`** (`min_price`/`max_price`, price sort). Display may show a lower deal price than the filter implied — accepted inconsistency; SQL-side effective-price maintenance deferred.
5. **Cross-store hardening**: `deal_products` manage-RLS also verifies the product belongs to the deal's store, and every display/cart/checkout join carries `special_deals.store_id = products.store_id`.

## Design

### P1 — Selector card fix (`components/ProductSelectorModal.tsx`)

- Add `mr-3` to the real-image `<Image>` (matches placeholder branch) or `ml-3` on the content column; single consistent gap.
- Replace 3-line price stack with `VendorProductListItem` house style: when `discount_percentage > 0` (or discounted_price < price): row of struck `₹{price}` (`text-sm line-through opacity-60 mr-2`) + `₹{discounted_price}` (`defaultSemiBold`, `colors.primary`) + green `% OFF` pill; else plain `₹{price}` semibold. Keep checkmark. No other behavior changes.

### P2 — Student-side deal display (lowest wins)

- Read path: extend product list/detail selects in `api/products/ProductsClient.ts` to embed `deal_products(special_price, special_deals(id, deal_name, is_active, start_date, end_date))` (optional embed, not `!inner` — products without deals must still return).
- Client helper (new, e.g. `utils/dealPricing.ts`): given product + embedded rows, pick rows where `is_active && start_date <= now() && end_date > now()`; `deal_price = min(special_price)`; `effective_price = min(discounted_price ?? price, deal_price ?? Infinity)`. Single source of truth used by display AND cart.
- Display: in `ProductCard`, `VendorProductListItem`, product detail — when a deal is active and lower: effective price in primary color, struck original `price`, red/green pill "N% OFF" where N is computed off `price` vs effective. Keep existing permanent-discount rendering when no deal.
- Models: add optional `active_deal?: { id, deal_name, special_price, end_date }` (computed) to `Product` in `models/productsModels.ts` — populated by the client helper, not the DB.
- Cache: product queries gain the embed; P4 mutations invalidate `["products", ...]` keys after deal create/update/delete/toggle so prices refresh (today `useDeals` never invalidates products).

### P3 — Deal price reaches checkout via cart snapshot (no checkout RPC change)

- **[user decision]** Snapshot at add-to-cart: extend `CartClient.addToCart`/`bulkAddToCart` (`api/cart/CartClient.ts`) to read the product's active deal price (via P2 embed/helper) and write `cart_items.discounted_price = min(discounted_price, deal_price)` (and correct `item_total`). Triggers (`update_cart_totals`) and `convert_cart_to_order_atomic` already consume these snapshots — **zero SQL changes for P3**.
- Cart display (`components/Cart/CartItem.tsx`) reads the same snapshot → shown = charged. P2 helper powers the add-to-cart computation.
- `create_order_atomic` (offline-queue scaffolding only, no student UI) stays out of scope — note as follow-up if offline checkout is ever enabled.
- Stats RPC `total_savings`: check during implementation whether it reads `discounted_price`; extend only if needed for consistency.

### P4 — Bulk campaigns (schema + vendor UI)

**New local migrations (mirror into `models/database.ts`):**

1. `create table deal_products (id uuid pk, deal_id uuid → special_deals ON DELETE CASCADE, product_id uuid → products ON DELETE CASCADE, special_price numeric(10,2) check > 0, unique(deal_id, product_id));` + indexes on `deal_id`, `product_id`. RLS: public SELECT; store-owner manage via `stores.user_id = auth.uid()` **plus product-ownership check** (product must belong to the deal's store — cross-store link guard). No new `deal_name` column (builder call #1: `deal_title` is the campaign name).
2. **Backfill**: `insert into deal_products (deal_id, product_id, special_price) select id, product_id, special_price from special_deals where product_id is not null;`
3. RLS hardening: active-deals SELECT policy gains `start_date <= now()` (fixes pre-existing gap; client filter remains as belt-and-braces).
4. `SECURITY DEFINER` RPC `create_deal_with_products(deal fields, product_ids uuid[], special_prices numeric[])` → inserts `special_deals` (`original_price` = Σ of selected products' current `price`), children `deal_products`, and PROMOTION notification rows for past buyers of the store; returns new deal id (builder call #2/#3).

**Vendor UI (`app/vendor/promotions.tsx` + `api/deals` + hooks):**

- Create/Edit flow becomes campaign-shaped: form keeps the single "Deal Title" field but relabels it as the occasion/campaign name ("Deal name, e.g., Diwali Special"); keeps shared date window + description; product selection switches to **multi-select** (extend `ProductSelectorModal` with a `multiSelect` mode + per-product special_price input inline), each product prefilled with its discounted price.
- Create submit: call RPC `create_deal_with_products` (atomic, includes notifications — builder call #2). Update submit: update `special_deals` row + replace child `deal_products` rows client-side (delete + re-insert; no notification on edit).
- Reads: `getStoreDeals` embeds `deal_products(product(name, price, product_images), special_price)`; card shows product count + from-price; stats unchanged in shape.
- `models`: extend `DealFormData`, `SpecialDeal`, add `DealProduct`; `models/database.ts` mirrors `deal_products`.
- All student-side joins/predicates carry `special_deals.store_id = products.store_id` (builder call #5).

### P5 — Promotion push notification (DB-side)

- Implemented inside `create_deal_with_products` RPC (builder call #2): recipients = distinct students with ≥ 1 order from that store (`orders.store_id`); one `notifications` row each: `type = NotificationType.PROMOTION`, title = campaign name, body = "New deal at <store>", routing data → store/deals surface. Existing insert→push trigger fans out (no cap — builder call #3).
- `app/notification/[id].tsx` PROMOTION case must route to the store/deals surface (extend its switch); confirm `getChannelId` in `supabase/functions/push/index.ts` maps type 7 (add channel if missing).

## Constraints (from AGENTS.md)

- Agent never touches remote DB. All DB changes = SQL files in `supabase/migrations/` + mirrored types in `models/database.ts`; user runs them against prod (we'll list exact commands).
- Implementation via sub-agents (coordinator pattern); parallelize independent parts (P1 ∥ P4-UI-prep; P2 before P3; P5 last).
- Verify every part: `npm run lint` (no new issues) + `npx tsc --noEmit` filtered to touched files. No test framework — manual run per feature.
- Conventions: data flow screens → hooks → api clients → models; no barrels; toasts via `utils/toastUtils.ts`; errors via `utils/errorHandler.ts`.
- Local dev: `npx supabase start`; migrations tested locally before user applies to prod.

## Sequencing (for the plan)

1. **P1** (independent, ship immediately)
2. **P4 migrations** (deal_products + backfill + RLS + RPC — needed by P2/P3/P5)
3. **P2** (display) — includes P2 helper used by cart
4. **P3** (cart snapshot — no SQL)
5. **P4 UI** (vendor campaign flow, multi-select modal mode)
6. **P5** (notification routing/channel mapping — notifications themselves ship inside the P4-migration RPC)

## Open questions (raised for user)

None — all resolved (user decisions + builder calls above).
