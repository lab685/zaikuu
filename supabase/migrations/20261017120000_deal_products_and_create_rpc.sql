-- ==================================================================
-- DEAL PRODUCTS (multi-product campaigns) + create RPC
--
-- 1. deal_products      - one row per product in a campaign. The campaign
--                          itself stays a single special_deals row with
--                          product_id = null, original_price = sum of the
--                          products' prices and special_price = sum of the
--                          per-product deal prices, so the generated
--                          discount_percentage reflects real savings
--                          (per-product truth lives in the children).
-- 2. Backfill           - copies legacy single-product deals into
--                          deal_products (idempotent).
-- 3. RLS hardening      - "Anyone can view active deals" now also honours
--                          start_date, hiding scheduled deals.
-- 4. create_deal_with_products RPC - one round trip: validates store
--                          ownership, product/store match and the
--                          per-product price ceiling, inserts the deal
--                          and its deal_products rows atomically,
--                          fans out promotion notifications (type 7).
--
-- Notification type 7 = PROMOTION (NotificationType.PROMOTION); the
-- existing notifications insert trigger carries the push.
-- ==================================================================

-- ------------------------------------------------------------------
-- 1. deal_products
-- ------------------------------------------------------------------
create table public.deal_products (
  id uuid primary key default extensions.uuid_generate_v4(),
  deal_id uuid not null
    references public.special_deals (id) on delete cascade,
  product_id uuid not null
    references public.products (id) on delete cascade,
  special_price numeric(10, 2) not null check (special_price > 0),
  created_at timestamptz default now(),
  unique (deal_id, product_id)
);

create index idx_deal_products_deal_id
  on public.deal_products using btree (deal_id);

create index idx_deal_products_product_id
  on public.deal_products using btree (product_id);

-- ------------------------------------------------------------------
-- 2. RLS
-- ------------------------------------------------------------------
alter table public.deal_products enable row level security;

-- Public reads; the active window is enforced by queries joining to
-- special_deals, whose SELECT policy now checks start/end dates.
create policy "Anyone can view deal products"
  on public.deal_products
  as permissive
  for select
  to public
  using (true);

-- Store owners manage their campaigns' product rows. The product-ownership
-- guard lives here too: a row may only reference a product of the deal's
-- own store (the create RPC enforces the same rule on the way in).
create policy "Store owners can manage their deal products"
  on public.deal_products
  as permissive
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.special_deals sd
      join public.stores s on s.id = sd.store_id
      where sd.id = deal_products.deal_id
        and s.user_id = auth.uid()
        and exists (
          select 1
          from public.products p
          where p.id = deal_products.product_id
            and p.store_id = sd.store_id
        )
    )
  );

-- ------------------------------------------------------------------
-- 3. Backfill legacy single-product deals (idempotent: re-running only
--    skips rows already present via the unique (deal_id, product_id))
-- ------------------------------------------------------------------
insert into public.deal_products (deal_id, product_id, special_price)
select id, product_id, special_price
from public.special_deals
where product_id is not null
on conflict do nothing;

-- ------------------------------------------------------------------
-- 4. Harden "Anyone can view active deals": also hide deals whose
--    start_date has not been reached yet (was end_date only).
-- ------------------------------------------------------------------
drop policy if exists "Anyone can view active deals" on public.special_deals;

create policy "Anyone can view active deals"
  on public.special_deals
  as permissive
  for select
  to public
  using (is_active = true and end_date > now() and start_date <= now());

-- ------------------------------------------------------------------
-- 5. Campaign creation RPC
-- ------------------------------------------------------------------
create or replace function public.create_deal_with_products(
  p_store_id uuid,
  p_deal_title text,
  p_deal_description text,
  p_start_date timestamptz,
  p_end_date timestamptz,
  p_product_ids uuid[],
  p_special_prices numeric[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deal_id uuid;
  v_original_price numeric(10, 2);
  v_special_price numeric(10, 2);
  v_overpriced_id uuid;
begin
  -- Caller must own the store (auth.uid() is null for anon)
  if not exists (
    select 1 from public.stores
    where id = p_store_id and user_id = auth.uid()
  ) then
    raise exception using errcode = '42501',
      message = 'You do not own this store';
  end if;

  if p_product_ids is null
     or p_special_prices is null
     or coalesce(array_length(p_product_ids, 1), 0) < 1
     or array_length(p_product_ids, 1)
        <> array_length(p_special_prices, 1) then
    raise exception using errcode = '22023',
      message = 'p_product_ids and p_special_prices must be non-empty arrays of equal length';
  end if;

  -- Cross-store guard: every product must belong to p_store_id
  if exists (
    select 1
    from unnest(p_product_ids) as u (product_id)
    where not exists (
      select 1 from public.products p
      where p.id = u.product_id and p.store_id = p_store_id
    )
  ) then
    raise exception using errcode = '42501',
      message = 'All products must belong to the store';
  end if;

  -- A deal may only lower prices: each deal price must be <= the
  -- product's current list price (the in-app form validates the same
  -- rule; this guards direct RPC calls). Runs after the cross-store
  -- guard, so every product is known to exist here.
  select u.product_id into v_overpriced_id
  from unnest(p_product_ids, p_special_prices) as u (product_id, special_price)
  where u.special_price > (
    select p.price from public.products p where p.id = u.product_id
  )
  limit 1;

  if v_overpriced_id is not null then
    raise exception using errcode = '42501',
      message = format(
        'Deal price for product %s exceeds its list price', v_overpriced_id
      );
  end if;

  if p_start_date is null
     or p_end_date is null
     or p_start_date >= p_end_date then
    raise exception using errcode = '22023',
      message = 'start_date must be before end_date';
  end if;

  select coalesce(sum(price), 0) into v_original_price
  from public.products
  where id = any (p_product_ids);

  select coalesce(sum(u.special_price), 0) into v_special_price
  from unnest(p_special_prices) as u (special_price);

  -- special_price = sum of the per-product deal prices so the generated
  -- discount_percentage reflects real campaign savings; per-product
  -- prices live in deal_products.
  insert into public.special_deals (
    store_id, deal_title, deal_description,
    original_price, special_price,
    start_date, end_date, is_active, product_id
  ) values (
    p_store_id, p_deal_title, p_deal_description,
    v_original_price, v_special_price,
    p_start_date, p_end_date, true, null
  )
  returning id into v_deal_id;

  insert into public.deal_products (deal_id, product_id, special_price)
  select v_deal_id, u.product_id, u.special_price
  from unnest(p_product_ids, p_special_prices)
    with ordinality as u (product_id, special_price, ord);

  -- Promotion fan-out to past buyers of this store; skip the caller.
  insert into public.notifications (user_id, type, title, body, data)
  select o.buyer_id, 7, p_deal_title,
         'New deal at ' || s.name || ': ' || p_deal_title,
         jsonb_build_object('store_id', p_store_id, 'deal_id', v_deal_id)
  from (
    select distinct buyer_id
    from public.orders
    where store_id = p_store_id
      and buyer_id is not null
  ) o
  cross join public.stores s
  where s.id = p_store_id
    and o.buyer_id is distinct from auth.uid();

  return v_deal_id;
end;
$$;

-- Lock down EXECUTE on the SECURITY DEFINER function
revoke execute on function public.create_deal_with_products(
  uuid, text, text, timestamptz, timestamptz, uuid[], numeric[]
) from anon, public;

grant execute on function public.create_deal_with_products(
  uuid, text, text, timestamptz, timestamptz, uuid[], numeric[]
) to authenticated;
