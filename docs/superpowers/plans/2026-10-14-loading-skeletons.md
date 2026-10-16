# Loading Skeletons Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace page-level and component-level loading spinners with shimmer skeletons that mirror the layout replacing them, using a hand-rolled `Shimmer` primitive and no new dependencies.

**Architecture:** One `Shimmer` primitive built on the already-installed `react-native-reanimated` 4.5.1 + `expo-linear-gradient` ~57.0.2. Shape components compose `Shimmer` and are grouped into two files by geometry (rows, blocks). Screens swap their `isLoading` spinner for composed shapes. Pull-to-refresh and submit-in-flight spinners are untouched.

**Tech Stack:** Expo SDK 57, React Native 0.86.3 (New Architecture), TypeScript strict, expo-router v6, NativeWind/Tailwind, TanStack Query v5, `react-native-reanimated` 4.5.1, `expo-linear-gradient` ~57.0.2.

**Spec:** `docs/superpowers/specs/2026-10-14-loading-skeletons-design.md` — the plan argues from the spec, so both travel together. The spec holds the full per-screen rollout tables (gate line numbers and what each skeleton must contain); this plan does not repeat them.

## Global Constraints

- **Zero new dependencies.** `package.json` and `package-lock.json` must be byte-identical at the end. No `npm install`, no `npx expo install`.
- **Never run `npm run reset-project`.**
- **Never touch the remote/prod Supabase database.** This task needs no DB work at all.
- TypeScript strict; `@/*` maps to repo root.
- Colors come from `constants/Colors.ts` via `useColorScheme()` and the `Theme` context. Never introduce a second source of truth for the base or highlight color, and never hard-code a grey.
- Text uses `ThemedText`, surfaces use `ThemedView`, or NativeWind `dark:` variants alongside `light` values.
- **Spinners are KEPT** at all 10 `RefreshControl` sites and all ~25 mutation `isPending` button states, including the shared `components/Common/ActionButton.tsx` `loading` prop used by every auth screen, feedback, and checkout.
- Skeletons render on **first load only**. Never gate on `isFetching`/`isRefetching` — TanStack Query v5 sets `isLoading` false when cached data exists, and that is correct.
- Do not reformat files you do not otherwise change.
- Commits use conventional prefixes, lowercase: `feat:`, `fix:`, `chore:`.

## Verification Commands

There is **no test framework configured** — AGENTS.md states this explicitly, and adding one is out of scope. Every task's gate is:

```
npx tsc --noEmit 2>&1 | Measure-Object -Line
```
Baseline is **82 lines** of output (pre-existing errors across ~20 files). Must not exceed 82.

```
npm run lint 2>&1
```
Baseline is ~6 pre-existing errors and ~280 warnings. No **new** issues in touched files.

```
git diff --stat package.json package-lock.json
```
Must be empty in every task.

Repo-wide guards, run where the task says:

```
git grep -n "Math.random" -- "components/ui/Skeleton"     # must return nothing
git grep -rn "ActivityIndicator" -- "app/(tabs)/index.tsx" # example: must return nothing once rolled out
```

## Review Focus

These five failure modes are implied by the spec but not caught by `tsc` or `lint`. Each is pinned to the task that owns the code, in that task's steps.

1. **Skeleton flashes on refetch.** A screen gated on `isFetching` shows a skeleton over already-rendered cached content. *Most likely first on the analytics screen, which refetches on every period-tab change.* → Pinned in Task 10.
2. **Layout jump on hydrate.** Skeleton is taller or shorter than the content it replaces, so the page visibly lurches when data lands. *Most likely first on student Orders, whose current skeleton omits the Active/History tab selector and the review chips.* → Pinned in Task 4.
3. **Shimmer runs forever.** The `withRepeat` loop outlives the content it belongs to — battery drain and a shimmer visible behind or above loaded content. *Most likely first on a screen that keeps the skeleton mounted and merely hides it with `display: none`.* → Pinned in Task 1.
4. **Skeleton unreadable in dark mode.** Base and highlight both derived from the light palette, so in dark mode the block is either invisible or glaring. *Applies to every screen.* → Pinned in Tasks 1 and 10.
5. **Skeleton swallows pull-to-refresh.** The `menu.tsx` pattern — `refreshing={isLoading}` — means first load renders a skeleton where a `RefreshControl` should be, and refresh renders no indicator at all. → Pinned in Task 9.

---

## Task 1: `Shimmer` primitive

**Files:**
- Create: `components/ui/Skeleton/Shimmer.tsx`

**Interfaces:**
- Consumes: `useColorScheme()`, `constants/Colors.ts`, `react-native-reanimated` (`useSharedValue`, `withRepeat`, `withTiming`, `useAnimatedStyle`), `expo-linear-gradient` (`LinearGradient`).
- Produces:
  ```ts
  export function Shimmer(props: {
    width: DimensionValue;
    height: DimensionValue;
    borderRadius?: number;   // default 8
    circle?: boolean;        // square + borderRadius = height/2
    style?: StyleProp<ViewStyle>;
    durationMs?: number;     // default 1200, one full sweep
  }): JSX.Element
  ```
  Every later task imports this exact name and signature. `width` and `height` accept any RN dimension value including `"100%"`. No caller ever passes a color.

- [ ] **Step 1: Create `components/ui/Skeleton/Shimmer.tsx`**

A `View` of the given `width`/`height`/`borderRadius` with `overflow: "hidden"`, containing an absolutely-positioned `LinearGradient` whose `x` position is driven by a Reanimated shared value animated `0 → 1` with `withRepeat(withTiming(duration, { easing: Easing.linear }), -1, false)`. Base color and the two gradient stops derive from `Colors[colorScheme ?? "light"]`. Module-level constants for the animation durations — never `Math.random()` anywhere in the file.

- [ ] **Step 2: Guard against randomness and leaked loops**

Run:
```
git grep -n "Math.random" -- "components/ui/Skeleton"
```
Expected: no output. Then confirm the animated style is produced by `useAnimatedStyle` on a shared value created by `useSharedValue` (so Reanimated releases it on unmount) and that no `setInterval`/`setTimeout` is present.

Run:
```
git grep -n "setInterval\|setTimeout" -- "components/ui/Skeleton"
```
Expected: no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → must be ≤ 82.
Run `npm run lint` → no new issues in `Shimmer.tsx`.

- [ ] **Step 4: Commit**

```
git add components/ui/Skeleton/Shimmer.tsx
git commit -m "feat: add shimmer skeleton primitive"
```

---

## Task 2: Row-shaped skeletons

Runs in parallel with Task 3. Both depend only on Task 1.

**Files:**
- Create: `components/ui/Skeleton/ListSkeletons.tsx`

**Interfaces:**
- Consumes: `Shimmer` (exact signature above).
- Produces, all named exports from `@/components/ui/Skeleton/ListSkeletons`:
  ```ts
  export function ListSkeleton(props: { itemCount?: number; renderItem: () => JSX.Element }): JSX.Element
  export function MediaListRowSkeleton(): JSX.Element        // thumbnail circle + two text lines + trailing line
  export function ProductRowSkeleton(): JSX.Element          // square thumb + name/price lines + trailing stepper block
  export function StudentOrderCardSkeleton(): JSX.Element    // store row + item rows + status pill + full-width button
  export function VendorOrderCardSkeleton(): JSX.Element     // order id + customer line + item rows + status pill
  export function ReviewCardSkeleton(): JSX.Element          // avatar circle + name/date lines + star row + body lines
  ```

- [ ] **Step 1: Create `components/ui/Skeleton/ListSkeletons.tsx`**

`ListSkeleton` is a vertical stack with a consistent `gap`, repeating `renderItem()` `itemCount` times (default 3). It preserves the API the one existing consumer already uses: `itemCount` + `renderItem`, not `count`.

Each row shape is a single `View` composed of `Shimmer` instances only. Use `"100%"` and percentage widths so rows reflow inside whatever padding the real component sits in. Every **row shape** (the five `...Skeleton` components other than `ListSkeleton`) takes **no props** — callers needing variation compose `ListSkeleton` around them. `ListSkeleton` itself keeps its two props.

- [ ] **Step 2: Guard**

Run `git grep -n "Math.random" -- "components/ui/Skeleton"` → no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues in the new file.

- [ ] **Step 4: Commit**

```
git add components/ui/Skeleton/ListSkeletons.tsx
git commit -m "feat: add row-shaped skeleton components"
```

---

## Task 3: Block-shaped skeletons

Runs in parallel with Task 2. Both depend only on Task 1.

**Files:**
- Create: `components/ui/Skeleton/LayoutSkeletons.tsx`

**Interfaces:**
- Consumes: `Shimmer` (exact signature above).
- Produces, all named exports from `@/components/ui/Skeleton/LayoutSkeletons`:
  ```ts
  export function VendorCardSkeleton(props: { compact?: boolean }): JSX.Element  // compact = explore horizontal rail
  export function CategoryTileSkeleton(): JSX.Element
  export function ProductGridSkeleton(): JSX.Element     // 2-column flex-wrap, 4 cards
  export function StatCardsSkeleton(props: { count?: number }): JSX.Element     // default 4
  export function HeroSkeleton(): JSX.Element            // full-width image block + title/price/subtitle
  export function FormFieldStackSkeleton(props: { count?: number }): JSX.Element // default 4
  export function ProfileSkeleton(): JSX.Element         // avatar + name + contact + store sub-row + menu rows
  export function ChartSkeleton(): JSX.Element           // axis lines + 7 bars, deterministic heights
  export function ChatBubblesSkeleton(): JSX.Element     // alternating left/right bubbles
  ```

- [ ] **Step 1: Create `components/ui/Skeleton/LayoutSkeletons.tsx`**

Same rules as Task 2: `Shimmer` instances composed inside `View`s, no props other than the ones listed, percentage widths where the real layout is fluid.

`ChartSkeleton` bar heights must come from a **module-level frozen array** of numbers — this replaces the current `Math.random()`-per-render implementation that flickers. `ChatBubblesSkeleton` likewise uses fixed bubble widths per side, not random.

- [ ] **Step 2: Guard**

Run `git grep -n "Math.random" -- "components/ui/Skeleton"` → no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues in the new file.

- [ ] **Step 4: Commit**

```
git add components/ui/Skeleton/LayoutSkeletons.tsx
git commit -m "feat: add block-shaped skeleton components"
```

---

## Task 4: Retire `LoadingStates.tsx` skeletons and rebuild the Orders skeleton

**Files:**
- Modify: `components/ui/LoadingStates.tsx` — delete `LoadingOverlay`, `SkeletonBox`, `ProductCardSkeleton`, `OrderCardSkeleton`, `ChatMessageSkeleton`, `ListSkeleton`, `DashboardStatsSkeleton`, `ProfileSkeleton`, `ChartSkeleton`. **Keep `ErrorState` and `EmptyState` exactly as they are.**
- Modify: `components/StudentSide/StudentOrders/OrdersLoadingState.tsx` — repoint imports to the new directory and add the missing chrome.

**Interfaces:**
- Consumes: `ListSkeleton`, `StudentOrderCardSkeleton` from Task 2.
- Produces: `@/components/ui/LoadingStates` exports exactly `ErrorState` and `EmptyState` — nothing else. This is the contract Tasks 6–8 rely on, so no consumer other than `OrdersLoadingState.tsx` needs editing.

- [ ] **Step 1: Read the real screen before writing the skeleton**

Read `app/(tabs)/orders.tsx` in full. List every element it renders **above** the order list while loading — at minimum the `OrdersTabSelector` Active/History pill row with counts and the horizontal "Review your orders" chips. The skeleton must render all of them or the content will jump on hydrate.

- [ ] **Step 2: Rewrite `OrdersLoadingState.tsx`**

Swap `import { ListSkeleton, OrderCardSkeleton } from "@/components/ui/LoadingStates"` for `import { ListSkeleton, StudentOrderCardSkeleton } from "@/components/ui/Skeleton/ListSkeletons"`, render the tab selector and chips as skeletons alongside the list, and keep `error`/`empty` behaviour untouched.

- [ ] **Step 3: Delete the skeletons from `LoadingStates.tsx`**

Remove the nine exports named above. Then verify:
```
git grep -n "from \"@/components/ui/LoadingStates\"" -- "*.tsx"
git grep -n "SkeletonBox\|LoadingOverlay" -- "components/ui/LoadingStates.tsx"
```
Expected for the first: exactly the two known consumers, `OrdersErrorState.tsx` and `OrdersList.tsx`, importing `ErrorState`/`EmptyState` — and nothing importing a skeleton from that path.
Expected for the second: no output.

Do **not** grep for `ChartSkeleton`, `ChatMessageSkeleton`, `DashboardStatsSkeleton`, `OrderCardSkeleton` or `ProductCardSkeleton` repo-wide — Tasks 2 and 3 deliberately created same-named exports under `components/ui/Skeleton/`, so those greps are expected to return hits there.

- [ ] **Step 4: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues.

- [ ] **Step 5: Commit**

```
git add components/ui/LoadingStates.tsx components/StudentSide/StudentOrders/OrdersLoadingState.tsx
git commit -m "refactor: retire unused static skeletons, rebuild orders skeleton"
```

---

## Task 5: Student screens

**Files:**
- Modify: `app/(tabs)/index.tsx:175`, `app/(tabs)/explore.tsx:159`, `app/(tabs)/cart.tsx:154`
- Modify: `components/Cart/CartLoadingState.tsx` — currently renders a real header followed by a spinner; it is the component behind the `cart.tsx` gate and the design doc names it the main target for a real skeleton. The header it renders stays; the spinner below it becomes cart item rows plus an order summary card.

**Interfaces:**
- Consumes: all exports from Task 2 and Task 3; the design doc's **"Student — `app/(tabs)/`"** table for what each skeleton must contain.

- [ ] **Step 1: Build each screen's skeleton composition**

For each row of the design doc's Student table, replace the named gate's spinner with shapes composed from Task 2/Task 3 exports. Keep every element the design doc's "stays visible" column lists — hero, search, category filters, headers — rendered while the skeleton shows.

`explore.tsx` renders **one** query — `useStores()` at `:54` — which feeds the stats banner, category tiles and vendor rail together. Gate it with a single composed skeleton block spanning those sections. (An earlier draft of this plan said "three independent query results"; that was wrong and would have produced three gates on one query.) Header and search stay visible.

- [ ] **Step 2: Confirm no spinner remains**

```
git grep -n "ActivityIndicator" -- "app/(tabs)/index.tsx" "app/(tabs)/explore.tsx" "app/(tabs)/cart.tsx" "components/Cart/CartLoadingState.tsx"
```
Expected: no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues in the touched files.

- [ ] **Step 4: Commit**

```
git add "app/(tabs)/index.tsx" "app/(tabs)/explore.tsx" "app/(tabs)/cart.tsx" components/Cart/CartLoadingState.tsx
git commit -m "feat: skeletons for student home, explore and cart"
```

---

## Task 6: Vendor tab screens

**Files:**
- Modify: `app/(vendor-tabs)/dashboard.tsx:286,339`, `app/(vendor-tabs)/orders.tsx:297`, `app/(vendor-tabs)/menu.tsx:640`, `app/(vendor-tabs)/profile.tsx:145,149`

**Interfaces:**
- Consumes: Task 2/Task 3 exports; the design doc's **"Vendor — `app/(vendor-tabs)/`"** table.

- [ ] **Step 1: Build each screen's skeleton composition**

Follow the design doc table. `orders.tsx` currently renders the text string `"Loading orders..."` rather than a spinner — replace that gate too.

- [ ] **Step 2: Confirm no spinner remains**

```
git grep -n "ActivityIndicator" -- "app/(vendor-tabs)/dashboard.tsx" "app/(vendor-tabs)/orders.tsx" "app/(vendor-tabs)/menu.tsx" "app/(vendor-tabs)/profile.tsx"
```
Expected: no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues in touched files.

- [ ] **Step 4: Commit**

```
git add "app/(vendor-tabs)/dashboard.tsx" "app/(vendor-tabs)/orders.tsx" "app/(vendor-tabs)/menu.tsx" "app/(vendor-tabs)/profile.tsx"
git commit -m "feat: skeletons for vendor dashboard, orders, menu and profile"
```

---

## Task 7: Vendor sub-screens

**Files:**
- Modify: `app/vendors.tsx:127,138`, `app/vendor-categories.tsx:79,90`, `app/vendor/[id].tsx:353,366,650`, `app/vendor/store-info.tsx:236,240`, `app/vendor/operating-hours.tsx:165,168`, `app/vendor/product-detail/[id].tsx:228,232`, `app/vendor/promotions.tsx:578,682`

**Interfaces:**
- Consumes: Task 2/Task 3 exports; the design doc's **"Vendor sub-screens — `app/vendor/`"** table.

- [ ] **Step 1: Build each screen's skeleton composition**

Follow the design doc table. Sticky action bars and save buttons stay rendered, per the table's "stays" column.

- [ ] **Step 2: Confirm no spinner remains**

```
git grep -n "ActivityIndicator" -- "app/vendors.tsx" "app/vendor-categories.tsx" "app/vendor"
```
Expected: no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues.

- [ ] **Step 4: Commit**

```
git add app/vendors.tsx app/vendor-categories.tsx app/vendor
git commit -m "feat: skeletons for vendor sub-screens"
```

---

## Task 8: Detail and single-entity screens

**Files:**
- Modify: `app/product/[id].tsx:257,693`, `app/order/[id].tsx:166`, `app/order-tracking/[id].tsx:262`, `app/user/[id].tsx:55`, `app/notification/[id].tsx:187`, `app/chat/index.tsx:27`, `app/chat/[orderId].tsx:288`, `app/notifications.tsx:158`, `app/profile/favorites.tsx:351`, `app/profile/devices.tsx:154`, `app/profile/notifications.tsx:152`, `app/profile/addresses.tsx:214`, `app/analytics/earnings.tsx:164`, `components/support/SupportTicketsList.tsx:70`, `components/support/SupportTicketChat.tsx:104`

**Interfaces:**
- Consumes: Task 2/Task 3 exports; the design doc's **"Detail and single-entity screens"** table.

- [ ] **Step 1: Build each screen's skeleton composition**

Follow the design doc table. `profile/addresses.tsx` and `vendor-tabs/orders.tsx` render text-only loading strings — treat those gates the same as spinners.

**Do not touch the `RefreshControl` wiring** on `order-tracking/[id].tsx` and `profile/devices.tsx`; only the `isLoading` gate changes.

- [ ] **Step 2: Confirm no spinner remains**

```
git grep -n "ActivityIndicator" -- "app/product" "app/order" "app/order-tracking" "app/user" "app/notification" "app/chat" "app/notifications.tsx" "app/profile" "app/analytics" "components/support"
```
Expected: no output.

- [ ] **Step 3: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues.

- [ ] **Step 4: Commit**

```
git add app/product app/order app/order-tracking app/user app/notification app/chat app/notifications.tsx app/profile app/analytics components/support
git commit -m "feat: skeletons for detail and single-entity screens"
```

---

## Task 9: Defect fixes

**Files:**
- Modify: `app/(vendor-tabs)/menu.tsx:888`
- Modify: `app/auth/role-selection.tsx:147`
- Modify: `app/(tabs)/profile.tsx:15`
- Modify: `docs/PERFORMANCE_OPTIMIZATIONS.md:128`
- Modify: `AGENTS.md` — the description paragraph near the top, which reads "built with Expo SDK 54". Change only the version token to 57; do not otherwise rewrite AGENTS.md.

**Interfaces:**
- Consumes: nothing from earlier tasks.

- [ ] **Step 1: Fix `menu.tsx` pull-to-refresh token**

`menu.tsx:888` passes `refreshing={isLoading}` to `RefreshControl`. Under TanStack Query v5 `isLoading` is true only on the initial pending load, so refresh shows no indicator. Change the token to `isRefetching`. This is the single carve-out the design doc's non-goals permit.

- [ ] **Step 2: Remove dead spinner code**

`app/auth/role-selection.tsx:147` contains `{false ? <ActivityIndicator /> : ...}` — a permanently-false ternary. Evaluate it to the else-branch and drop the `ActivityIndicator` import.
`app/(tabs)/profile.tsx:15` imports `ActivityIndicator` without ever rendering it — remove the unused import.

- [ ] **Step 3: Correct stale documentation**

`docs/PERFORMANCE_OPTIMIZATIONS.md:128-143` claims a full skeleton suite is in use; only `OrderCardSkeleton` and `ListSkeleton` ever were, on one screen. Rewrite that section to describe what this branch actually ships.

`AGENTS.md` line 1 says "Expo SDK 54"; `package.json` says `"expo": "^57.0.0"` with `react-native` 0.86.3. Correct the version only — do not otherwise rewrite AGENTS.md.

- [ ] **Step 4: Typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues.

- [ ] **Step 5: Commit**

```
git add "app/(vendor-tabs)/menu.tsx" "app/auth/role-selection.tsx" "app/(tabs)/profile.tsx" docs/PERFORMANCE_OPTIMIZATIONS.md AGENTS.md
git commit -m "fix: pull-to-refresh token, dead spinner code, stale docs"
```

---

## Task 10: Final verification

**Files:** none modified. This is the gate before handoff.

- [ ] **Step 1: Zero new dependencies**

```
git diff --stat main...HEAD -- package.json package-lock.json
```
Expected: empty. A single added line here invalidates the whole branch's constraint.

- [ ] **Step 2: No `Math.random` in any skeleton**

```
git grep -n "Math.random" -- "components/ui/Skeleton"
```
Expected: no output.

- [ ] **Step 3: Every spinner is accounted for**

```
git grep -n "ActivityIndicator" -- "app" "components" | Measure-Object -Line
```
Review each remaining hit against the design doc's "Explicitly kept as spinners" section. Every surviving hit must be a `RefreshControl`, a mutation/`isPending` button, an auth bootstrap gate, or `app/test-notifications.tsx`. Any other hit is a missed gate — report it, do not silently accept it.

- [ ] **Step 4: Full typecheck and lint**

Run `npx tsc --noEmit 2>&1 | Measure-Object -Line` → ≤ 82.
Run `npm run lint` → no new issues versus the ~6 error / ~280 warning baseline.

- [ ] **Step 5: Manual device pass**

Requires a development build (Expo Go is not sufficient for this app's push, and the shimmer must be judged on device anyway). Verify in **both light and dark mode** on: Home, Explore, Orders (student), Cart, vendor Dashboard, one detail screen.

For each, confirm:
- The shimmer **stops** when content loads (Review Focus 3).
- No skeleton appears on pull-to-refresh (Review Focus 5).
- The page does not lurch when content replaces the skeleton (Review Focus 2).
- The skeleton is legible, not glaring, in dark mode (Review Focus 4).

- [ ] **Step 6: Confirm skeletons never flash over cached data**

Navigate to analytics, change the period tab, and change it back. The chart must **not** be replaced by a skeleton on the return trip (Review Focus 1 — `isLoading` is false because data is cached; if a skeleton appears, the gate is wrong).

- [ ] **Step 7: Hand off**

Report: the tsc line count, the lint delta, confirmation that `package.json` is unchanged, the list of any surviving `ActivityIndicator` hits with justification, and the outcome of Steps 5–6. Leave commits uncommitted for user review only if the user has asked for that; otherwise this branch is ready for review as a whole.
