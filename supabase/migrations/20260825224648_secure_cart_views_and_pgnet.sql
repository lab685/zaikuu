-- ============================================================================
-- secure_cart_views_and_pgnet
--
-- 1. SECURITY FIX: cart_items_detailed / cart_summary were plain views owned
--    by postgres (security definer by default) - querying them bypassed RLS
--    on the underlying tables. Recreate them with security_invoker = true so
--    the querying user's own permissions + RLS apply.
--    Underlying-table RLS already covers access:
--      cart_items / cart_baskets -> owner or store owner
--      products / stores         -> public read (active only)
--      delivery_addresses        -> owner only
--
-- 2. Enable pg_net locally: prod has it, but a fresh local database does not.
--    The "send push notifications" webhook trigger on notifications calls
--    supabase_functions.http_request, which needs the net schema - without
--    pg_net, placing an order fails with 3F000 "schema net does not exist".
--    Idempotent on prod (extension already installed).
-- ============================================================================

drop view if exists "public"."cart_items_detailed";
drop view if exists "public"."cart_summary";

create view "public"."cart_items_detailed" with (security_invoker = true) as
SELECT ci.id,
    ci.cart_id,
    ci.product_id,
    p.name AS product_name,
    p.product_images[1] AS product_image,
    p.category AS product_category,
    ci.quantity,
    ci.unit_price,
    ci.discounted_price,
    ci.item_total,
    ci.special_instructions,
    ci.added_at,
    ci.updated_at,
    p.is_available,
    p.is_active
   FROM (public.cart_items ci
     JOIN public.products p ON ((ci.product_id = p.id)));

create view "public"."cart_summary" with (security_invoker = true) as
SELECT cb.id,
    cb.user_id,
    cb.store_id,
    s.name AS store_name,
    s.store_images[1] AS store_image,
    cb.status,
    cb.subtotal,
    cb.delivery_fee,
    cb.tax_amount,
    cb.total_amount,
    cb.delivery_address_id,
    da.address_name AS delivery_address_name,
    da.full_address AS delivery_address,
    count(ci.id) AS items_count,
    cb.expires_at,
    cb.last_activity_at,
    cb.created_at
   FROM (((public.cart_baskets cb
     JOIN public.stores s ON ((cb.store_id = s.id)))
     LEFT JOIN public.delivery_addresses da ON ((cb.delivery_address_id = da.id)))
     LEFT JOIN public.cart_items ci ON ((cb.id = ci.cart_id)))
  GROUP BY cb.id, s.name, s.store_images, da.address_name, da.full_address;

-- Drop/recreate resets ACLs, so restore grants (matches previous migration)
grant select on "public"."cart_items_detailed" to "anon", "authenticated";
grant select on "public"."cart_summary" to "anon", "authenticated";
grant all on "public"."cart_items_detailed" to "service_role";
grant all on "public"."cart_summary" to "service_role";

-- pg_net is non-relocatable and creates/owns the "net" schema itself
create extension if not exists pg_net;
