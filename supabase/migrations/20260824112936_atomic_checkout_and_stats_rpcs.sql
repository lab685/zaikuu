-- ==================================================================
-- ATOMIC CHECKOUT + VENDOR STATS RPCs
--
-- 1. create_order_atomic          - single-transaction order creation:
--                                   server-side price computation (never
--                                   trusts client totals), order + items +
--                                   status history inserted atomically.
-- 2. convert_cart_to_order_atomic - validates cart, creates order + items
--                                   and marks the cart converted in ONE
--                                   transaction (previously 4+ round trips,
--                                   orphaned orders possible on mid-failure).
-- 3. get_vendor_dashboard_stats   - one indexed scan per period replaces
--                                   three full client-side aggregations.
--                                   Also fixes a latent bug: order_status is
--                                   an integer column but JS compared it to
--                                   strings, so pending/revenue stats were
--                                   always 0/empty.
--
-- Order status codes: 0=initiated 1=confirmed 2=preparing
--                     3=out_for_delivery 4=delivered 5=cancelled 6=rejected
-- ==================================================================

-- ------------------------------------------------------------------
-- 1. Atomic direct-order creation
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_buyer_id uuid,
  p_store_id uuid,
  p_delivery_address_id uuid,
  p_custom_instructions text,
  p_items jsonb -- [{"product_id": "...", "quantity": n}, ...]
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seller_id uuid;
  v_item jsonb;
  v_product record;
  v_subtotal numeric(10, 2) := 0;
  v_delivery_fee numeric(10, 2) := 20; -- matches previous client logic
  v_tax numeric(10, 2);
  v_total numeric(10, 2);
  v_order_id uuid;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array'
     OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  SELECT user_id INTO v_seller_id
  FROM stores
  WHERE id = p_store_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Store not found';
  END IF;

  -- Lock product rows and compute all prices server-side
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    IF COALESCE((v_item->>'quantity')::int, 0) <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for product %', v_item->>'product_id';
    END IF;

    SELECT price, discounted_price, is_available, is_active
    INTO v_product
    FROM products
    WHERE id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found', v_item->>'product_id';
    END IF;

    IF NOT v_product.is_active OR NOT v_product.is_available THEN
      RAISE EXCEPTION 'Product % is not available', v_item->>'product_id';
    END IF;

    v_subtotal := v_subtotal
      + COALESCE(v_product.discounted_price, v_product.price)
        * (v_item->>'quantity')::int;
  END LOOP;

  v_tax := v_subtotal * 0.05;
  v_total := v_subtotal + v_delivery_fee + v_tax;

  INSERT INTO orders (
    buyer_id, seller_id, store_id, delivery_address_id,
    subtotal, delivery_fee, tax_amount, total_amount,
    custom_instructions, order_status
  ) VALUES (
    p_buyer_id, v_seller_id, p_store_id, p_delivery_address_id,
    v_subtotal, v_delivery_fee, v_tax, v_total,
    p_custom_instructions, 0
  ) RETURNING id INTO v_order_id;

  INSERT INTO order_items (order_id, product_id, quantity, unit_price)
  SELECT
    v_order_id,
    (v->>'product_id')::uuid,
    (v->>'quantity')::int,
    COALESCE(pr.discounted_price, pr.price)
  FROM jsonb_array_elements(p_items) AS v
  JOIN products pr ON pr.id = (v->>'product_id')::uuid;

  INSERT INTO order_status_history (order_id, status, notes)
  VALUES (v_order_id, 0, 'Order placed successfully');

  RETURN (SELECT row_to_json(o) FROM (SELECT * FROM orders WHERE id = v_order_id) o);
END;
$$;

-- ------------------------------------------------------------------
-- 2. Atomic cart -> order conversion
-- ------------------------------------------------------------------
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

  INSERT INTO order_items (order_id, product_id, quantity, unit_price)
  SELECT
    v_order_id,
    ci.product_id,
    ci.quantity,
    COALESCE(ci.discounted_price, ci.unit_price)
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

-- ------------------------------------------------------------------
-- 3. Vendor dashboard stats for one period (helper)
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.vendor_order_period_stats(
  p_seller_id uuid,
  p_since timestamptz
)
RETURNS json
LANGUAGE sql
STABLE
SET search_path = public
AS $$
SELECT json_build_object(
  'total_orders', count(*),
  'pending_orders', count(*) FILTER (WHERE order_status IN (0, 1, 2, 3)),
  'completed_orders', count(*) FILTER (WHERE order_status = 4),
  'cancelled_orders', count(*) FILTER (WHERE order_status IN (5, 6)),
  'total_revenue', COALESCE(
    sum(total_amount) FILTER (WHERE order_status = 4), 0),
  'average_order_value', COALESCE(
    sum(total_amount) FILTER (WHERE order_status = 4)
      / NULLIF(count(*) FILTER (WHERE order_status = 4), 0),
    0)
)
FROM orders
WHERE seller_id = p_seller_id
  AND created_at >= p_since;
$$;

-- ------------------------------------------------------------------
-- 3b. Vendor dashboard stats bundle (today / week / month)
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_vendor_dashboard_stats(p_seller_id uuid)
RETURNS json
LANGUAGE sql
STABLE
SET search_path = public
AS $$
SELECT json_build_object(
  'today', public.vendor_order_period_stats(
    p_seller_id, date_trunc('day', now() AT TIME ZONE 'utc')),
  'week', public.vendor_order_period_stats(
    p_seller_id, (now() AT TIME ZONE 'utc') - interval '7 days'),
  'month', public.vendor_order_period_stats(
    p_seller_id, (now() AT TIME ZONE 'utc') - interval '30 days')
);
$$;

-- ------------------------------------------------------------------
-- Lock down EXECUTE on the SECURITY DEFINER functions
-- ------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.create_order_atomic(uuid, uuid, uuid, text, jsonb)
  FROM anon, public;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(uuid, uuid, uuid, text, jsonb)
  TO authenticated;

REVOKE EXECUTE ON FUNCTION public.convert_cart_to_order_atomic(uuid, uuid, text)
  FROM anon, public;
GRANT EXECUTE ON FUNCTION public.convert_cart_to_order_atomic(uuid, uuid, text)
  TO authenticated;
