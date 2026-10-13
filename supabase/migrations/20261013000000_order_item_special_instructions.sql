-- ==================================================================
-- ORDER ITEM SPECIAL INSTRUCTIONS / CUSTOMIZATIONS
--
-- Students pick per-product customizations on the product detail page;
-- they are stored as cart_items.special_instructions, but the
-- cart -> order conversion silently dropped them: order_items had no
-- column for them and convert_cart_to_order_atomic only copied
-- product_id / quantity / price. Vendors therefore never saw which
-- options the student chose.
--
-- 1. Add order_items.special_instructions (nullable, additive - existing
--    rows keep NULL, no data touched).
-- 2. Recreate convert_cart_to_order_atomic to copy
--    ci.special_instructions into the new order_items rows.
--
-- create_order_atomic is intentionally unchanged: its jsonb item shape
-- has no instructions field and no live flow calls it with customizations.
-- ==================================================================

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS special_instructions text;

CREATE OR REPLACE FUNCTION public.convert_cart_to_order_atomic(
  p_cart_id uuid,
  p_delivery_address_id uuid DEFAULT NULL,
  p_custom_instructions text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cart cart_baskets%ROWTYPE;
  v_store record;
  v_unavailable int;
  v_order_id uuid;
  v_total numeric(10, 2);
BEGIN
  SELECT * INTO v_cart
  FROM cart_baskets
  WHERE id = p_cart_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Cart not found';
  END IF;

  IF v_cart.status <> 0 THEN -- 0 = active
    RAISE EXCEPTION 'Cart is no longer active';
  END IF;

  SELECT user_id, is_active INTO v_store
  FROM stores
  WHERE id = v_cart.store_id;

  IF NOT FOUND OR NOT v_store.is_active THEN
    RAISE EXCEPTION 'Store is closed or unavailable';
  END IF;

  SELECT count(*) INTO v_unavailable
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  WHERE ci.cart_id = p_cart_id
    AND (NOT p.is_available OR NOT p.is_active);

  IF v_unavailable > 0 THEN
    RAISE EXCEPTION 'Cart contains % unavailable item(s)', v_unavailable;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM cart_items WHERE cart_id = p_cart_id) THEN
    RAISE EXCEPTION 'Cannot place an order with an empty cart';
  END IF;

  -- Reuse the trigger-maintained totals so the order always matches
  -- what the customer saw in their cart
  v_total := v_cart.total_amount;

  INSERT INTO orders (
    buyer_id, seller_id, store_id, delivery_address_id,
    subtotal, delivery_fee, tax_amount, total_amount,
    custom_instructions, order_status
  ) VALUES (
    v_cart.user_id,
    v_store.user_id,
    v_cart.store_id,
    COALESCE(p_delivery_address_id, v_cart.delivery_address_id),
    v_cart.subtotal,
    v_cart.delivery_fee,
    v_cart.tax_amount,
    v_total,
    COALESCE(p_custom_instructions, v_cart.custom_instructions),
    0
  ) RETURNING id INTO v_order_id;

  INSERT INTO order_items (
    order_id, product_id, quantity, unit_price, special_instructions
  )
  SELECT
    v_order_id,
    ci.product_id,
    ci.quantity,
    COALESCE(ci.discounted_price, ci.unit_price),
    ci.special_instructions
  FROM cart_items ci
  WHERE ci.cart_id = p_cart_id;

  UPDATE cart_baskets SET status = 2 WHERE id = p_cart_id; -- converted

  RETURN json_build_object(
    'order_id', v_order_id,
    'total_amount', v_total,
    'estimated_delivery_time', NULL::text
  );
END;
$$;

-- Grants persist across CREATE OR REPLACE, kept here for clarity
-- (mirrors 20260824112936_atomic_checkout_and_stats_rpcs.sql)
REVOKE EXECUTE ON FUNCTION public.convert_cart_to_order_atomic(uuid, uuid, text)
  FROM anon, public;
GRANT EXECUTE ON FUNCTION public.convert_cart_to_order_atomic(uuid, uuid, text)
  TO authenticated;
