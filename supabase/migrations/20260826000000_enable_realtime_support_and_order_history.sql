-- ============================================================================
-- enable_realtime_support_and_order_history
--
-- 1. REALTIME PUBLICATION: Ensure all tables that the app subscribes to are
--    in the `supabase_realtime` publication. Remote Dashboard had 5 tables
--    (chat_messages, notifications, orders, products, stores) but local DB
--    started with an empty publication. This migration is idempotent and adds
--    the two missing tables: support_messages and order_status_history.
--
-- 2. REPLICA IDENTITY FULL on `orders`: The vendor dashboard at
--    `app/(vendor-tabs)/dashboard.tsx:110` compares `payload.old.order_status`
--    on UPDATE events. Default replica identity ('d' = PK only) makes
--    `payload.old` contain only the primary key, so the comparison always
--    evaluates to `undefined !== new_status` and fires a spurious toast on
--    every order update. Setting REPLICA IDENTITY FULL includes the full old
--    row in UPDATE/DELETE payloads.
--
-- Safe to run on prod: all statements are idempotent guards.
-- ============================================================================

-- Add missing tables to supabase_realtime publication
do $$
begin
  if not exists (
    select 1 from pg_publication_rel pr
    join pg_class c on c.oid = pr.prrelid
    join pg_publication p on p.oid = pr.prpubid
    where p.pubname = 'supabase_realtime' and c.relname = 'support_messages'
  ) then
    alter publication supabase_realtime add table public.support_messages;
    raise notice 'Added support_messages to supabase_realtime publication';
  else
    raise notice 'support_messages already in supabase_realtime publication';
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_publication_rel pr
    join pg_class c on c.oid = pr.prrelid
    join pg_publication p on p.oid = pr.prpubid
    where p.pubname = 'supabase_realtime' and c.relname = 'order_status_history'
  ) then
    alter publication supabase_realtime add table public.order_status_history;
    raise notice 'Added order_status_history to supabase_realtime publication';
  else
    raise notice 'order_status_history already in supabase_realtime publication';
  end if;
end $$;

-- Ensure the 5 tables that were enabled on remote are also in local (idempotent)
do $$
declare
  t text;
begin
  foreach t in array array['chat_messages', 'notifications', 'orders', 'products', 'stores']
  loop
    if not exists (
      select 1 from pg_publication_rel pr
      join pg_class c on c.oid = pr.prrelid
      join pg_publication p on p.oid = pr.prpubid
      where p.pubname = 'supabase_realtime' and c.relname = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
      raise notice 'Added % to supabase_realtime publication', t;
    else
      raise notice '% already in supabase_realtime publication', t;
    end if;
  end loop;
end $$;

-- REPLICA IDENTITY FULL on orders so payload.old contains full row on UPDATE/DELETE
do $$
begin
  if exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = 'orders'
      and c.relreplident <> 'f'
  ) then
    alter table public.orders replica identity full;
    raise notice 'Set orders REPLICA IDENTITY FULL';
  else
    raise notice 'orders already has REPLICA IDENTITY FULL or does not exist';
  end if;
end $$;