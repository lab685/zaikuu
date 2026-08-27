-- Chat + support message notifications.
-- Inserts a row into public.notifications on new chat/support messages;
-- the existing "send push notifications" trigger on notifications then
-- fires the push edge function automatically.

-- 1) Chat: notify the other chat-room participant on new chat_messages rows.
CREATE OR REPLACE FUNCTION public.handle_new_chat_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_room public.chat_rooms;
  recipient_id uuid;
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

-- 2) Support: notify the ticket owner when someone else (support/admin) replies.
CREATE OR REPLACE FUNCTION public.handle_new_support_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_ticket_user_id uuid;
BEGIN
  SELECT t.user_id INTO v_ticket_user_id
  FROM public.admin_support_tickets t
  WHERE t.id = NEW.ticket_id
  LIMIT 1;

  IF v_ticket_user_id IS NULL OR NEW.sender_id = v_ticket_user_id THEN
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

DROP TRIGGER IF EXISTS on_chat_message_created ON public.chat_messages;
CREATE TRIGGER on_chat_message_created
 AFTER INSERT ON public.chat_messages
 FOR EACH ROW EXECUTE FUNCTION public.handle_new_chat_message();

DROP TRIGGER IF EXISTS on_support_message_created ON public.support_messages;
CREATE TRIGGER on_support_message_created
 AFTER INSERT ON public.support_messages
 FOR EACH ROW EXECUTE FUNCTION public.handle_new_support_message();
