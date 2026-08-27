-- ============================================================================
-- create_storage_buckets
-- Storage buckets are NOT captured by schema migrations (they live in the
-- storage schema), so a fresh local database has none. This migration
-- reproduces the PRODUCTION storage setup exactly:
--   - the app's four buckets (no-op on prod via on conflict)
--   - all 14 RLS policies mirrored verbatim from production pg_policies,
--     including owner-scoped writes and members-only chat image access
--
-- Safe to push to prod: bucket inserts conflict-skip, and every policy is
-- dropped/recreated with the identical name + definition prod already has.
-- ============================================================================

insert into "storage"."buckets" ("id", "name", "public")
values
  ('user-profiles', 'user-profiles', true),
  ('store-images', 'store-images', true),
  ('product-images', 'product-images', true),
  ('chat-images', 'chat-images', false)
on conflict ("id") do update
set "public" = excluded."public";

-- Remove any broader interim policies from earlier iterations of this file
drop policy if exists "public_read_app_buckets" on "storage"."objects";
drop policy if exists "authenticated_insert_app_buckets" on "storage"."objects";
drop policy if exists "authenticated_update_app_buckets" on "storage"."objects";
drop policy if exists "authenticated_delete_app_buckets" on "storage"."objects";

-- ============================================================================
-- PUBLIC READ (matches prod: only product/store/profile images are public;
-- chat images are NOT publicly readable)
-- ============================================================================

drop policy if exists "Anyone can view product images" on "storage"."objects";
create policy "Anyone can view product images"
on "storage"."objects" for select
to public
using (bucket_id = 'product-images'::text);

drop policy if exists "Anyone can view profile images" on "storage"."objects";
create policy "Anyone can view profile images"
on "storage"."objects" for select
to public
using (bucket_id = 'user-profiles'::text);

drop policy if exists "Anyone can view store images" on "storage"."objects";
create policy "Anyone can view store images"
on "storage"."objects" for select
to public
using (bucket_id = 'store-images'::text);

drop policy if exists "Chat members can view chat images" on "storage"."objects";
create policy "Chat members can view chat images"
on "storage"."objects" for select
to authenticated
using (
  (bucket_id = 'chat-images'::text) and (
    exists (
      select 1 from chat_rooms
      where (
        ((chat_rooms.id)::text = split_part(objects.name, '/'::text, 1))
        and (
          (chat_rooms.student_id = auth.uid())
          or (chat_rooms.vendor_id = auth.uid())
        )
      )
    )
  )
);

-- ============================================================================
-- USER PROFILES (owner-scoped via <uid>/ prefix)
-- ============================================================================

drop policy if exists "Users can upload their own profile images" on "storage"."objects";
create policy "Users can upload their own profile images"
on "storage"."objects" for insert
to authenticated
with check (
  (bucket_id = 'user-profiles'::text)
  and ((auth.uid())::text = split_part(name, '/'::text, 1))
);

drop policy if exists "Users can update their own profile images" on "storage"."objects";
create policy "Users can update their own profile images"
on "storage"."objects" for update
to authenticated
using (
  (bucket_id = 'user-profiles'::text)
  and ((auth.uid())::text = split_part(name, '/'::text, 1))
)
with check (
  (bucket_id = 'user-profiles'::text)
  and ((auth.uid())::text = split_part(name, '/'::text, 1))
);

drop policy if exists "Users can delete their own profile images" on "storage"."objects";
create policy "Users can delete their own profile images"
on "storage"."objects" for delete
to authenticated
using (
  (bucket_id = 'user-profiles'::text)
  and ((auth.uid())::text = split_part(name, '/'::text, 1))
);

-- ============================================================================
-- STORE IMAGES (owner-scoped via <storeId>/ prefix)
-- ============================================================================

drop policy if exists "Store owners can upload images" on "storage"."objects";
create policy "Store owners can upload images"
on "storage"."objects" for insert
to authenticated
with check (
  (bucket_id = 'store-images'::text) and (
    exists (
      select 1 from stores
      where (
        (stores.user_id = auth.uid())
        and ((stores.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

drop policy if exists "Store owners can update their store images" on "storage"."objects";
create policy "Store owners can update their store images"
on "storage"."objects" for update
to authenticated
using (
  (bucket_id = 'store-images'::text) and (
    exists (
      select 1 from stores
      where (
        (stores.user_id = auth.uid())
        and ((stores.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
)
with check (
  (bucket_id = 'store-images'::text) and (
    exists (
      select 1 from stores
      where (
        (stores.user_id = auth.uid())
        and ((stores.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

drop policy if exists "Store owners can delete their store images" on "storage"."objects";
create policy "Store owners can delete their store images"
on "storage"."objects" for delete
to authenticated
using (
  (bucket_id = 'store-images'::text) and (
    exists (
      select 1 from stores
      where (
        (stores.user_id = auth.uid())
        and ((stores.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

-- ============================================================================
-- PRODUCT IMAGES (owner-scoped via <productId>/ prefix through stores)
-- ============================================================================

drop policy if exists "Product owners can upload images" on "storage"."objects";
create policy "Product owners can upload images"
on "storage"."objects" for insert
to authenticated
with check (
  (bucket_id = 'product-images'::text) and (
    exists (
      select 1
      from (products p join stores s on ((p.store_id = s.id)))
      where (
        (s.user_id = auth.uid())
        and ((p.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

drop policy if exists "Product owners can update their product images" on "storage"."objects";
create policy "Product owners can update their product images"
on "storage"."objects" for update
to authenticated
using (
  (bucket_id = 'product-images'::text) and (
    exists (
      select 1
      from (products p join stores s on ((p.store_id = s.id)))
      where (
        (s.user_id = auth.uid())
        and ((p.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
)
with check (
  (bucket_id = 'product-images'::text) and (
    exists (
      select 1
      from (products p join stores s on ((p.store_id = s.id)))
      where (
        (s.user_id = auth.uid())
        and ((p.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

drop policy if exists "Product owners can delete their product images" on "storage"."objects";
create policy "Product owners can delete their product images"
on "storage"."objects" for delete
to authenticated
using (
  (bucket_id = 'product-images'::text) and (
    exists (
      select 1
      from (products p join stores s on ((p.store_id = s.id)))
      where (
        (s.user_id = auth.uid())
        and ((p.id)::text = split_part(objects.name, '/'::text, 1))
      )
    )
  )
);

-- ============================================================================
-- CHAT IMAGES (members-only uploads via <roomId>/ prefix)
-- ============================================================================

drop policy if exists "Chat members can upload images" on "storage"."objects";
create policy "Chat members can upload images"
on "storage"."objects" for insert
to authenticated
with check (
  (bucket_id = 'chat-images'::text) and (
    exists (
      select 1 from chat_rooms
      where (
        ((chat_rooms.id)::text = split_part(objects.name, '/'::text, 1))
        and (
          (chat_rooms.student_id = auth.uid())
          or (chat_rooms.vendor_id = auth.uid())
        )
      )
    )
  )
);
