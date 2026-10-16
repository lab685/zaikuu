# Loading Skeletons — Design

Date: 2026-10-14
Branch: `feat/loading-skeletons`
Status: awaiting approval

## Intent

The app shows circular `ActivityIndicator` spinners for page and section loads. A
spinner claims "something is happening" and nothing else. A skeleton states a
layout contract — a card here, an image left, a price right — so the real content
lands where the eye already is, and the wait feels shorter than it measures.

The goal is to replace page-level and component-level loading spinners with
shimmer skeletons that mirror the layout that replaces them.

## Decisions already made

These were decided with the user and are not open:

1. **Skeletons for page loads and component/section loads.** Anywhere a whole
   route or a whole content block is being waited on.
2. **Circular spinners are KEPT** for pull-to-refresh (`RefreshControl`) and for
   submit-in-flight buttons. There is no layout to mirror in either case.
3. **The shimmer is hand-rolled.** No third-party skeleton library is added.
   The `moti` decision was reversed after verification: moti's last release
   (`0.30.0`, Jan 2025) predates Reanimated 4, and GitHub issue
   `nandorojo/moti#391` reports it broken on Reanimated 4 with the v4 upgrade
   PR unmerged. The alternatives (`react-native-reanimated-skeleton`,
   `react-native-shimmer-placeholder`) both peer-depend on
   `react-native-linear-gradient`, which duplicates the already-installed
   `expo-linear-gradient`. The primitive is built directly on
   `react-native-reanimated` 4.5.1 + `expo-linear-gradient` ~57.0.2, both
   already present. Net dependency change: **zero**.
   The existing in-house skeleton components are rebuilt on it rather than kept
   alongside it.

## Goals

- Every page-level and section-level loading gate renders a shimmer skeleton
  that mirrors the real layout.
- Skeletons are modular: shared shapes reused across screens, composed per screen.
- Correct in both light and dark themes.
- No layout jump when real content replaces the skeleton.
- Shimmer animation stops once content renders.

## Non-goals

- Not touching pull-to-refresh or submit-in-flight spinners.
- Not changing any data-fetching or TanStack Query logic.
  **One carve-out:** `app/(vendor-tabs)/menu.tsx:888` wires
  `refreshing={isLoading}`, which is wrong under TanStack Query v5 — `isLoading`
  is only true on the initial pending load, so pull-to-refresh shows no spinner.
  The correct token is `isRefetching`. This is a one-line token swap with no
  schema or network change, and it is in scope because it is the same
  "loading feels broken" defect this project exists to fix.
- Not adding skeletons where there is no layout to mirror: auth bootstrap gates
  (`RoleBasedRouter`, `withAuth`), and `app/test-notifications.tsx`.
- Not addressing the TanStack v5 behaviour where cached data renders instantly
  with `isLoading === false`. Skeletons appear on **first load only**, never on
  refetch. This is correct and desired, but it means a screen with cached data
  will never show a skeleton again in that session.

## Anti-goals

Failure looks like any of these, even if the code technically works:

- A generic grey block that does not match the layout replacing it.
- A skeleton noticeably taller or shorter than the real content — content jumps
  on hydrate.
- The shimmer continuing to animate after content has loaded.
- A skeleton flashing briefly on refetch while cached data is already on screen.
- A skeleton that stays light grey in dark mode.

## Constraints

- **Expo SDK 57** (`"expo": "^57.0.0"`, `react-native` 0.86.3, `react` 19.2.3).
  Note: `AGENTS.md` still says "Expo SDK 54" — that is stale and should be
  corrected separately.
- React Native New Architecture, TypeScript strict, NativeWind.
- `react-native-reanimated` 4.5.1 and `react-native-worklets` 0.10.1 are
  already installed and in active use (`HelloWave.tsx`,
  `AnimatedBottomTabIcon.tsx`, `ParallaxScrollView.tsx`,
  `chat/MessageBubble.tsx`).
- **No new dependency is added.** `react-native-reanimated` 4.5.1 plus
  `expo-linear-gradient` ~57.0.2 (both already present) are sufficient for the
  shimmer. This is deliberate: OTA updates ship the JS bundle to users, so
  bundle growth is a direct cost. The bundle delta must be confirmed as zero
  before merge.
- Colors follow the house convention: `useColorScheme()` +
  `Colors[colorScheme ?? "light"]`, wrapped in `ThemedView`, text in
  `ThemedText`, with NativeWind `dark:` variants alongside. `constants/Colors.ts`
  is the source of truth. Do not add a third source of truth for the shimmer
  highlight color.
- `api/` and `models/` deliberately have no barrel files. `hooks/index.ts` exists.
- No test framework is configured. Verify with `npx tsc --noEmit` (baseline: 82
  lines of output) and `npm run lint` (baseline: ~6 errors, ~280 warnings). Only
  check files touched by this work.
- Never run `npm run reset-project`.

## Current state (verified)

`components/ui/LoadingStates.tsx` is a 390-line in-house skeleton library with
eight exports. **Exactly one screen uses it**: `components/StudentSide/StudentOrders/OrdersLoadingState.tsx`
imports `ListSkeleton` and `OrderCardSkeleton`. The other six skeletons are dead
code, imported nowhere.

None of them shimmer. `SkeletonBox` (line 80) is a static
`bg-gray-200 dark:bg-gray-700` rectangle with inline dimensions.

Known defects to fix during the rebuild:

- `ChartSkeleton` (line 266) and `ChatMessageSkeleton` (line 151) call
  `Math.random()` during render. They re-randomize on every re-render and
  visibly flicker. Any randomness must be computed once outside the component.
- `OrdersLoadingState` omits the `OrdersTabSelector` (Active/History pill row
  with counts) and the horizontal "Review your orders" chips that the real
  screen renders, so content jumps on hydrate. `OrderCardSkeleton` also omits
  the per-item rows and the full-width "Track Order" button.
- `LoadingOverlay` (line 55) has zero usages.
- `docs/PERFORMANCE_OPTIMIZATIONS.md` (lines 128-143) claims a full skeleton
  suite is in use. It is not; only `OrderCardSkeleton` and `ListSkeleton` are
  wired up, on one screen. That doc must be corrected or removed as part of
  this work.

### Scale

39 files contain `ActivityIndicator`, at ~52 render sites. These are not 52
independent skeletons. The same shapes repeat heavily:

| Shape | Screens |
|---|---|
| Media list row (thumb/avatar + 2 text lines + trailing) | notifications, favorites (x2 tabs), devices, addresses, chat/index, support tickets, cart — 7 screens, ~10 instances |
| Form field stack | store-info, operating-hours, vendor/product-detail, checkout, profile/edit — 5 |
| Profile menu row | (tabs)/profile, (vendor-tabs)/profile, profile/notifications, profile/settings — 4 |
| Detail hero image | product/[id], vendor/[id], user/[id] — 3 |
| Vendor/store card | vendors.tsx, explore popular rail, favorites stores tab — 3 |
| Product row | (vendor-tabs)/menu, vendor/[id] menu, favorites products tab — 3 |
| Category tile | explore, vendor-categories — 2 |
| Stat card row | (vendor-tabs)/dashboard, explore stats banner — 2 |
| Vendor order card | (vendor-tabs)/dashboard, (vendor-tabs)/orders — 2 (shared `OrderCard`) |
| Review card | product/[id], vendor/[id] — 2 |
| Chat bubbles | chat/[orderId], support chat — 2 |
| Product grid card | (tabs)/index — 1 |
| Student order card | (tabs)/orders — 1 |
| Chart block | analytics/earnings — 1 |

## Architecture

A new directory `components/ui/Skeleton/` holding one primitive and the shape
components. `components/ui/LoadingStates.tsx` is retired: its useful shapes move
into the new directory rebuilt on the hand-rolled `Shimmer`, its `ErrorState`
and `EmptyState`
exports move out unchanged (they are not skeletons and are actively used by
`OrdersErrorState` and `OrdersList`), and its dead exports are deleted.

### The primitive

`Shimmer` — a single reusable animated block, ~40 lines, built on
`react-native-reanimated` + `expo-linear-gradient`. It takes sizing and
presentation props so callers never hand-roll an animation:

- `width: DimensionValue` and `height: DimensionValue` — any RN dimension
  value, including `"100%"`.
- `borderRadius?: number` (default `8`) — round avatars pass a large value or
  half the height; set `borderRadius` equal to `height / 2` for a pill.
- `circle?: boolean` — shorthand for a square block with `borderRadius` of
  `height / 2`.
- `style?: StyleProp<ViewStyle>` — the escape hatch for margins and flex
  alignment. Composition happens through `style`, never through new props.
- `durationMs?: number` (default `1200`) — one full sweep.

It resolves its own colors from the theme so no caller passes a color, and it
must:

- Use the theme surface color as the base, and a highlight derived from
  `Colors[scheme]` rather than a hard-coded grey.
- Stop animating when unmounted; do not leave a running loop behind. Use
  Reanimated's `useSharedValue` + `withRepeat(withTiming(...), -1)` and let
  unmount clean it up.
- Use stable, module-level animation constants — never `Math.random()` in
  render.

### Shape components

Rebuild the six existing shapes on `Shimmer` and add the missing ones. Exact
granularity is the builder's call, but every gate listed below must be covered:

**Rebuilt from `LoadingStates.tsx`** (fixing the defects noted above):
`ProductCardSkeleton` (add the "by store" line the real card has),
`OrderCardSkeleton` (add item rows and the Track Order button),
`ChatMessageSkeleton` (remove `Math.random()`),
`DashboardStatsSkeleton`, `ProfileSkeleton` (add the store sub-row),
`ChartSkeleton` (remove `Math.random()`).

**New:** media list row, vendor/store card (plus a compact variant for the
explore rail), category tile, vendor order card, product row, review card,
detail hero, form field stack.

Each shape takes the same width/padding context as the real component it stands
in for, so swapping them is a one-line substitution at the call site.

## Screen rollout

Each entry names the gate that must change. Spinners in the "kept" list are not
touched.

### Student — `app/(tabs)/`

| Screen | Gate | Replace with |
|---|---|---|
| `index.tsx` (Home) | line 175/177, product grid only | 6-8 product grid cards, 2-column flex-wrap. Hero, search and category filter stay visible. |
| `explore.tsx` | line 159/161 | stats banner (3 number columns), category tile grid, popular-vendor horizontal rail, quick actions. Header and search stay. |
| `orders.tsx` | line 154, already `OrdersLoadingState` | rebuild: must include the Active/History tab selector and the "Review your orders" chips, plus item rows and Track button per card. |
| `cart.tsx` → **actual path `app/cart.tsx`** (NOT `app/(tabs)/cart.tsx`; there is no file at the tabs path) | line 155, currently `CartLoadingState` (header + spinner) | cart item rows + order summary card. Real header stays. The spinner lives inside `components/Cart/CartLoadingState.tsx:29`, which is what actually changes; `app/cart.tsx` itself has no `ActivityIndicator`. |

`profile.tsx` and `checkout.tsx` have no loading gate today; out of scope unless
the builder finds one.

### Vendor — `app/(vendor-tabs)/`

| Screen | Gate | Replace with |
|---|---|---|
| `dashboard.tsx` | 286 (stats), 339 (pending orders) | `DashboardStatsSkeleton` for the 4 stat cards; vendor order cards for the pending list. Header, welcome and quick actions stay. |
| `orders.tsx` | 297, currently text-only "Loading orders..." | stack of vendor order cards. Header, search, filter pills and sort panel stay. |
| `menu.tsx` | 640 (full screen) | grouped sections: category heading + product rows. Also see the defect below. |
| `profile.tsx` | 145/149 | avatar + name + contact + store sub-row + 12 menu rows + footer. |

### Vendor sub-screens — `app/vendor/`

| Screen | Gate | Replace with |
|---|---|---|
| `vendors.tsx` | 127/138 | vendor card stack. Header, search, category chips and sort row stay. |
| `vendor-categories.tsx` | 79/90 | category tile grid. |
| `[id].tsx` | 353/366; reviews 650/652 | detail hero + info blocks + product rows + review cards. |
| `store-info.tsx` | 236/240 | image tile strip + form field stack. Sticky action bar stays. |
| `operating-hours.tsx` | 165/168 | 7 stacked day cards. Sticky save bar stays. |
| `product-detail/[id].tsx` | 228/232 | image strip + form field stack + variants section. |
| `promotions.tsx` | 578/581 (page), 682/684 (deals list) | stat cards row + deal cards. Warning banner and "New Deal" stay. |

### Detail and single-entity screens

| Screen | Gate | Replace with |
|---|---|---|
| `product/[id].tsx` | 257/261 (page), 693/694 (reviews) | detail hero + price block + review cards. Sticky bottom bar stays. |
| `order/[id].tsx` | 166 (page) | customer card, delivery card, order item rows, summary rows, status timeline. |
| `order-tracking/[id].tsx` | 262/266 | status card + timeline + store card with item rows. Has RefreshControl — keep it. |
| `user/[id].tsx` | 55/61 | cover + avatar + info cards + sticky CTA. |
| `notification/[id].tsx` | 187/191 | header + icon/title/body block + action button. |
| `chat/index.tsx` | 27/31 | conversation rows. |
| `chat/[orderId].tsx` | 288/291 | message bubbles + input bar. |
| `notifications.tsx` | 158/160 | filter pill row + notification rows. Header stays. |
| `profile/favorites.tsx` | 351/353 | segmented tabs + media list rows for both tabs. |
| `profile/devices.tsx` | 154/158 | device rows. Has RefreshControl — keep it. |
| `profile/notifications.tsx` | 152/156 | 3 grouped sections of setting rows. |
| `profile/addresses.tsx` | 214, currently text-only | address card rows. |
| `analytics/earnings.tsx` | 164/166 | tab body: earnings breakdown cards, or chart block for sales/products/performance. Header and period tabs stay. |
| `components/support/SupportTicketsList.tsx` | 70 | ticket rows. |
| `components/support/SupportTicketChat.tsx` | 104 | message bubbles + input bar. |

### Explicitly kept as spinners

All 10 `RefreshControl` sites and all ~25 mutation `isPending` button states,
including the shared `components/Common/ActionButton.tsx` `loading` prop used by
every auth screen, feedback, and checkout.

## Defects to fix along the way

- `(vendor-tabs)/menu.tsx:888` wires the products query `isLoading` directly to
  `RefreshControl`. While products load on first mount, users see the "No
  Products Found" empty state instead of any loading indication. Must render the
  skeleton instead.
- `(tabs)/profile.tsx:15` imports `ActivityIndicator` without rendering it.
- `app/auth/role-selection.tsx:148` contains dead code: `{false ? <ActivityIndicator /> : ...}`.
- `components/Cart/CartLoadingState.tsx` renders a real header then a spinner;
  it is the main target for a real skeleton.

## Verification

- `npx tsc --noEmit` — output must not grow beyond the 82-line baseline.
- `npm run lint` — no new warnings in touched files.
- `git diff --stat package.json package-lock.json` — must be empty; zero new
  dependencies was a hard constraint, not a preference.
- Manual device pass on at least Home, Explore, Orders (student), Cart, vendor
  Dashboard and one detail screen, in **both** light and dark mode.
- Confirm shimmer stops when content loads, and that no skeleton appears on a
  pull-to-refresh.

## Left to the builder

- Exact shimmer timing, highlight width, and loop interval.
- Exact composition and item counts per screen (the tables above state intent,
  not pixel counts).
- Whether shapes live in one file per component or are grouped.
- Handling of `docs/PERFORMANCE_OPTIMIZATIONS.md` — correct it or delete the
  stale section.
- Decision on whether `app/help.tsx`, `about.tsx`, `feedback.tsx` and
  `order-confirmation.tsx` need anything (no loading gates were found there).
