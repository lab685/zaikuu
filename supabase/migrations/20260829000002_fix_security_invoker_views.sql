-- ============================================================================
-- fix_security_invoker_views
--
-- Fix Security Definer view warnings from Supabase linter.
-- These views were created without explicit SECURITY INVOKER clause.
-- Adding it explicitly ensures they run with the querying user's permissions
-- rather than the view owner's permissions.
-- ============================================================================

-- Fix cart_items_detailed view
do $$
begin
  -- Drop and recreate with SECURITY INVOKER
  drop view if exists "public"."cart_items_detailed";
  execute '
  create view "public"."cart_items_detailed"
  with (security_invoker = on)
  as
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
  ';
  raise notice 'Recreated cart_items_detailed with SECURITY INVOKER';
end $$;

-- Fix cart_summary view
do $$
begin
  drop view if exists "public"."cart_summary";
  execute '
  create view "public"."cart_summary"
  with (security_invoker = on)
  as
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
  ';
  raise notice 'Recreated cart_summary with SECURITY INVOKER';
end $$;

-- Fix user_active_devices view
do $$
begin
  drop view if exists "public"."user_active_devices";
  execute '
  create view "public"."user_active_devices"
  with (security_invoker = on)
  as
  SELECT user_id,
      count(*) AS total_devices,
      count(*) FILTER (WHERE (is_active = true)) AS active_devices,
      count(*) FILTER (WHERE (is_app_in_foreground = true)) AS foreground_devices,
      max(last_active_at) AS last_device_activity
     FROM public.push_notification_tokens
   GROUP BY user_id;
  ';
  raise notice 'Recreated user_active_devices with SECURITY INVOKER';
end $$;