-- Chat message replies: quoted replies via reply_to_id + denormalized snippet.
ALTER TABLE public.chat_messages
  ADD COLUMN IF NOT EXISTS reply_to_id uuid REFERENCES public.chat_messages(id) ON DELETE SET NULL;

ALTER TABLE public.chat_messages
  ADD COLUMN IF NOT EXISTS reply_snippet text;
