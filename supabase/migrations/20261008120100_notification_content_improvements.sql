-- Improves order notification content (buyer name, item count, total, order ref,
-- status name + type 0). Trigger wiring and preference checks are unchanged.

CREATE OR REPLACE FUNCTION public.orders_notifications_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  seller_allows boolean := true;
  buyer_allows boolean := true;
  v_buyer_name text;
  v_item_count bigint;
  v_order_ref text;
  v_status_label text;
  v_body text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.seller_id IS NOT NULL THEN
      SELECT true INTO seller_allows
      FROM public.notification_preferences p
      WHERE p.user_id = NEW.seller_id
      AND coalesce(p.new_orders, true) = true
      LIMIT 1;

      IF seller_allows IS NULL THEN
        seller_allows := true;
      END IF;

      IF seller_allows THEN
        v_order_ref := left(NEW.id::text, 8);

        v_buyer_name := COALESCE(
          (
            SELECT NULLIF(trim(u.first_name || ' ' || u.last_name), '')
            FROM public.users u
            WHERE u.id = NEW.buyer_id
            LIMIT 1
          ),
          'A customer'
        );

        SELECT COALESCE(
          NULLIF(
            (SELECT count(*) FROM public.order_items WHERE order_id = NEW.id),
            0
          ),
          (
            SELECT count(*)
            FROM public.cart_items ci
            JOIN public.cart_baskets cb ON cb.id = ci.cart_id
            WHERE cb.user_id = NEW.buyer_id
              AND cb.store_id = NEW.store_id
              AND cb.status = 0
              AND cb.total_amount = NEW.total_amount
          )
        ) INTO v_item_count;

        IF v_item_count > 0 THEN
          v_body := v_buyer_name
            || ' ordered ' || v_item_count
            || CASE WHEN v_item_count = 1 THEN ' item' ELSE ' items' END
            || ' worth ₹' || to_char(NEW.total_amount, 'FM999,999,990.00')
            || ' · Order ' || v_order_ref;
        ELSE
          v_body := v_buyer_name
            || ' placed an order worth ₹' || to_char(NEW.total_amount, 'FM999,999,990.00')
            || ' · Order ' || v_order_ref;
        END IF;

        INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
        VALUES (
          NEW.seller_id,
          1,
          'New order received',
          v_body,
          jsonb_build_object('order_id', NEW.id, 'kind', 'new_order'),
          now()
        );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF (OLD.order_status IS DISTINCT FROM NEW.order_status) THEN
      IF NEW.buyer_id IS NOT NULL THEN
        SELECT true INTO buyer_allows
        FROM public.notification_preferences p
        WHERE p.user_id = NEW.buyer_id
        AND coalesce(p.order_updates, true) = true
        LIMIT 1;

        IF buyer_allows IS NULL THEN
          buyer_allows := true;
        END IF;

        IF buyer_allows THEN
          v_order_ref := left(NEW.id::text, 8);

          v_status_label := CASE NEW.order_status
            WHEN 0 THEN 'Initiated'
            WHEN 1 THEN 'Confirmed'
            WHEN 2 THEN 'Preparing'
            WHEN 3 THEN 'Out for Delivery'
            WHEN 4 THEN 'Delivered'
            WHEN 5 THEN 'Cancelled'
            WHEN 6 THEN 'Rejected'
            ELSE 'Updated'
          END;

          INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
          VALUES (
            NEW.buyer_id,
            0,
            'Order ' || v_order_ref || ' update',
            'Your order ' || v_order_ref || ' is now ' || v_status_label,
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
$function$
;
