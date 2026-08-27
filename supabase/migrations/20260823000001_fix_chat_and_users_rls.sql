-- Fix RLS policies blocking core chat functionality
--
-- Problems fixed:
--   1. users SELECT policy only allowed viewing your own row, so chat room
--      enrichment (fetching the other participant's name/avatar) silently
--      returned nothing. Allow authenticated users to read basic profiles.
--   2. chat_messages had no UPDATE policy, so "mark messages as read" failed.
--   3. chat_rooms had no UPDATE policy, so bumping updated_at on new messages
--      failed.

-- 1. Authenticated users can view basic profiles of all users.
--    (Existing permissive policies are OR'ed with this one.)
create policy "Authenticated users can view basic user profiles"
  on "public"."users"
  as permissive
  for select
  to authenticated
  using (true);

-- 2. Chat participants can mark messages in their rooms as read.
create policy "Chat participants can update messages in their rooms"
  on "public"."chat_messages"
  as permissive
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.chat_rooms
      where chat_rooms.id = chat_messages.room_id
        and (chat_rooms.student_id = auth.uid() or chat_rooms.vendor_id = auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.chat_rooms
      where chat_rooms.id = chat_messages.room_id
        and (chat_rooms.student_id = auth.uid() or chat_rooms.vendor_id = auth.uid())
    )
  );

-- 3. Chat participants can update their own rooms (e.g. updated_at bump).
create policy "Chat participants can update their rooms"
  on "public"."chat_rooms"
  as permissive
  for update
  to authenticated
  using (student_id = auth.uid() or vendor_id = auth.uid())
  with check (student_id = auth.uid() or vendor_id = auth.uid());
