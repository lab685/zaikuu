-- Review notifications (type 6, gated by review_updates) plus wiring for the
-- previously ignored chat_messages / support_updates preference toggles.

ALTER TABLE public.notification_preferences ADD COLUMN IF NOT EXISTS review_updates boolean DEFAULT true;
ALTER TABLE public.notification_preferences ADD COLUMN IF NOT EXISTS support_updates boolean DEFAULT true;

CREATE OR REPLACE FUNCTION public.handle_new_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_owner uuid;
  v_review_allows boolean := true;
  v_reviewer_name text;
  v_target_name text;
  v_title text;
  v_body text;
BEGIN
  IF NEW.product_id IS NOT NULL THEN
    SELECT s.user_id INTO v_owner
    FROM public.products p
    JOIN public.stores s ON s.id = p.store_id
    WHERE p.id = NEW.product_id
    LIMIT 1;
  ELSIF NEW.store_id IS NOT NULL THEN
    SELECT s.user_id INTO v_owner
    FROM public.stores s
    WHERE s.id = NEW.store_id
    LIMIT 1;
  END IF;

  IF v_owner IS NULL OR v_owner = NEW.buyer_id THEN
    RETURN NEW;
  END IF;

  SELECT coalesce(p.review_updates, true) INTO v_review_allows
  FROM public.notification_preferences p
  WHERE p.user_id = v_owner
  LIMIT 1;

  IF v_review_allows IS NULL THEN
    v_review_allows := true;
  END IF;

  IF NOT v_review_allows THEN
    RETURN NEW;
  END IF;

  v_reviewer_name := COALESCE(
    (
      SELECT NULLIF(trim(u.first_name || ' ' || u.last_name), '')
      FROM public.users u
      WHERE u.id = NEW.buyer_id
      LIMIT 1
    ),
    'Someone'
  );

  IF NEW.product_id IS NOT NULL THEN
    v_title := 'New product review';
    SELECT p.name INTO v_target_name
    FROM public.products p
    WHERE p.id = NEW.product_id
    LIMIT 1;
  ELSE
    v_title := 'New store review';
    SELECT s.name INTO v_target_name
    FROM public.stores s
    WHERE s.id = NEW.store_id
    LIMIT 1;
  END IF;

  v_body := v_reviewer_name
    || ' rated "' || coalesce(v_target_name, 'your store') || '" '
    || NEW.rating || '/10'
    || CASE
      WHEN NULLIF(btrim(NEW.review_text), '') IS NULL THEN ''
      ELSE ' — "' || left(NEW.review_text, 80) || '"'
    END;

  INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
  VALUES (
    v_owner,
    6, -- 6 = Review Received
    v_title,
    v_body,
    jsonb_build_object(
      'kind', 'review',
      'review_id', NEW.id,
      'product_id', NEW.product_id,
      'store_id', NEW.store_id,
      'order_id', NEW.order_id
    ),
    now()
  );

  RETURN NEW;
END;
$function$
;

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
 AFTER INSERT ON public.reviews
 FOR EACH ROW EXECUTE FUNCTION public.handle_new_review();

CREATE OR REPLACE FUNCTION public.handle_new_chat_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_room public.chat_rooms;
  recipient_id uuid;
  v_chat_allows boolean := true;
  v_sender_name text;
  v_title text;
  v_body text;
BEGIN
  SELECT * INTO v_room
  FROM public.chat_rooms
  WHERE id = NEW.room_id;

  IF v_room.id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Notify the OTHER participant
  recipient_id := CASE
    WHEN NEW.sender_id = v_room.vendor_id THEN v_room.student_id
    ELSE v_room.vendor_id
  END;

  IF recipient_id IS NULL OR recipient_id = NEW.sender_id THEN
    RETURN NEW;
  END IF;

  SELECT coalesce(p.chat_messages, true) INTO v_chat_allows
  FROM public.notification_preferences p
  WHERE p.user_id = recipient_id
  LIMIT 1;

  IF v_chat_allows IS NULL THEN
    v_chat_allows := true;
  END IF;

  IF NOT v_chat_allows THEN
    RETURN NEW;
  END IF;

  v_body := CASE
    WHEN NEW.message_type = 0 THEN NEW.message
    ELSE '📷 Photo'
  END;

  v_sender_name := (
    SELECT NULLIF(trim(u.first_name || ' ' || u.last_name), '')
    FROM public.users u
    WHERE u.id = NEW.sender_id
    LIMIT 1
  );

  -- Student recipient sees the store name; vendor recipient sees the sender name
  IF recipient_id = v_room.student_id THEN
    v_title := COALESCE(
      (SELECT s.name FROM public.stores s WHERE s.user_id = v_room.vendor_id LIMIT 1),
      v_sender_name,
      'New message'
    );
  ELSE
    v_title := COALESCE(v_sender_name, 'New message');
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
  VALUES (
    recipient_id,
    2, -- 2 = Chat Message
    v_title,
    v_body,
    jsonb_build_object(
      'type', 'chat_message',
      'order_id', v_room.order_id,
      'chat_room_id', v_room.id,
      'sender_id', NEW.sender_id
    ),
    now()
  );

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_new_support_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_ticket_user_id uuid;
  v_support_allows boolean := true;
BEGIN
  SELECT t.user_id INTO v_ticket_user_id
  FROM public.admin_support_tickets t
  WHERE t.id = NEW.ticket_id
  LIMIT 1;

  IF v_ticket_user_id IS NULL OR NEW.sender_id = v_ticket_user_id THEN
    RETURN NEW;
  END IF;

  SELECT coalesce(p.support_updates, true) INTO v_support_allows
  FROM public.notification_preferences p
  WHERE p.user_id = v_ticket_user_id
  LIMIT 1;

  IF v_support_allows IS NULL THEN
    v_support_allows := true;
  END IF;

  IF NOT v_support_allows THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
  VALUES (
    v_ticket_user_id,
    2, -- 2 = Chat Message
    'Support Team',
    NEW.message,
    jsonb_build_object(
      'type', 'support_message',
      'ticket_id', NEW.ticket_id,
      'sender_id', NEW.sender_id
    ),
    now()
  );

  RETURN NEW;
END;
$function$
;
