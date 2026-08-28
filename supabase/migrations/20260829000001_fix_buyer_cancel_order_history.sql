-- ============================================================================
-- fix_buyer_cancel_order_history
--
-- Allow buyers to insert status history when cancelling their own orders.
-- The existing policy "Sellers can add status updates" only allows sellers
-- to insert into order_status_history, but buyers also need to record
-- cancellation status.
--
-- Also allow buyers to update their own order status when cancelling.
-- The existing policy "Sellers can update order status" only allows sellers
-- to update orders, but buyers need to cancel their own orders.
-- ============================================================================

-- Add policy for buyers to insert status history when cancelling their orders
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'order_status_history'
      and policyname = 'Buyers can add cancel status'
  ) then
    create policy "Buyers can add cancel status"
    on "public"."order_status_history"
    as permissive
    for insert
    to authenticated
    with check (
      exists (
        select 1 from public.orders
        where orders.id = order_status_history.order_id
          and orders.buyer_id = auth.uid()
          and orders.order_status NOT IN (4, 5, 6)  -- not delivered, cancelled, rejected
      )
    );
    raise notice 'Added "Buyers can add cancel status" policy';
  else
    raise notice 'Policy "Buyers can add cancel status" already exists';
  end if;
end $$;

-- Add policy for buyers to update their own order status (for cancellation)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'Buyers can cancel their orders'
  ) then
    create policy "Buyers can cancel their orders"
    on "public"."orders"
    as permissive
    for update
    to authenticated
    using (buyer_id = auth.uid())
    with check (
      buyer_id = auth.uid()
      and order_status IN (5, 6)  -- cancelled or rejected
    );
    raise notice 'Added "Buyers can cancel their orders" policy';
  else
    raise notice 'Policy "Buyers can cancel their orders" already exists';
  end if;
end $$;