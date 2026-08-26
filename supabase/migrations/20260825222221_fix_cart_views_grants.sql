-- ============================================================================
-- fix_cart_views_grants
-- The original schema dump never captured the SELECT grants on the cart
-- views (prod's grants predate migration history), so a fresh local rebuild
-- produced views that anon/authenticated could not read:
--   "permission denied for view cart_items_detailed"
--
-- Restore read access to match prod, plus full service_role access.
-- Safe to run on prod: idempotent re-grant of privileges that already exist.
-- ============================================================================

grant select on "public"."cart_items_detailed" to "anon", "authenticated";
grant select on "public"."cart_summary" to "anon", "authenticated";

grant all on "public"."cart_items_detailed" to "service_role";
grant all on "public"."cart_summary" to "service_role";
