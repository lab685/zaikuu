-- ============================================================================
-- product_average_rating
-- Adds denormalized average_rating / total_reviews to products, kept in sync
-- by a trigger on reviews (mirrors the existing update_store_rating pattern)
-- plus a nightly pg_cron refresh as a safety net.
--
-- Note: reviews.rating is stored on a 0-10 scale; it is converted to the
-- 0-5 scale displayed in the UI (AVG(rating) / 2), same as stores.
-- ============================================================================

-- 1. Columns -----------------------------------------------------------------
alter table "public"."products"
  add column if not exists "average_rating" numeric(3,2) default 0.0,
  add column if not exists "total_reviews" integer default 0;

alter table "public"."products"
  add constraint "valid_product_rating"
  check ((average_rating >= (0)::numeric) and (average_rating <= (5)::numeric)) not valid;

alter table "public"."products"
  validate constraint "valid_product_rating";

-- 2. Trigger function --------------------------------------------------------
create or replace function public.update_product_rating()
returns trigger
language plpgsql
security definer
as $$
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

-- Prevent direct RPC invocation; the trigger fires regardless of EXECUTE privileges
revoke execute on function public.update_product_rating() from anon, authenticated;

drop trigger if exists "update_product_rating_trigger" on "public"."reviews";

create trigger "update_product_rating_trigger"
after insert or delete or update of rating, is_active, product_id
on "public"."reviews"
for each row execute function public.update_product_rating();

-- 3. Backfill existing data ---------------------------------------------------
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

-- 4. Nightly safety-net refresh via pg_cron ------------------------------------
create extension if not exists pg_cron;

create or replace function public.refresh_all_product_ratings()
returns void
language sql
security definer
as $$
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

revoke execute on function public.refresh_all_product_ratings() from anon, authenticated;

select cron.schedule(
  'refresh-product-ratings',
  '30 3 * * *',
  $$select public.refresh_all_product_ratings()$$
);
