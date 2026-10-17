# Promotions Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make promotions real end-to-end: fix the product-selector card, add campaign-style bulk deals, surface lowest-price-wins deal pricing to students (display + cart), and push-notify past buyers on deal creation.

**Architecture:** Extend the existing `special_deals` feature with a `deal_products` join table (one campaign → N products, per-product `special_price`) and one `SECURITY DEFINER` RPC that atomically creates deal + children + notifications. Student pricing flows through a single pure helper (`utils/dealPricing.ts`) used by product reads, display components, and cart snapshotting. Checkout RPCs are untouched (cart snapshots already carry the final price).

**Tech Stack:** Expo SDK 57 / React Native, expo-router, TypeScript strict, NativeWind, TanStack Query v5, Supabase (Postgres + RLS + RPC + pg_net push trigger), supabase-js.

**Spec:** `docs/superpowers/specs/2026-10-17-promotions-integration-design.md` (read it before starting; this plan argues from it)

**Branch:** `feat/promotions-integration` (already created)

## Global Constraints

- **Never touch the remote/prod DB.** All DB changes = SQL files in `supabase/migrations/`; the user applies them to prod themselves (list exact commands at the end of the final task).
- Repo has **no test framework** — every task gates on: `npx eslint <touched files>` (zero new issues) + `npx tsc --noEmit 2>&1 | Select-String "<touched files>"` (zero hits) + the manual verification steps listed. Both baselines are dirty (~20 files pre-existing tsc errors); only touched files must be clean.
- Never run `npm run reset-project`. No new npm dependencies. `api/` and `models/` have no barrel files — import from concrete paths.
- Follow existing layering: screens → `hooks/use*.ts` → `api/<domain>/*Client.ts` → `models/*Models.ts`. Toasts via `utils/toastUtils.ts`.
- Schema-change rule: every table/column added in SQL is mirrored as a hand-maintained type in `models/database.ts` (or its re-export source).
- Commits: conventional, lowercase (`feat: ...`, `fix: ...`).
- Prices are `numeric(10,2)` in DB → `number` in TS. Currency display is `₹`.
- All student-side deal joins/predicates MUST carry `special_deals.store_id = products.store_id` (cross-store guard).

## Review Focus (manual verification scenarios — each owned by the task named)

1. **Stale deal rows:** embedded `deal_products` include inactive/expired/future deals — helper must filter by window, else students see dead prices. → Task 3 (helper scenarios).
2. **Null pricing math:** product with `discounted_price = null` and no deal must still render/charge `price`; deal price above permanent discount must NOT raise the price. → Task 3 + Task 4.
3. **Cross-store guard:** a vendor must not be able to link another store's product to their deal (RPC validation + RLS), and student reads must never attach a deal whose `store_id` ≠ product's `store_id`. → Task 2 (SQL smoke test) + Task 3.
4. **Cart snapshot semantics:** deal honored after expiry (item already in cart); deal created after add-to-cart NOT applied until re-add. → Task 4.
5. **Notification fan-out:** fires exactly once, only on create (never edit/toggle), only to distinct buyers of that store, never to the vendor. → Task 2 (RPC) + Task 6 (end-to-end test).

---

### Task 1: Product selector card fix (P1)

**Files:**
- Modify: `components/ProductSelectorModal.tsx:101-167` (product row card)

**Interfaces:**
- Consumes: `Product` from `models/productsModels.ts` (fields `price`, `discount_percentage`, `discounted_price`).
- Produces: none (pure UI).

- [ ] **Step 1: Fix image↔content spacing**

In the product row, the real `<Image>` (48×48) has no margin while the placeholder branch has `mr-3` — add `className="mr-3"` to the real-image `<Image>` so both branches match.

- [ ] **Step 2: Replace the 3-line price block with house discount style**

Delete the current price block (the `flex-col text-sm opacity-60` wrapper with `₹{product.price}`, "% off", and the separate discounted-price `ThemedText`). Replace with the `VendorProductListItem.tsx:64-91` pattern, adapted to this row:
- When `product.discount_percentage > 0`: a `flex-row items-center` with `₹{product.price}` (`className="text-sm line-through opacity-60 mr-2"`), `₹{product.discounted_price}` (`type="defaultSemiBold"`, `style={{ color: colors.primary }}`), and a green pill `View` (`bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded ml-2`) containing `{product.discount_percentage}% OFF` (`className="text-green-600 text-xs font-medium"`).
- Else: single `₹{product.price}` with `type="defaultSemiBold"`.
- Keep the checkmark `Ionicons` and product name exactly as they are.

- [ ] **Step 3: Verify**

Run: `npx eslint components/ProductSelectorModal.tsx` (expect clean) and `npx tsc --noEmit 2>&1 | Select-String "ProductSelectorModal"` (expect no hits). Manual: vendor → Promotions → New Deal → tap "Select Product" — image has gap, discounted products show struck original + green `% OFF` pill.

- [ ] **Step 4: Commit**

```bash
git add components/ProductSelectorModal.tsx
git commit -m "fix: spacing and discount price display in product selector card"
```

---

### Task 2: deal_products migrations + backfill + RLS + create RPC (P4 schema)

**Files:**
- Create: `supabase/migrations/20261017120000_deal_products_and_create_rpc.sql`
- Modify: `models/dealsModels.ts` (add `DealProduct`, extend `SpecialDeal`)
- Modify: `models/database.ts` (re-export `DealProduct` alongside existing `SpecialDeal` re-export at :60)

**Interfaces:**
- Consumes: existing `special_deals`, `products`, `stores`, `orders`, `notifications` tables (shapes in `20251116130956_remote_schema.sql`).
- Produces (later tasks rely on these):
  - Table `public.deal_products(id uuid pk default uuid_generate_v4(), deal_id uuid NOT NULL FK→special_deals ON DELETE CASCADE, product_id uuid NOT NULL FK→products ON DELETE CASCADE, special_price numeric(10,2) NOT NULL CHECK(special_price > 0), created_at timestamptz default now(), UNIQUE(deal_id, product_id))`
  - TS type `DealProduct { id: string; deal_id: string; product_id: string; special_price: number; created_at: string }` in `models/dealsModels.ts`; `SpecialDeal` gains `product_id: string | null` (already nullable in DB; make TS match) and `deal_products?: DealProduct[]`.
  - RPC `create_deal_with_products(p_store_id uuid, p_deal_title text, p_deal_description text, p_start_date timestamptz, p_end_date timestamptz, p_product_ids uuid[], p_special_prices numeric[]) RETURNS uuid` (new deal id), callable via `supabase.rpc("create_deal_with_products", {...})`.

- [ ] **Step 1: Write the migration SQL**

Single file, in this order:
1. `create table public.deal_products` (shape above) + index on `deal_id` + index on `product_id`.
2. RLS on `deal_products`: (a) public SELECT — `for select to public using (true)` (reads ride on the deal's active window, enforced in queries); (b) manage policy `for all to authenticated using ((select store_id from special_deals where id = deal_id) = (select store_id from stores where user_id = auth.uid()))` **and** the product-ownership guard: additionally require the linked product belongs to that same store — enforce in the RPC (step 3) and add the store-owner check to the policy as the RLS layer.
3. Backfill (idempotent): `insert into public.deal_products (deal_id, product_id, special_price) select id, product_id, special_price from public.special_deals where product_id is not null on conflict do nothing;`
4. Harden existing "Anyone can view active deals" policy on `special_deals`: recreate it as `(is_active = true AND end_date > now() AND start_date <= now())`.
5. `create or replace function public.create_deal_with_products(...) returns uuid language plpgsql security definer set search_path = public as $$ ... $$;` with `revokes`/`grant execute to authenticated`. Function body outline:
   - Validate caller owns `p_store_id` (exists in `stores` with `user_id = auth.uid()`), else `raise exception`.
   - Validate `array_length(p_product_ids,1) = array_length(p_special_prices,1)` and ≥ 1, else raise.
   - Validate every `p_product_ids` row exists in `products` with `store_id = p_store_id` (cross-store guard), else raise.
   - Validate `p_start_date < p_end_date`, else raise.
   - `original_price := (select coalesce(sum(price),0) from products where id = any(p_product_ids))`.
   - Insert `special_deals` (`store_id, deal_title, deal_description, original_price, special_price = original_price, start_date, end_date, is_active = true, product_id = null`) — `special_price` must equal `original_price` so the generated `discount_percentage` = 0 for campaigns (per-product truth lives in children; keeps NOT NULL satisfied).
   - Insert `deal_products` rows by unnesting the two arrays with `ordinality`.
   - Notification fan-out: `insert into notifications (user_id, type, title, body, data) select o.buyer_id, 7, p_deal_title, 'New deal at ' || s.name || ': ' || p_deal_title, jsonb_build_object('store_id', p_store_id, 'deal_id', v_deal_id) from (select distinct buyer_id from orders where store_id = p_store_id) o cross join stores s where s.id = p_store_id and o.buyer_id is distinct from auth.uid();` (type 7 = `NotificationType.PROMOTION`; existing insert-trigger carries push).
   - Return the new deal id.

- [ ] **Step 2: Apply and test locally**

Run: `npx supabase start` (if not running) then `npx supabase db reset`. Expected: no errors; then in Studio SQL editor run smoke tests:
- Create store/product/deal fixtures as vendor A; call the RPC; expect deal + 2 `deal_products` rows + zero notifications (no buyers yet).
- Call the RPC as a user who does NOT own the store (or with a product from another store) → expect exception.
- Insert an order from a second user at that store, re-run RPC → expect 1 notification row for that buyer with `type = 7`.
- Set a backfilled legacy deal's `product_id`, re-run backfill statement manually → expect `on conflict do nothing` behavior.

- [ ] **Step 3: Mirror types**

Add `DealProduct` to `models/dealsModels.ts`, extend `SpecialDeal` per the Interfaces block, add the `models/database.ts` re-export.

- [ ] **Step 4: Verify + Commit**

Run: `npx eslint models/dealsModels.ts models/database.ts` + `npx tsc --noEmit 2>&1 | Select-String "dealsModels|database.ts"` (only pre-existing hits elsewhere may appear; none in these files).

```bash
git add supabase/migrations/20261017120000_deal_products_and_create_rpc.sql models/dealsModels.ts models/database.ts
git commit -m "feat: add deal_products table, backfill, rls hardening and create_deal_with_products rpc"
```

---

### Task 3: Deal pricing helper + student-side display (P2)

**Files:**
- Create: `utils/dealPricing.ts`
- Modify: `models/productsModels.ts` (`Product` gains `active_deal`)
- Modify: `api/products/ProductsClient.ts` (3 read methods: `getProducts` ~:22-55, `getProductsByStore`, `getProductById`)
- Modify: `components/ProductCard.tsx:262-270` (price block), `components/VendorProductListItem.tsx:64-91`, `app/product/[id].tsx:543-559`

**Interfaces:**
- Consumes: `deal_products` embed (Task 2).
- Produces:
  - `utils/dealPricing.ts`:
    - `export interface ActiveDealInfo { deal_id: string; deal_title: string; special_price: number; end_date: string; }`
    - `export interface DealProductEmbedRow { special_price: number; special_deals: { id: string; store_id: string; deal_title: string; is_active: boolean; start_date: string; end_date: string; } | null; }`
    - `export function getActiveDealInfo(rows: DealProductEmbedRow[] | null | undefined, storeId: string, now?: Date): ActiveDealInfo | null` — filter to rows where `special_deals` non-null, `is_active`, `special_deals.store_id === storeId` (cross-store guard), `start_date <= now < end_date`; return the row with the LOWEST `special_price`; `null` otherwise.
    - `export function getEffectivePrice(basePrice: number, discountedPrice: number | null | undefined, deal: ActiveDealInfo | null): number` — `min(discountedPrice ?? basePrice, deal?.special_price ?? Infinity)`, never above `basePrice`... (deal above permanent discount must not raise price — `min` of both handles it; result ≤ `discountedPrice ?? basePrice` always).
    - `export function getEffectiveDiscountPercent(basePrice: number, effectivePrice: number): number` — `Math.round(((basePrice - effectivePrice) / basePrice) * 100)`, 0 when basePrice ≤ 0.
  - `Product.active_deal?: ActiveDealInfo | null` — populated by `ProductsClient` after fetch, NOT from DB.
  - Display contract (all three surfaces): if `product.active_deal` and `getEffectivePrice(...) < (product.discounted_price ?? product.price)` → show struck `₹{product.price}` + effective price (primary color, semibold) + green `{percent}% OFF` pill (house style from `VendorProductListItem`); else existing rendering unchanged.

- [ ] **Step 1: Create `utils/dealPricing.ts`** with the three pure functions exactly as specified (no react-native imports — pure TS).

- [ ] **Step 2: Extend product selects + populate `active_deal`**

In `ProductsClient` read methods, append to the select string: `, deal_products(special_price, special_deals(id, store_id, deal_title, is_active, start_date, end_date))`. After fetching, map rows: `active_deal = getActiveDealInfo(row.deal_products, product.store_id)`. (Optional embed — products without deals return `deal_products: []`.)

- [ ] **Step 3: Wire the three display surfaces**

Apply the display contract in `ProductCard`, `VendorProductListItem`, and product detail price block. Use the existing pill markup pattern; primary color for effective price; struck original only when a deal actually lowers the price.

- [ ] **Step 4: Verify (Review Focus #1, #2, #3)**

Run: `npx eslint utils/dealPricing.ts api/products/ProductsClient.ts components/ProductCard.tsx components/VendorProductListItem.tsx` + tsc Select-String on the same files. Manual scenarios on local stack:
- Product with no deal, no permanent discount → unchanged.
- Product with permanent discount only → existing struck+pill.
- Product in an active deal below its discounted price → deal price shown, struck `price`, pill shows combined % off `price`.
- Product in an EXPIRED deal → deal ignored (Review Focus #1).
- Product whose deal `special_price` is HIGHER than `discounted_price` → permanent discount shown, price not raised (Review Focus #2).
- Deal from another store's `deal_products` row (craft in Studio) → never applied (Review Focus #3).

- [ ] **Step 5: Commit**

```bash
git add utils/dealPricing.ts models/productsModels.ts api/products/ProductsClient.ts components/ProductCard.tsx components/VendorProductListItem.tsx "app/product/[id].tsx"
git commit -m "feat: surface active deal prices on student product surfaces with lowest-price-wins"
```

---

### Task 4: Cart snapshots deal price (P3)

**Files:**
- Modify: `api/cart/CartClient.ts` (`addToCart` :163-236, `bulkAddToCart` :520-570)

**Interfaces:**
- Consumes: `getActiveDealInfo`, `getEffectivePrice` from `utils/dealPricing.ts` (Task 3).
- Produces: none (behavior only) — `cart_items.discounted_price` now stores the effective (deal-aware) price; `item_total` is a generated column and follows automatically.

- [ ] **Step 1: Deal-aware pricing in `addToCart`**

Extend the product select at :176 with `, id, store_id, deal_products(special_price, special_deals(id, store_id, is_active, start_date, end_date))`. Compute `const deal = getActiveDealInfo(product.deal_products, product.store_id); const finalPrice = getEffectivePrice(product.price, product.discounted_price, deal);` and write `discounted_price: finalPrice === product.price ? null : finalPrice` at both write sites (:206 update, :224 insert). (`unit_price` stays `product.price` — it's the struck/base reference.)

- [ ] **Step 2: Same in `bulkAddToCart`** (:531 select, :558 write) — same computation per product.

- [ ] **Step 3: Verify (Review Focus #2, #4)**

Run: eslint + tsc Select-String on `api/cart/CartClient.ts`. Manual scenarios:
- Add a product with an active deal → cart shows deal price; place order → charged total matches cart (Review Focus #4 snapshot invariant).
- Expire the deal in Studio while item is in cart → price stays (snapshot).
- Add product, then create a deal for it → cart price unchanged until re-add (expected snapshot semantics).
- Product with `discounted_price = null`, no deal → `discounted_price` written as null, `unit_price` charged (Review Focus #2).

- [ ] **Step 4: Commit**

```bash
git add api/cart/CartClient.ts
git commit -m "feat: snapshot active deal price into cart at add-to-cart"
```

---

### Task 5: Campaign UI — multi-select products with per-product prices (P4 UI)

**Files:**
- Modify: `components/ProductSelectorModal.tsx` (add multi-select mode)
- Modify: `app/vendor/promotions.tsx` (campaign form + submit via RPC)
- Modify: `api/deals/DealsClient.ts` (`createDeal` → RPC; `getStoreDeals`/`getActiveStoreDeals` embed children), `api/deals/IDealsClient.ts` (signature change)
- Modify: `hooks/useDeals.ts` (create mutation args; invalidate products keys on all deal mutations)
- Modify: `models/vendorModels.ts` (`DealFormData`), `models/dealsModels.ts` (`SpecialDealWithProduct` embed shape)

**Interfaces:**
- Consumes: RPC `create_deal_with_products` (Task 2), `getEffectivePrice`-style prefill (Task 3 helper not needed here — prefill uses product's own `discounted_price`).
- Produces:
  - `ProductSelectorModalComponent` new optional props: `multiSelect?: boolean`, `selectedIds?: string[]`, `onSelectMany?: (products: Product[]) => void` (single-select props/behavior unchanged when `multiSelect` is falsy; in multi-select, rows toggle a checkmark and the modal has a "Done" button calling `onSelectMany` with all selected products).
  - `DealFormData`: `product_ids: string[]`, `special_prices: Record<string, string>` (product_id → price string), `deal_title`, `deal_description`, `start_date`, `end_date` (drop single `product_id`/`special_price` — update all usages in `promotions.tsx`).
  - `IDealsClient.createDeal(request: CreateDealCampaignRequest)` where `CreateDealCampaignRequest = { storeId, dealTitle, dealDescription?, startDate, endDate, productIds: string[], specialPrices: number[] }` — implemented as `supabase.rpc("create_deal_with_products", { p_store_id, p_deal_title, p_deal_description, p_start_date, p_end_date, p_product_ids, p_special_prices })`.
  - `SpecialDealWithProduct` gains `deal_products?: Array<{ special_price: number; product: { id; name; price; product_images } }>`.

- [ ] **Step 1: Multi-select mode in `ProductSelectorModal`**

Per the Produces block; keep the existing single-select path byte-compatible. In multi-select show a footer row with a count ("3 selected") and a "Done" primary button.

- [ ] **Step 2: Rework `DealsClient`**

- `createDeal` → RPC call (above); delete the old two-step insert and its now-unused `original_price` fetch.
- `getStoreDeals`/`getActiveStoreDeals`: extend embed to `deal_products(special_price, product(id, name, price, product_images))`; stop client-recomputing `discount_percentage` off `product.price` when children exist — for campaigns use `deal.discount_percentage` (DB generated, Σ-based display) and show product count + "from ₹X" (min child `special_price`) in the card. Keep existing single-product rendering for legacy rows (`product_id` non-null).
- Update `IDealsClient` to match.

- [ ] **Step 3: Rework `promotions.tsx` create/edit flow**

- Form: "Deal Title" label → "Deal Name (e.g., Diwali Special)"; date fields/validation unchanged (reuse the `dateError` inline-error flow from the previous fix; `end > start` still enforced).
- Product area becomes: Pressable showing "N products selected" → opens `ProductSelectorModal` in `multiSelect` mode → on selection, render one price row per product (name + TextInput prefilled with `discounted_price ?? price`, numeric, same ₹0–999,999.99 guard as existing special_price input).
- Submit validation: ≥ 1 product; every price non-empty, > 0, and ≤ that product's `price` (block saving a "deal" that raises price) — inline `dateError`-style error or per-row error text.
- `handleUpdateDeal`: update deal row (title/description/dates) then delete + re-insert children client-side (RLS allows store owner); no notifications.
- Deals list card: campaign rows show product count + from-price.
- `hooks/useDeals.ts`: `useCreateDeal`/`useUpdateDeal`/`useDeleteDeal`/`useToggleDealStatus` additionally invalidate `["products"]` root key (student prices refresh).

- [ ] **Step 4: Verify (Review Focus #3, #5)**

eslint + tsc on all touched files. Manual on local stack:
- Create "Diwali Special" with 3 products at different prices → list shows campaign card; Studio confirms `deal_products` rows; second user with a past order receives exactly one PROMOTION notification (Review Focus #5) with push arriving (dev build).
- Edit campaign: change a price → children replaced, no new notification.
- Attempt to include a product from another store in the RPC payload (Studio or console) → exception (Review Focus #3).
- Student side: home/store/detail show new prices; add to cart charges them (end-to-end).

- [ ] **Step 5: Commit**

```bash
git add components/ProductSelectorModal.tsx app/vendor/promotions.tsx api/deals hooks/useDeals.ts models/vendorModels.ts models/dealsModels.ts
git commit -m "feat: campaign-style bulk deals with per-product prices"
```

---

### Task 6: Promotion notification routing + channel (P5)

**Files:**
- Modify: `app/notification/[id].tsx:76,99` (PROMOTION cases)
- Modify: `supabase/functions/push/index.ts:155-165` (`getChannelId`)

**Interfaces:**
- Consumes: notification `data = { store_id, deal_id }` written by the RPC (Task 2).
- Produces: none.

- [ ] **Step 1: Route PROMOTION taps to the store page**

In `app/notification/[id].tsx`, the `NotificationType.PROMOTION` switch cases navigate to `router.push(\`/vendor/${notification.data.store_id}\`)` (student-facing store page) when `data.store_id` exists; fall back to the notifications-safe default otherwise.

- [ ] **Step 2: Map type 7 to a promotions channel**

In `getChannelId`, add `case 7: return "promotions";`. Follow the file's existing channel-creation pattern (wherever channels are registered/created above `getChannelId`) to register the `promotions` channel with an appropriate name/importance so Android shows it correctly.

- [ ] **Step 3: Verify (Review Focus #5)**

eslint + tsc on `app/notification/[id].tsx` (edge function is Deno — no repo lint; keep diff minimal). Manual (dev build — push doesn't work in Expo Go): create a deal → notification appears in list, tap opens the store page; `node scripts/send-test-push.js`-style check or logcat shows delivery on the `promotions` channel.

- [ ] **Step 4: Commit**

```bash
git add app/notification/[id].tsx supabase/functions/push/index.ts
git commit -m "feat: route promotion notifications to store page and add promotions push channel"
```

---

## Final handoff (end of Task 6 verification)

List for the user to run against **prod** (never executed by the agent):
1. `npx supabase db reset` equivalent on prod = apply migration via `supabase db push` or Dashboard SQL for `supabase/migrations/20261017120000_deal_products_and_create_rpc.sql`.
2. Deploy the updated edge function: `npx supabase functions deploy push`.
3. Rebuild native dev/preview builds (edge function + app changes don't hot-reload).
