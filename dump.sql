Initialising login role...
Dumping schemas from remote database...



SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE OR REPLACE FUNCTION "public"."cleanup_expired_carts"() RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    -- Mark expired active carts as expired
    UPDATE cart_baskets 
    SET status = 3 -- expired
    WHERE status = 0 -- active
    AND expires_at < NOW();
    
    -- Delete very old expired/abandoned carts (older than 30 days)
    DELETE FROM cart_baskets 
    WHERE status IN (1, 3) -- abandoned, expired
    AND updated_at < NOW() - INTERVAL '30 days';
END;
$$;


ALTER FUNCTION "public"."cleanup_expired_carts"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cleanup_old_push_tokens"() RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    -- Deactivate tokens that haven't been active in 90 days
    UPDATE push_notification_tokens
    SET is_active = false
    WHERE is_active = true
    AND last_active_at < NOW() - INTERVAL '90 days';
END;
$$;


ALTER FUNCTION "public"."cleanup_old_push_tokens"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    deleted_count integer;
BEGIN
    -- Delete test notifications
    DELETE FROM public.notifications 
    WHERE user_id = test_user_id 
    AND title = 'Realtime Test'
    AND (data->>'test')::boolean = true;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$;


ALTER FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") IS 'Cleanup function to remove test notifications';



CREATE OR REPLACE FUNCTION "public"."convert_cart_to_order_atomic"("p_cart_id" "uuid", "p_delivery_address_id" "uuid" DEFAULT NULL::"uuid", "p_custom_instructions" "text" DEFAULT NULL::"text") RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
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


ALTER FUNCTION "public"."convert_cart_to_order_atomic"("p_cart_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."create_order_atomic"("p_buyer_id" "uuid", "p_store_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text", "p_items" "jsonb") RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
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


ALTER FUNCTION "public"."create_order_atomic"("p_buyer_id" "uuid", "p_store_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text", "p_items" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_vendor_dashboard_stats"("p_seller_id" "uuid") RETURNS json
    LANGUAGE "sql" STABLE
    SET "search_path" TO 'public'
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


ALTER FUNCTION "public"."get_vendor_dashboard_stats"("p_seller_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$BEGIN
  INSERT INTO public.users (id, user_id, email, user_type)
  VALUES (NEW.id, NEW.id, NEW.email, 0);
  -- ON CONFLICT (id) DO NOTHING;


  RETURN NEW;
EXCEPTION
  WHEN others THEN
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."merge_user_carts"("p_user_id" "uuid", "p_store_id" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    primary_cart_id UUID;
    secondary_cart_id UUID;
    item_record RECORD;
BEGIN
    -- Find the most recent active cart for this user and store
    SELECT id INTO primary_cart_id
    FROM cart_baskets
    WHERE user_id = p_user_id 
    AND store_id = p_store_id 
    AND status = 0 -- active
    ORDER BY last_activity_at DESC
    LIMIT 1;
    
    -- If no active cart exists, create one
    IF primary_cart_id IS NULL THEN
        INSERT INTO cart_baskets (user_id, store_id, status)
        VALUES (p_user_id, p_store_id, 0) -- active
        RETURNING id INTO primary_cart_id;
    END IF;
    
    -- Move items from other active carts to the primary cart
    FOR secondary_cart_id IN 
        SELECT id FROM cart_baskets
        WHERE user_id = p_user_id 
        AND store_id = p_store_id 
        AND status = 0 -- active
        AND id != primary_cart_id
    LOOP
        -- Move items, handling duplicates by updating quantities
        FOR item_record IN 
            SELECT product_id, quantity, unit_price, discounted_price, special_instructions
            FROM cart_items 
            WHERE cart_id = secondary_cart_id
        LOOP
            INSERT INTO cart_items (cart_id, product_id, quantity, unit_price, discounted_price, special_instructions)
            VALUES (primary_cart_id, item_record.product_id, item_record.quantity, item_record.unit_price, item_record.discounted_price, item_record.special_instructions)
            ON CONFLICT (cart_id, product_id) 
            DO UPDATE SET 
                quantity = cart_items.quantity + EXCLUDED.quantity,
                unit_price = EXCLUDED.unit_price, -- Use latest price
                discounted_price = EXCLUDED.discounted_price,
                special_instructions = COALESCE(EXCLUDED.special_instructions, cart_items.special_instructions),
                updated_at = NOW();
        END LOOP;
        
        -- Mark the secondary cart as abandoned
        UPDATE cart_baskets SET status = 1 WHERE id = secondary_cart_id; -- abandoned
    END LOOP;
    
    RETURN primary_cart_id;
END;
$$;


ALTER FUNCTION "public"."merge_user_carts"("p_user_id" "uuid", "p_store_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."orders_notifications_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  pref_exists boolean;
  seller_allows boolean := true;
  buyer_allows boolean := true;
BEGIN
  -- On INSERT: notify the seller about new order if they allow new_orders
  IF TG_OP = 'INSERT' THEN
    IF NEW.seller_id IS NOT NULL THEN
      -- Check seller preferences: default to true if no row exists
      SELECT true INTO seller_allows
      FROM public.notification_preferences p
      WHERE p.user_id = NEW.seller_id
      AND coalesce(p.new_orders, true) = true
      LIMIT 1;

      IF seller_allows IS NULL THEN
        -- No pref row found, default allow
        seller_allows := true;
      END IF;

      IF seller_allows THEN
        INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
        VALUES (
          NEW.seller_id,
          1, -- 1 = New Order
          'New order received',
          'You have a new order: ' || NEW.id::text,
          jsonb_build_object('order_id', NEW.id, 'kind', 'new_order'),
          now()
        );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  -- On UPDATE: notify buyer if order_status changed and buyer allows order_updates
  IF TG_OP = 'UPDATE' THEN
    IF (OLD.order_status IS DISTINCT FROM NEW.order_status) THEN
      IF NEW.buyer_id IS NOT NULL THEN
        -- Check buyer preferences: default to true if no row exists
        SELECT true INTO buyer_allows
        FROM public.notification_preferences p
        WHERE p.user_id = NEW.buyer_id
        AND coalesce(p.order_updates, true) = true
        LIMIT 1;

        IF buyer_allows IS NULL THEN
          buyer_allows := true;
        END IF;

        IF buyer_allows THEN
          INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
          VALUES (
            NEW.buyer_id,
            2, -- 2 = Order Status Update
            'Order status updated',
            'Your order ' || NEW.id::text || ' status changed.',
            jsonb_build_object(
              'order_id', NEW.id,
              'old_status', OLD.order_status,
              'new_status', NEW.order_status,
              'kind', 'status_update'
            ),
            now()
          );
        END IF;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."orders_notifications_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."refresh_all_product_ratings"() RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    AS $$
  update products p set
    average_rating = coalesce((
      select round(avg(rating::decimal) / 2, 2)
      from reviews r
      where r.product_id = p.id and r.is_active = true
    ), 0),
    total_reviews = (
      select count(*)
      from reviews r
      where r.product_id = p.id and r.is_active = true
    );
$$;


ALTER FUNCTION "public"."refresh_all_product_ratings"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."sync_profiles_from_users"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  if (TG_OP = 'INSERT') then
    insert into public.profiles (id, user_id, email, user_type, status, first_name, last_name, phone_no, profile_image, is_email_verified, is_active, vendor_business_name, vendor_license_number, last_login_at, created_at, updated_at)
    values (NEW.id, NEW.user_id, NEW.email, NEW.user_type, NEW.status, NEW.first_name, NEW.last_name, NEW.phone_no, NEW.profile_image, NEW.is_email_verified, NEW.is_active, NEW.vendor_business_name, NEW.vendor_license_number, NEW.last_login_at, NEW.created_at, NEW.updated_at)
    on conflict (id) do update set
      user_id = EXCLUDED.user_id,
      email = EXCLUDED.email,
      user_type = EXCLUDED.user_type,
      status = EXCLUDED.status,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      phone_no = EXCLUDED.phone_no,
      profile_image = EXCLUDED.profile_image,
      is_email_verified = EXCLUDED.is_email_verified,
      is_active = EXCLUDED.is_active,
      vendor_business_name = EXCLUDED.vendor_business_name,
      vendor_license_number = EXCLUDED.vendor_license_number,
      last_login_at = EXCLUDED.last_login_at,
      updated_at = EXCLUDED.updated_at;
    return NEW;
  elsif (TG_OP = 'UPDATE') then
    update public.profiles set
      user_id = NEW.user_id,
      email = NEW.email,
      user_type = NEW.user_type,
      status = NEW.status,
      first_name = NEW.first_name,
      last_name = NEW.last_name,
      phone_no = NEW.phone_no,
      profile_image = NEW.profile_image,
      is_email_verified = NEW.is_email_verified,
      is_active = NEW.is_active,
      vendor_business_name = NEW.vendor_business_name,
      vendor_license_number = NEW.vendor_license_number,
      last_login_at = NEW.last_login_at,
      updated_at = NEW.updated_at
    where id = NEW.id;
    return NEW;
  elsif (TG_OP = 'DELETE') then
    delete from public.profiles where id = OLD.id;
    return OLD;
  end if;
end;
$$;


ALTER FUNCTION "public"."sync_profiles_from_users"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    notification_id uuid;
BEGIN
    -- Insert a test notification
    INSERT INTO public.notifications (user_id, type, title, body, data, status)
    VALUES (
        test_user_id,
        6, -- system_announcement
        'Realtime Test',
        'This is a test notification to verify realtime functionality',
        '{"test": true, "timestamp": "' || now()::text || '"}'::jsonb,
        0 -- unread
    )
    RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$;


ALTER FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") IS 'Test function to create a realtime notification for debugging';



CREATE OR REPLACE FUNCTION "public"."update_cart_totals"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    cart_subtotal DECIMAL(10, 2);
    cart_delivery_fee DECIMAL(10, 2) := 0; 
    cart_tax_rate DECIMAL(5, 4) := 0.05; 
    cart_tax_amount DECIMAL(10, 2);
    cart_total DECIMAL(10, 2);
    target_cart_id UUID;
BEGIN
    -- Determine which cart to update
    IF TG_OP = 'DELETE' THEN
        target_cart_id := OLD.cart_id;
    ELSE
        target_cart_id := NEW.cart_id;
    END IF;
    
    -- Calculate subtotal from all cart items
    SELECT COALESCE(SUM(item_total), 0) INTO cart_subtotal
    FROM cart_items 
    WHERE cart_id = target_cart_id;
    
    -- Calculate delivery fee based on store policy (simplified logic)
    SELECT CASE 
        WHEN cart_subtotal >= 500 THEN 0  -- Free delivery over Γé╣500
        ELSE 50  -- Γé╣50 delivery fee
    END INTO cart_delivery_fee;
    
    -- Calculate tax
    cart_tax_amount := cart_subtotal * cart_tax_rate;
    cart_total := cart_subtotal + cart_delivery_fee + cart_tax_amount;
    
    -- Update the cart totals and last activity
    UPDATE cart_baskets SET
        subtotal = cart_subtotal,
        delivery_fee = cart_delivery_fee,
        tax_amount = cart_tax_amount,
        total_amount = cart_total,
        last_activity_at = NOW()
    WHERE id = target_cart_id;
    
    RETURN COALESCE(NEW, OLD);
END;
$$;


ALTER FUNCTION "public"."update_cart_totals"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_product_rating"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
declare
  affected_product_ids uuid[];
begin
  -- A review can move between products on UPDATE, so refresh both sides
  if TG_OP = 'INSERT' then
    affected_product_ids := array[new.product_id];
  elsif TG_OP = 'DELETE' then
    affected_product_ids := array[old.product_id];
  elsif old.product_id = new.product_id then
    affected_product_ids := array[new.product_id];
  else
    affected_product_ids := array_remove(array[old.product_id, new.product_id], null);
  end if;

  if array_length(affected_product_ids, 1) is null then
    return coalesce(new, old);
  end if;

  update products p set
    average_rating = coalesce((
      select round(avg(rating::decimal) / 2, 2)
      from reviews r
      where r.product_id = p.id and r.is_active = true
    ), 0),
    total_reviews = (
      select count(*)
      from reviews r
      where r.product_id = p.id and r.is_active = true
    )
  where p.id = any(affected_product_ids);

  return coalesce(new, old);
end;
$$;


ALTER FUNCTION "public"."update_product_rating"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_push_token_timestamps"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  NEW.last_active_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_push_token_timestamps"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_push_token_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_push_token_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_store_rating"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    seller_user_id uuid := COALESCE(NEW.seller_id, OLD.seller_id);
BEGIN
    IF seller_user_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;

    UPDATE stores SET
        average_rating = (
            SELECT (AVG(rating::DECIMAL) / 2)::DECIMAL(3,2) FROM reviews  -- Convert 0-10 to 0-5 scale
            WHERE seller_id = seller_user_id AND is_active = true
        ),
        total_reviews = (
            SELECT COUNT(*) FROM reviews 
            WHERE seller_id = seller_user_id AND is_active = true
        )
    WHERE user_id = seller_user_id;
    
    RETURN COALESCE(NEW, OLD);
END;
$$;


ALTER FUNCTION "public"."update_store_rating"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."vendor_order_period_stats"("p_seller_id" "uuid", "p_since" timestamp with time zone) RETURNS json
    LANGUAGE "sql" STABLE
    SET "search_path" TO 'public'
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


ALTER FUNCTION "public"."vendor_order_period_stats"("p_seller_id" "uuid", "p_since" timestamp with time zone) OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."admin_support_tickets" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "subject" "text" NOT NULL,
    "description" "text",
    "status" integer DEFAULT 0,
    "priority" integer DEFAULT 1,
    "category" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."admin_support_tickets" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cart_baskets" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "store_id" "uuid",
    "status" integer DEFAULT 0,
    "subtotal" numeric(10,2) DEFAULT 0,
    "delivery_fee" numeric(10,2) DEFAULT 0,
    "tax_amount" numeric(10,2) DEFAULT 0,
    "total_amount" numeric(10,2) DEFAULT 0,
    "delivery_address_id" "uuid",
    "custom_instructions" "text",
    "expires_at" timestamp with time zone DEFAULT ("now"() + '7 days'::interval),
    "last_activity_at" timestamp with time zone DEFAULT "now"(),
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_amounts" CHECK ((("subtotal" >= (0)::numeric) AND ("delivery_fee" >= (0)::numeric) AND ("tax_amount" >= (0)::numeric) AND ("total_amount" >= (0)::numeric))),
    CONSTRAINT "valid_cart_status" CHECK ((("status" >= 0) AND ("status" <= 3))),
    CONSTRAINT "valid_expiry" CHECK (("expires_at" > "created_at"))
);


ALTER TABLE "public"."cart_baskets" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cart_items" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "cart_id" "uuid",
    "product_id" "uuid",
    "quantity" integer NOT NULL,
    "unit_price" numeric(10,2) NOT NULL,
    "discounted_price" numeric(10,2),
    "item_total" numeric(10,2) GENERATED ALWAYS AS ((("quantity")::numeric * COALESCE("discounted_price", "unit_price"))) STORED,
    "special_instructions" "text",
    "added_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_discounted_price" CHECK ((("discounted_price" IS NULL) OR ("discounted_price" > (0)::numeric))),
    CONSTRAINT "valid_quantity" CHECK (("quantity" > 0)),
    CONSTRAINT "valid_unit_price" CHECK (("unit_price" > (0)::numeric))
);


ALTER TABLE "public"."cart_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "store_id" "uuid",
    "name" "text" NOT NULL,
    "description" "text",
    "category" integer,
    "product_images" "text"[] DEFAULT ARRAY[]::"text"[],
    "price" numeric(10,2) NOT NULL,
    "discount_percentage" numeric(5,2) DEFAULT 0,
    "discounted_price" numeric(10,2) GENERATED ALWAYS AS (("price" * ((1)::numeric - ("discount_percentage" / (100)::numeric)))) STORED,
    "trending_score" integer DEFAULT 0,
    "is_promoted" boolean DEFAULT false,
    "is_available" boolean DEFAULT true,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "average_rating" numeric(3,2) DEFAULT 0.0,
    "total_reviews" integer DEFAULT 0,
    CONSTRAINT "valid_discount" CHECK ((("discount_percentage" >= (0)::numeric) AND ("discount_percentage" <= (100)::numeric))),
    CONSTRAINT "valid_price" CHECK (("price" > (0)::numeric)),
    CONSTRAINT "valid_product_rating" CHECK ((("average_rating" >= (0)::numeric) AND ("average_rating" <= (5)::numeric)))
);


ALTER TABLE "public"."products" OWNER TO "postgres";


COMMENT ON COLUMN "public"."products"."is_active" IS 'Is_active = False meaning the product is deleted';



CREATE OR REPLACE VIEW "public"."cart_items_detailed" WITH ("security_invoker"='on') AS
 SELECT "ci"."id",
    "ci"."cart_id",
    "ci"."product_id",
    "p"."name" AS "product_name",
    "p"."product_images"[1] AS "product_image",
    "p"."category" AS "product_category",
    "ci"."quantity",
    "ci"."unit_price",
    "ci"."discounted_price",
    "ci"."item_total",
    "ci"."special_instructions",
    "ci"."added_at",
    "ci"."updated_at",
    "p"."is_available",
    "p"."is_active"
   FROM ("public"."cart_items" "ci"
     JOIN "public"."products" "p" ON (("ci"."product_id" = "p"."id")));


ALTER VIEW "public"."cart_items_detailed" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."cart_summary" AS
SELECT
    NULL::"uuid" AS "id",
    NULL::"uuid" AS "user_id",
    NULL::"uuid" AS "store_id",
    NULL::"text" AS "store_name",
    NULL::"text" AS "store_image",
    NULL::integer AS "status",
    NULL::numeric(10,2) AS "subtotal",
    NULL::numeric(10,2) AS "delivery_fee",
    NULL::numeric(10,2) AS "tax_amount",
    NULL::numeric(10,2) AS "total_amount",
    NULL::"uuid" AS "delivery_address_id",
    NULL::"text" AS "delivery_address_name",
    NULL::"text" AS "delivery_address",
    NULL::bigint AS "items_count",
    NULL::timestamp with time zone AS "expires_at",
    NULL::timestamp with time zone AS "last_activity_at",
    NULL::timestamp with time zone AS "created_at";


ALTER VIEW "public"."cart_summary" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chat_messages" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "room_id" "uuid",
    "sender_id" "uuid",
    "sender_type" integer NOT NULL,
    "message" "text" NOT NULL,
    "message_type" integer NOT NULL,
    "image_url" "text",
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."chat_messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chat_rooms" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "order_id" "uuid",
    "student_id" "uuid",
    "vendor_id" "uuid",
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."chat_rooms" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."delivery_addresses" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "address_name" "text" NOT NULL,
    "full_address" "text" NOT NULL,
    "latitude" numeric(10,8),
    "longitude" numeric(11,8),
    "is_default" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."delivery_addresses" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notification_preferences" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "push_notifications" boolean DEFAULT true,
    "email_notifications" boolean DEFAULT true,
    "order_updates" boolean DEFAULT true,
    "new_orders" boolean DEFAULT true,
    "chat_messages" boolean DEFAULT true,
    "system_announcements" boolean DEFAULT true,
    "store_updates" boolean DEFAULT true,
    "payment_updates" boolean DEFAULT true,
    "sound_enabled" boolean DEFAULT true,
    "vibration_enabled" boolean DEFAULT true,
    "quiet_hours_enabled" boolean DEFAULT false,
    "quiet_hours_start" time without time zone,
    "quiet_hours_end" time without time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."notification_preferences" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "type" integer NOT NULL,
    "title" "text" NOT NULL,
    "body" "text" NOT NULL,
    "data" "jsonb",
    "status" integer DEFAULT 0,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "image" "text"
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


COMMENT ON TABLE "public"."notifications" IS 'User notifications with realtime support. Ensure realtime is enabled in Supabase Dashboard.';



CREATE TABLE IF NOT EXISTS "public"."order_items" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "order_id" "uuid",
    "product_id" "uuid",
    "quantity" integer NOT NULL,
    "unit_price" numeric(10,2) NOT NULL,
    "item_total" numeric(10,2) GENERATED ALWAYS AS ((("quantity")::numeric * "unit_price")) STORED,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_quantity" CHECK (("quantity" > 0)),
    CONSTRAINT "valid_unit_price" CHECK (("unit_price" > (0)::numeric))
);


ALTER TABLE "public"."order_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_status_history" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "order_id" "uuid",
    "status" integer NOT NULL,
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."order_status_history" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."orders" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "buyer_id" "uuid",
    "seller_id" "uuid",
    "store_id" "uuid",
    "delivery_address_id" "uuid",
    "subtotal" numeric(10,2) NOT NULL,
    "delivery_fee" numeric(10,2) DEFAULT 0,
    "tax_amount" numeric(10,2) DEFAULT 0,
    "total_amount" numeric(10,2) NOT NULL,
    "custom_instructions" "text",
    "order_status" integer DEFAULT 0,
    "rejection_reason" "text",
    "estimated_delivery_time" timestamp with time zone,
    "actual_delivery_time" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_amounts" CHECK ((("subtotal" > (0)::numeric) AND ("delivery_fee" >= (0)::numeric) AND ("tax_amount" >= (0)::numeric) AND ("total_amount" > (0)::numeric)))
);


ALTER TABLE "public"."orders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "user_type" integer NOT NULL,
    "status" integer DEFAULT 0,
    "first_name" "text",
    "last_name" "text",
    "phone_no" "text",
    "profile_image" "text",
    "is_email_verified" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "vendor_business_name" "text",
    "vendor_license_number" "text",
    "last_login_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "profiles_id_user_id_match" CHECK (("id" = "user_id"))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


COMMENT ON TABLE "public"."profiles" IS 'Public data of users';



CREATE TABLE IF NOT EXISTS "public"."push_notification_tokens" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "token" "text" NOT NULL,
    "platform" "text" NOT NULL,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "is_app_in_foreground" boolean DEFAULT false,
    "device_name" "text",
    "device_model" "text",
    "device_os_version" "text",
    "device_brand" "text",
    "device_identifier" "text",
    "last_active_at" timestamp with time zone DEFAULT "now"(),
    "ip_address" "text",
    "location_city" "text",
    "location_country" "text"
);


ALTER TABLE "public"."push_notification_tokens" OWNER TO "postgres";


COMMENT ON TABLE "public"."push_notification_tokens" IS 'Stores push notification tokens for all user devices. One user can have multiple active tokens (multiple devices).';



COMMENT ON COLUMN "public"."push_notification_tokens"."is_app_in_foreground" IS 'Tracks whether the app is currently in foreground for this device. Used to prevent duplicate notifications.';



COMMENT ON COLUMN "public"."push_notification_tokens"."device_name" IS 'User-friendly device name (e.g., "iPhone 13 Pro", "Samsung Galaxy S21")';



COMMENT ON COLUMN "public"."push_notification_tokens"."device_identifier" IS 'Unique device identifier for tracking (not the push token)';



COMMENT ON COLUMN "public"."push_notification_tokens"."last_active_at" IS 'Last time this device was active (updated on app state changes)';



CREATE TABLE IF NOT EXISTS "public"."reviews" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "order_id" "uuid",
    "product_id" "uuid",
    "buyer_id" "uuid",
    "seller_id" "uuid",
    "rating" integer NOT NULL,
    "review_text" "text",
    "seller_response" "text",
    "helpful_votes" integer DEFAULT 0,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "store_id" "uuid",
    CONSTRAINT "review_target_type" CHECK (((("product_id" IS NOT NULL) AND ("store_id" IS NULL)) OR (("product_id" IS NULL) AND ("store_id" IS NOT NULL)))),
    CONSTRAINT "valid_helpful_votes" CHECK (("helpful_votes" >= 0)),
    CONSTRAINT "valid_rating" CHECK ((("rating" >= 0) AND ("rating" <= 10)))
);


ALTER TABLE "public"."reviews" OWNER TO "postgres";


COMMENT ON COLUMN "public"."reviews"."product_id" IS 'Reference to product being reviewed. Mutually exclusive with store_id - a review is either for a product or a store. Product reviews must be linked to an order.';



COMMENT ON COLUMN "public"."reviews"."store_id" IS 'Reference to store being reviewed. Mutually exclusive with product_id - a review is either for a product or a store.';



COMMENT ON CONSTRAINT "valid_rating" ON "public"."reviews" IS 'Rating must be between 0 and 10 (0-10 scale)';



CREATE TABLE IF NOT EXISTS "public"."special_deals" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "store_id" "uuid",
    "product_id" "uuid",
    "deal_title" "text" NOT NULL,
    "deal_description" "text",
    "original_price" numeric(10,2) NOT NULL,
    "special_price" numeric(10,2) NOT NULL,
    "discount_percentage" numeric(5,2) GENERATED ALWAYS AS (((("original_price" - "special_price") / "original_price") * (100)::numeric)) STORED,
    "start_date" timestamp with time zone NOT NULL,
    "end_date" timestamp with time zone NOT NULL,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_deal_dates" CHECK (("start_date" < "end_date")),
    CONSTRAINT "valid_original_price" CHECK (("original_price" > (0)::numeric)),
    CONSTRAINT "valid_special_price" CHECK (("special_price" > (0)::numeric))
);


ALTER TABLE "public"."special_deals" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stores" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "name" "text" NOT NULL,
    "description" "text",
    "address" "text" NOT NULL,
    "latitude" numeric(10,8),
    "longitude" numeric(11,8),
    "social_links" "jsonb" DEFAULT '[]'::"jsonb",
    "category" integer NOT NULL,
    "opening_time" time without time zone NOT NULL,
    "closing_time" time without time zone NOT NULL,
    "active_days" integer[] DEFAULT ARRAY[]::integer[],
    "store_images" "text"[] DEFAULT ARRAY[]::"text"[],
    "average_rating" numeric(3,2) DEFAULT 0.0,
    "total_reviews" integer DEFAULT 0,
    "is_verified" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "valid_rating" CHECK ((("average_rating" >= (0)::numeric) AND ("average_rating" <= (5)::numeric))),
    CONSTRAINT "valid_time" CHECK (("opening_time" <> "closing_time"))
);


ALTER TABLE "public"."stores" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."support_messages" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "ticket_id" "uuid",
    "sender_id" "uuid",
    "sender_type" integer NOT NULL,
    "message" "text" NOT NULL,
    "attachments" "text"[],
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."support_messages" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."user_active_devices" WITH ("security_invoker"='on') AS
 SELECT "user_id",
    "count"(*) AS "total_devices",
    "count"(*) FILTER (WHERE ("is_active" = true)) AS "active_devices",
    "count"(*) FILTER (WHERE ("is_app_in_foreground" = true)) AS "foreground_devices",
    "max"("last_active_at") AS "last_device_activity"
   FROM "public"."push_notification_tokens"
  GROUP BY "user_id";


ALTER VIEW "public"."user_active_devices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_favorites" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_id" "uuid",
    "store_id" "uuid",
    "product_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "store_or_product" CHECK (((("store_id" IS NOT NULL) AND ("product_id" IS NULL)) OR (("store_id" IS NULL) AND ("product_id" IS NOT NULL))))
);


ALTER TABLE "public"."user_favorites" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "user_type" integer NOT NULL,
    "status" integer DEFAULT 0,
    "first_name" "text",
    "last_name" "text",
    "phone_no" "text",
    "profile_image" "text",
    "is_email_verified" boolean DEFAULT false,
    "is_active" boolean DEFAULT true,
    "student_id" "text",
    "vendor_business_name" "text",
    "vendor_license_number" "text",
    "last_login_at" timestamp with time zone,
    "email_verified_at" timestamp with time zone,
    "phone_verified_at" timestamp with time zone,
    "google_id" "text",
    "google_access_token" "text",
    "google_refresh_token" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "profiles_id_user_id_match" CHECK (("id" = "user_id"))
);


ALTER TABLE "public"."users" OWNER TO "postgres";


COMMENT ON TABLE "public"."users" IS 'Users table with user related data.';



ALTER TABLE ONLY "public"."admin_support_tickets"
    ADD CONSTRAINT "admin_support_tickets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cart_baskets"
    ADD CONSTRAINT "cart_baskets_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_cart_id_product_id_key" UNIQUE ("cart_id", "product_id");



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_order_id_key" UNIQUE ("order_id");



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."delivery_addresses"
    ADD CONSTRAINT "delivery_addresses_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_preferences"
    ADD CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_preferences"
    ADD CONSTRAINT "notification_preferences_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_status_history"
    ADD CONSTRAINT "order_status_history_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "profiles_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_email_key1" UNIQUE ("email");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey1" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."push_notification_tokens"
    ADD CONSTRAINT "push_notification_tokens_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."push_notification_tokens"
    ADD CONSTRAINT "push_notification_tokens_user_token_key" UNIQUE ("user_id", "token");



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."special_deals"
    ADD CONSTRAINT "special_deals_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_id_key" UNIQUE ("id");



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."support_messages"
    ADD CONSTRAINT "support_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_favorites"
    ADD CONSTRAINT "user_favorites_pkey" PRIMARY KEY ("id");



CREATE INDEX "idx_admin_support_tickets_user_id" ON "public"."admin_support_tickets" USING "btree" ("user_id");



CREATE INDEX "idx_cart_baskets_expires_at" ON "public"."cart_baskets" USING "btree" ("expires_at");



CREATE INDEX "idx_cart_baskets_last_activity" ON "public"."cart_baskets" USING "btree" ("last_activity_at");



CREATE INDEX "idx_cart_baskets_status" ON "public"."cart_baskets" USING "btree" ("status");



CREATE INDEX "idx_cart_baskets_store_id" ON "public"."cart_baskets" USING "btree" ("store_id");



CREATE INDEX "idx_cart_baskets_user_id" ON "public"."cart_baskets" USING "btree" ("user_id");



CREATE INDEX "idx_cart_items_cart_id" ON "public"."cart_items" USING "btree" ("cart_id");



CREATE INDEX "idx_cart_items_product_id" ON "public"."cart_items" USING "btree" ("product_id");



CREATE INDEX "idx_chat_messages_room_id" ON "public"."chat_messages" USING "btree" ("room_id");



CREATE INDEX "idx_chat_messages_room_unread" ON "public"."chat_messages" USING "btree" ("room_id") WHERE ("read_at" IS NULL);



CREATE INDEX "idx_delivery_addresses_user_id" ON "public"."delivery_addresses" USING "btree" ("user_id");



CREATE INDEX "idx_notifications_created_at" ON "public"."notifications" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_notifications_status" ON "public"."notifications" USING "btree" ("status");



CREATE INDEX "idx_notifications_user_id" ON "public"."notifications" USING "btree" ("user_id");



CREATE INDEX "idx_notifications_user_status" ON "public"."notifications" USING "btree" ("user_id", "status");



CREATE INDEX "idx_order_items_order_id" ON "public"."order_items" USING "btree" ("order_id");



CREATE INDEX "idx_order_items_product_id" ON "public"."order_items" USING "btree" ("product_id");



CREATE INDEX "idx_order_status_history_order_id" ON "public"."order_status_history" USING "btree" ("order_id");



CREATE INDEX "idx_orders_buyer_created_at" ON "public"."orders" USING "btree" ("buyer_id", "created_at" DESC);



CREATE INDEX "idx_orders_buyer_id" ON "public"."orders" USING "btree" ("buyer_id");



CREATE INDEX "idx_orders_created_at" ON "public"."orders" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_orders_seller_created_at" ON "public"."orders" USING "btree" ("seller_id", "created_at" DESC);



CREATE INDEX "idx_orders_seller_id" ON "public"."orders" USING "btree" ("seller_id");



CREATE INDEX "idx_orders_seller_status" ON "public"."orders" USING "btree" ("seller_id", "order_status");



CREATE INDEX "idx_orders_status" ON "public"."orders" USING "btree" ("order_status");



CREATE INDEX "idx_orders_store_id" ON "public"."orders" USING "btree" ("store_id");



CREATE INDEX "idx_products_active" ON "public"."products" USING "btree" ("is_active", "is_available");



CREATE INDEX "idx_products_category" ON "public"."products" USING "btree" ("category");



CREATE INDEX "idx_products_store_id" ON "public"."products" USING "btree" ("store_id");



CREATE INDEX "idx_profiles_email" ON "public"."users" USING "btree" ("email");



CREATE INDEX "idx_profiles_user_type" ON "public"."users" USING "btree" ("user_type");



CREATE INDEX "idx_push_tokens_active" ON "public"."push_notification_tokens" USING "btree" ("user_id", "is_active");



CREATE INDEX "idx_push_tokens_foreground" ON "public"."push_notification_tokens" USING "btree" ("user_id", "is_active", "is_app_in_foreground");



CREATE INDEX "idx_push_tokens_last_active" ON "public"."push_notification_tokens" USING "btree" ("user_id", "last_active_at" DESC);



CREATE INDEX "idx_push_tokens_user_id" ON "public"."push_notification_tokens" USING "btree" ("user_id");



CREATE INDEX "idx_reviews_buyer_id" ON "public"."reviews" USING "btree" ("buyer_id");



CREATE INDEX "idx_reviews_order_id" ON "public"."reviews" USING "btree" ("order_id");



CREATE INDEX "idx_reviews_product_id" ON "public"."reviews" USING "btree" ("product_id");



CREATE INDEX "idx_reviews_seller_id" ON "public"."reviews" USING "btree" ("seller_id");



CREATE INDEX "idx_reviews_store_id" ON "public"."reviews" USING "btree" ("store_id");



CREATE INDEX "idx_special_deals_product_id" ON "public"."special_deals" USING "btree" ("product_id");



CREATE INDEX "idx_special_deals_store_id" ON "public"."special_deals" USING "btree" ("store_id");



CREATE INDEX "idx_stores_active" ON "public"."stores" USING "btree" ("is_active");



CREATE INDEX "idx_stores_category" ON "public"."stores" USING "btree" ("category");



CREATE INDEX "idx_stores_location" ON "public"."stores" USING "btree" ("latitude", "longitude");



CREATE INDEX "idx_stores_user_id" ON "public"."stores" USING "btree" ("user_id");



CREATE INDEX "idx_support_messages_ticket_id" ON "public"."support_messages" USING "btree" ("ticket_id");



CREATE INDEX "profiles_email_idx" ON "public"."profiles" USING "btree" ("email");



CREATE INDEX "profiles_user_type_idx" ON "public"."profiles" USING "btree" ("user_type");



CREATE UNIQUE INDEX "ux_user_product_fav" ON "public"."user_favorites" USING "btree" ("user_id", "product_id") WHERE ("product_id" IS NOT NULL);



CREATE UNIQUE INDEX "ux_user_store_fav" ON "public"."user_favorites" USING "btree" ("user_id", "store_id") WHERE ("store_id" IS NOT NULL);



CREATE OR REPLACE VIEW "public"."cart_summary" WITH ("security_invoker"='on') AS
 SELECT "cb"."id",
    "cb"."user_id",
    "cb"."store_id",
    "s"."name" AS "store_name",
    "s"."store_images"[1] AS "store_image",
    "cb"."status",
    "cb"."subtotal",
    "cb"."delivery_fee",
    "cb"."tax_amount",
    "cb"."total_amount",
    "cb"."delivery_address_id",
    "da"."address_name" AS "delivery_address_name",
    "da"."full_address" AS "delivery_address",
    "count"("ci"."id") AS "items_count",
    "cb"."expires_at",
    "cb"."last_activity_at",
    "cb"."created_at"
   FROM ((("public"."cart_baskets" "cb"
     JOIN "public"."stores" "s" ON (("cb"."store_id" = "s"."id")))
     LEFT JOIN "public"."delivery_addresses" "da" ON (("cb"."delivery_address_id" = "da"."id")))
     LEFT JOIN "public"."cart_items" "ci" ON (("cb"."id" = "ci"."cart_id")))
  GROUP BY "cb"."id", "s"."name", "s"."store_images", "da"."address_name", "da"."full_address";



CREATE OR REPLACE TRIGGER "orders_notifications_after_insert" AFTER INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."orders_notifications_trigger"();



CREATE OR REPLACE TRIGGER "orders_notifications_after_update" AFTER UPDATE ON "public"."orders" FOR EACH ROW WHEN (("old"."order_status" IS DISTINCT FROM "new"."order_status")) EXECUTE FUNCTION "public"."orders_notifications_trigger"();



CREATE OR REPLACE TRIGGER "send push notifications" AFTER INSERT ON "public"."notifications" FOR EACH ROW EXECUTE FUNCTION "supabase_functions"."http_request"('https://wnjxxekxcbcvhxfhreht.supabase.co/functions/v1/push', 'POST', '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Induanh4ZWt4Y2Jjdmh4ZmhyZWh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODEzNTQ0NywiZXhwIjoyMDczNzExNDQ3fQ.W56d6lHjDigClf5jMkQ3ObJL86pOlMOh2Qc53E3NK3Y"}', '{}', '5000');



CREATE OR REPLACE TRIGGER "trg_sync_profiles" AFTER INSERT OR DELETE OR UPDATE ON "public"."users" FOR EACH ROW EXECUTE FUNCTION "public"."sync_profiles_from_users"();



CREATE OR REPLACE TRIGGER "update_admin_support_tickets_updated_at" BEFORE UPDATE ON "public"."admin_support_tickets" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_cart_baskets_updated_at" BEFORE UPDATE ON "public"."cart_baskets" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_cart_items_updated_at" BEFORE UPDATE ON "public"."cart_items" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_cart_totals_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."cart_items" FOR EACH ROW EXECUTE FUNCTION "public"."update_cart_totals"();



CREATE OR REPLACE TRIGGER "update_chat_rooms_updated_at" BEFORE UPDATE ON "public"."chat_rooms" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_delivery_addresses_updated_at" BEFORE UPDATE ON "public"."delivery_addresses" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_notification_preferences_updated_at" BEFORE UPDATE ON "public"."notification_preferences" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_notifications_updated_at" BEFORE UPDATE ON "public"."notifications" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_orders_updated_at" BEFORE UPDATE ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_product_rating_trigger" AFTER INSERT OR DELETE OR UPDATE OF "rating", "is_active", "product_id" ON "public"."reviews" FOR EACH ROW EXECUTE FUNCTION "public"."update_product_rating"();



CREATE OR REPLACE TRIGGER "update_products_updated_at" BEFORE UPDATE ON "public"."products" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_profiles_updated_at" BEFORE UPDATE ON "public"."users" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_push_notification_tokens_updated_at" BEFORE UPDATE ON "public"."push_notification_tokens" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_push_token_timestamps_trigger" BEFORE UPDATE ON "public"."push_notification_tokens" FOR EACH ROW EXECUTE FUNCTION "public"."update_push_token_timestamps"();



CREATE OR REPLACE TRIGGER "update_push_token_updated_at_trigger" BEFORE UPDATE ON "public"."push_notification_tokens" FOR EACH ROW EXECUTE FUNCTION "public"."update_push_token_updated_at"();



CREATE OR REPLACE TRIGGER "update_reviews_updated_at" BEFORE UPDATE ON "public"."reviews" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_special_deals_updated_at" BEFORE UPDATE ON "public"."special_deals" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_store_rating_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."reviews" FOR EACH ROW EXECUTE FUNCTION "public"."update_store_rating"();



CREATE OR REPLACE TRIGGER "update_stores_updated_at" BEFORE UPDATE ON "public"."stores" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."admin_support_tickets"
    ADD CONSTRAINT "admin_support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."cart_baskets"
    ADD CONSTRAINT "cart_baskets_delivery_address_id_fkey" FOREIGN KEY ("delivery_address_id") REFERENCES "public"."delivery_addresses"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."cart_baskets"
    ADD CONSTRAINT "cart_baskets_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."cart_baskets"
    ADD CONSTRAINT "cart_baskets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "public"."cart_baskets"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."cart_items"
    ADD CONSTRAINT "cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "public"."chat_rooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."delivery_addresses"
    ADD CONSTRAINT "delivery_addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notification_preferences"
    ADD CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_status_history"
    ADD CONSTRAINT "order_status_history_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_delivery_address_id_fkey" FOREIGN KEY ("delivery_address_id") REFERENCES "public"."delivery_addresses"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey1" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_user_id_fkey1" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."push_notification_tokens"
    ADD CONSTRAINT "push_notification_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."reviews"
    ADD CONSTRAINT "reviews_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."special_deals"
    ADD CONSTRAINT "special_deals_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."special_deals"
    ADD CONSTRAINT "special_deals_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."stores"
    ADD CONSTRAINT "stores_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."support_messages"
    ADD CONSTRAINT "support_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."support_messages"
    ADD CONSTRAINT "support_messages_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "public"."admin_support_tickets"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_favorites"
    ADD CONSTRAINT "user_favorites_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_favorites"
    ADD CONSTRAINT "user_favorites_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_favorites"
    ADD CONSTRAINT "user_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Anyone can view active deals" ON "public"."special_deals" FOR SELECT USING ((("is_active" = true) AND ("end_date" > "now"())));



CREATE POLICY "Anyone can view active products" ON "public"."products" FOR SELECT USING ((("is_active" = true) AND ("is_available" = true)));



CREATE POLICY "Anyone can view active reviews" ON "public"."reviews" FOR SELECT USING (("is_active" = true));



CREATE POLICY "Anyone can view active stores" ON "public"."stores" FOR SELECT USING (("is_active" = true));



CREATE POLICY "Authenticated users can view basic user profiles" ON "public"."users" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "Buyers can create orders" ON "public"."orders" FOR INSERT TO "authenticated" WITH CHECK (("buyer_id" = "auth"."uid"()));



CREATE POLICY "Buyers can update their reviews" ON "public"."reviews" FOR UPDATE TO "authenticated" USING (("buyer_id" = "auth"."uid"()));



CREATE POLICY "Chat participants can create rooms" ON "public"."chat_rooms" FOR INSERT TO "authenticated" WITH CHECK ((("student_id" = "auth"."uid"()) OR ("vendor_id" = "auth"."uid"())));



CREATE POLICY "Chat participants can send messages" ON "public"."chat_messages" FOR INSERT TO "authenticated" WITH CHECK ((("sender_id" = "auth"."uid"()) AND (EXISTS ( SELECT 1
   FROM "public"."chat_rooms"
  WHERE (("chat_rooms"."id" = "chat_messages"."room_id") AND (("chat_rooms"."student_id" = "auth"."uid"()) OR ("chat_rooms"."vendor_id" = "auth"."uid"())))))));



CREATE POLICY "Chat participants can update messages in their rooms" ON "public"."chat_messages" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."chat_rooms"
  WHERE (("chat_rooms"."id" = "chat_messages"."room_id") AND (("chat_rooms"."student_id" = "auth"."uid"()) OR ("chat_rooms"."vendor_id" = "auth"."uid"())))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."chat_rooms"
  WHERE (("chat_rooms"."id" = "chat_messages"."room_id") AND (("chat_rooms"."student_id" = "auth"."uid"()) OR ("chat_rooms"."vendor_id" = "auth"."uid"()))))));



CREATE POLICY "Chat participants can update their rooms" ON "public"."chat_rooms" FOR UPDATE TO "authenticated" USING ((("student_id" = "auth"."uid"()) OR ("vendor_id" = "auth"."uid"()))) WITH CHECK ((("student_id" = "auth"."uid"()) OR ("vendor_id" = "auth"."uid"())));



CREATE POLICY "Chat participants can view messages" ON "public"."chat_messages" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."chat_rooms"
  WHERE (("chat_rooms"."id" = "chat_messages"."room_id") AND (("chat_rooms"."student_id" = "auth"."uid"()) OR ("chat_rooms"."vendor_id" = "auth"."uid"()))))));



CREATE POLICY "Chat participants can view rooms" ON "public"."chat_rooms" FOR SELECT TO "authenticated" USING ((("student_id" = "auth"."uid"()) OR ("vendor_id" = "auth"."uid"())));



CREATE POLICY "Enable delete for users based on user_id" ON "public"."profiles" FOR DELETE USING ((( SELECT "auth"."uid"() AS "uid") = "user_id"));



CREATE POLICY "Enable insert for authenticated users only" ON "public"."profiles" FOR INSERT TO "authenticated" WITH CHECK (true);



CREATE POLICY "Enable insert for authenticated users only" ON "public"."stores" FOR INSERT TO "authenticated" WITH CHECK (true);



CREATE POLICY "Enable insert for users based on user_id" ON "public"."profiles" FOR INSERT WITH CHECK ((( SELECT "auth"."uid"() AS "uid") = "user_id"));



CREATE POLICY "Enable read access for all users" ON "public"."profiles" FOR SELECT USING (true);



CREATE POLICY "Enable users to view their own data only" ON "public"."users" FOR SELECT TO "authenticated" USING ((( SELECT "auth"."uid"() AS "uid") = "user_id"));



CREATE POLICY "Order items inserted with orders" ON "public"."order_items" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."orders"
  WHERE (("orders"."id" = "order_items"."order_id") AND ("orders"."buyer_id" = "auth"."uid"())))));



CREATE POLICY "Sellers can add status updates" ON "public"."order_status_history" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."orders"
  WHERE (("orders"."id" = "order_status_history"."order_id") AND ("orders"."seller_id" = "auth"."uid"())))));



CREATE POLICY "Sellers can respond to reviews" ON "public"."reviews" FOR UPDATE TO "authenticated" USING (("seller_id" = "auth"."uid"()));



CREATE POLICY "Sellers can update order status" ON "public"."orders" FOR UPDATE TO "authenticated" USING (("seller_id" = "auth"."uid"()));



CREATE POLICY "Service role can insert notifications" ON "public"."notifications" FOR INSERT TO "service_role" WITH CHECK (true);



CREATE POLICY "Store owners can manage their deals" ON "public"."special_deals" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."stores"
  WHERE (("stores"."id" = "special_deals"."store_id") AND ("stores"."user_id" = "auth"."uid"())))));



CREATE POLICY "Store owners can manage their products" ON "public"."products" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."stores"
  WHERE (("stores"."id" = "products"."store_id") AND ("stores"."user_id" = "auth"."uid"())))));



CREATE POLICY "Store owners can manage their stores" ON "public"."stores" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Store owners can view cart items for their products" ON "public"."cart_items" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."products" "p"
     JOIN "public"."stores" "s" ON (("p"."store_id" = "s"."id")))
  WHERE (("p"."id" = "cart_items"."product_id") AND ("s"."user_id" = "auth"."uid"())))));



CREATE POLICY "Store owners can view carts for their stores" ON "public"."cart_baskets" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."stores"
  WHERE (("stores"."id" = "cart_baskets"."store_id") AND ("stores"."user_id" = "auth"."uid"())))));



CREATE POLICY "Users can create product and store reviews" ON "public"."reviews" FOR INSERT TO "authenticated" WITH CHECK ((("buyer_id" = "auth"."uid"()) AND ((("product_id" IS NOT NULL) AND ("order_id" IS NOT NULL) AND ("store_id" IS NULL) AND (EXISTS ( SELECT 1
   FROM "public"."orders"
  WHERE (("orders"."id" = "reviews"."order_id") AND ("orders"."buyer_id" = "auth"."uid"()) AND ("orders"."order_status" = 4))))) OR (("store_id" IS NOT NULL) AND ("product_id" IS NULL) AND (EXISTS ( SELECT 1
   FROM "public"."stores"
  WHERE ("stores"."id" = "reviews"."store_id")))))));



COMMENT ON POLICY "Users can create product and store reviews" ON "public"."reviews" IS 'Allows authenticated users to create two types of reviews:
   1. Product reviews: Requires a delivered order (order_status = 4)
   2. Store reviews: No order required, user can review any store';



CREATE POLICY "Users can delete their own notifications" ON "public"."notifications" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can delete their own tokens" ON "public"."push_notification_tokens" FOR DELETE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can insert their own notifications" ON "public"."notifications" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can insert their own profile" ON "public"."users" FOR INSERT TO "authenticated" WITH CHECK (("id" = "auth"."uid"()));



CREATE POLICY "Users can insert their own tokens" ON "public"."push_notification_tokens" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can manage their notification preferences" ON "public"."notification_preferences" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can manage their own cart items" ON "public"."cart_items" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."cart_baskets"
  WHERE (("cart_baskets"."id" = "cart_items"."cart_id") AND ("cart_baskets"."user_id" = "auth"."uid"())))));



CREATE POLICY "Users can manage their own carts" ON "public"."cart_baskets" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can manage their own delivery addresses" ON "public"."delivery_addresses" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can manage their own favorites" ON "public"."user_favorites" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can manage their own support messages" ON "public"."support_messages" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."admin_support_tickets"
  WHERE (("admin_support_tickets"."id" = "support_messages"."ticket_id") AND ("admin_support_tickets"."user_id" = "auth"."uid"())))));



CREATE POLICY "Users can manage their own support tickets" ON "public"."admin_support_tickets" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can manage their push tokens" ON "public"."push_notification_tokens" TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can update their own notifications" ON "public"."notifications" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can update their own profile" ON "public"."users" FOR UPDATE TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "Users can update their own tokens" ON "public"."push_notification_tokens" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view order items for their orders" ON "public"."order_items" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."orders"
  WHERE (("orders"."id" = "order_items"."order_id") AND (("orders"."buyer_id" = "auth"."uid"()) OR ("orders"."seller_id" = "auth"."uid"()))))));



CREATE POLICY "Users can view status history for their orders" ON "public"."order_status_history" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."orders"
  WHERE (("orders"."id" = "order_status_history"."order_id") AND (("orders"."buyer_id" = "auth"."uid"()) OR ("orders"."seller_id" = "auth"."uid"()))))));



CREATE POLICY "Users can view their own notifications" ON "public"."notifications" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



CREATE POLICY "Users can view their own orders" ON "public"."orders" FOR SELECT TO "authenticated" USING ((("buyer_id" = "auth"."uid"()) OR ("seller_id" = "auth"."uid"())));



CREATE POLICY "Users can view their own profile" ON "public"."users" FOR SELECT TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "Users can view their own tokens" ON "public"."push_notification_tokens" FOR SELECT USING (("auth"."uid"() = "user_id"));



ALTER TABLE "public"."admin_support_tickets" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."cart_baskets" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."cart_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."chat_messages" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."chat_rooms" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."delivery_addresses" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notification_preferences" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_status_history" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."push_notification_tokens" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."reviews" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."special_deals" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."stores" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."support_messages" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_favorites" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."cleanup_expired_carts"() TO "anon";
GRANT ALL ON FUNCTION "public"."cleanup_expired_carts"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."cleanup_expired_carts"() TO "service_role";



GRANT ALL ON FUNCTION "public"."cleanup_old_push_tokens"() TO "anon";
GRANT ALL ON FUNCTION "public"."cleanup_old_push_tokens"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."cleanup_old_push_tokens"() TO "service_role";



GRANT ALL ON FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."cleanup_test_notifications"("test_user_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."convert_cart_to_order_atomic"("p_cart_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."convert_cart_to_order_atomic"("p_cart_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."convert_cart_to_order_atomic"("p_cart_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."create_order_atomic"("p_buyer_id" "uuid", "p_store_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text", "p_items" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."create_order_atomic"("p_buyer_id" "uuid", "p_store_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text", "p_items" "jsonb") TO "authenticated";
GRANT ALL ON FUNCTION "public"."create_order_atomic"("p_buyer_id" "uuid", "p_store_id" "uuid", "p_delivery_address_id" "uuid", "p_custom_instructions" "text", "p_items" "jsonb") TO "service_role";



GRANT ALL ON FUNCTION "public"."get_vendor_dashboard_stats"("p_seller_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."get_vendor_dashboard_stats"("p_seller_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_vendor_dashboard_stats"("p_seller_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."merge_user_carts"("p_user_id" "uuid", "p_store_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."merge_user_carts"("p_user_id" "uuid", "p_store_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."merge_user_carts"("p_user_id" "uuid", "p_store_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."orders_notifications_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."orders_notifications_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."orders_notifications_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."refresh_all_product_ratings"() TO "service_role";



GRANT ALL ON FUNCTION "public"."sync_profiles_from_users"() TO "anon";
GRANT ALL ON FUNCTION "public"."sync_profiles_from_users"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."sync_profiles_from_users"() TO "service_role";



GRANT ALL ON FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."test_realtime_notifications"("test_user_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."update_cart_totals"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_cart_totals"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_cart_totals"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_product_rating"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_push_token_timestamps"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_push_token_timestamps"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_push_token_timestamps"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_push_token_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_push_token_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_push_token_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_store_rating"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_store_rating"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_store_rating"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";



GRANT ALL ON FUNCTION "public"."vendor_order_period_stats"("p_seller_id" "uuid", "p_since" timestamp with time zone) TO "anon";
GRANT ALL ON FUNCTION "public"."vendor_order_period_stats"("p_seller_id" "uuid", "p_since" timestamp with time zone) TO "authenticated";
GRANT ALL ON FUNCTION "public"."vendor_order_period_stats"("p_seller_id" "uuid", "p_since" timestamp with time zone) TO "service_role";



GRANT ALL ON TABLE "public"."admin_support_tickets" TO "anon";
GRANT ALL ON TABLE "public"."admin_support_tickets" TO "authenticated";
GRANT ALL ON TABLE "public"."admin_support_tickets" TO "service_role";



GRANT ALL ON TABLE "public"."cart_baskets" TO "anon";
GRANT ALL ON TABLE "public"."cart_baskets" TO "authenticated";
GRANT ALL ON TABLE "public"."cart_baskets" TO "service_role";



GRANT ALL ON TABLE "public"."cart_items" TO "anon";
GRANT ALL ON TABLE "public"."cart_items" TO "authenticated";
GRANT ALL ON TABLE "public"."cart_items" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."cart_items_detailed" TO "anon";
GRANT ALL ON TABLE "public"."cart_items_detailed" TO "authenticated";
GRANT ALL ON TABLE "public"."cart_items_detailed" TO "service_role";



GRANT ALL ON TABLE "public"."cart_summary" TO "anon";
GRANT ALL ON TABLE "public"."cart_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."cart_summary" TO "service_role";



GRANT ALL ON TABLE "public"."chat_messages" TO "anon";
GRANT ALL ON TABLE "public"."chat_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."chat_messages" TO "service_role";



GRANT ALL ON TABLE "public"."chat_rooms" TO "anon";
GRANT ALL ON TABLE "public"."chat_rooms" TO "authenticated";
GRANT ALL ON TABLE "public"."chat_rooms" TO "service_role";



GRANT ALL ON TABLE "public"."delivery_addresses" TO "anon";
GRANT ALL ON TABLE "public"."delivery_addresses" TO "authenticated";
GRANT ALL ON TABLE "public"."delivery_addresses" TO "service_role";



GRANT ALL ON TABLE "public"."notification_preferences" TO "anon";
GRANT ALL ON TABLE "public"."notification_preferences" TO "authenticated";
GRANT ALL ON TABLE "public"."notification_preferences" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."order_items" TO "anon";
GRANT ALL ON TABLE "public"."order_items" TO "authenticated";
GRANT ALL ON TABLE "public"."order_items" TO "service_role";



GRANT ALL ON TABLE "public"."order_status_history" TO "anon";
GRANT ALL ON TABLE "public"."order_status_history" TO "authenticated";
GRANT ALL ON TABLE "public"."order_status_history" TO "service_role";



GRANT ALL ON TABLE "public"."orders" TO "anon";
GRANT ALL ON TABLE "public"."orders" TO "authenticated";
GRANT ALL ON TABLE "public"."orders" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."push_notification_tokens" TO "anon";
GRANT ALL ON TABLE "public"."push_notification_tokens" TO "authenticated";
GRANT ALL ON TABLE "public"."push_notification_tokens" TO "service_role";



GRANT ALL ON TABLE "public"."reviews" TO "anon";
GRANT ALL ON TABLE "public"."reviews" TO "authenticated";
GRANT ALL ON TABLE "public"."reviews" TO "service_role";



GRANT ALL ON TABLE "public"."special_deals" TO "anon";
GRANT ALL ON TABLE "public"."special_deals" TO "authenticated";
GRANT ALL ON TABLE "public"."special_deals" TO "service_role";



GRANT ALL ON TABLE "public"."stores" TO "anon";
GRANT ALL ON TABLE "public"."stores" TO "authenticated";
GRANT ALL ON TABLE "public"."stores" TO "service_role";



GRANT ALL ON TABLE "public"."support_messages" TO "anon";
GRANT ALL ON TABLE "public"."support_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."support_messages" TO "service_role";



GRANT ALL ON TABLE "public"."user_active_devices" TO "anon";
GRANT ALL ON TABLE "public"."user_active_devices" TO "authenticated";
GRANT ALL ON TABLE "public"."user_active_devices" TO "service_role";



GRANT ALL ON TABLE "public"."user_favorites" TO "anon";
GRANT ALL ON TABLE "public"."user_favorites" TO "authenticated";
GRANT ALL ON TABLE "public"."user_favorites" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







