-- ==================================================================
-- ADD MISSING INDEXES for FK columns and hot query paths
--
-- Every index below targets a column (or column pair) used in WHERE
-- clauses / FK embeds by the api/ clients but left unindexed by the
-- base schema. Plain CREATE INDEX (not CONCURRENTLY) to match the
-- existing migration style; tables are small enough that exclusive
-- locks are negligible.
-- ==================================================================

-- ===== orders =====
-- StoresClient.getStoreStats, cart->order conversion, embeds
CREATE INDEX IF NOT EXISTS idx_orders_store_id
  ON public.orders USING btree (store_id);

-- Date-range scans in getOrderStats / earnings / performance queries
CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON public.orders USING btree (created_at DESC);

-- Vendor order lists & stats: seller filter + created_at sort/range
CREATE INDEX IF NOT EXISTS idx_orders_seller_created_at
  ON public.orders USING btree (seller_id, created_at DESC);

-- Buyer order lists: buyer filter + created_at sort
CREATE INDEX IF NOT EXISTS idx_orders_buyer_created_at
  ON public.orders USING btree (buyer_id, created_at DESC);

-- Pending/vendor status-filtered lists: equality on both columns
CREATE INDEX IF NOT EXISTS idx_orders_seller_status
  ON public.orders USING btree (seller_id, order_status);

-- ===== order_items =====
-- Order-detail embeds join on order_id; product stats/best-sellers on product_id
CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items USING btree (order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_product_id
  ON public.order_items USING btree (product_id);

-- ===== order_status_history =====
-- getOrderById embeds status history filtered by the order_id FK
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id
  ON public.order_status_history USING btree (order_id);

-- ===== reviews =====
-- canUserReviewOrder (order_id), vendor review listings/stats (seller_id)
CREATE INDEX IF NOT EXISTS idx_reviews_order_id
  ON public.reviews USING btree (order_id);

CREATE INDEX IF NOT EXISTS idx_reviews_seller_id
  ON public.reviews USING btree (seller_id);

-- ===== chat_messages =====
-- Message lists per room
CREATE INDEX IF NOT EXISTS idx_chat_messages_room_id
  ON public.chat_messages USING btree (room_id);

-- Unread counts: room filter + read_at IS NULL predicate
CREATE INDEX IF NOT EXISTS idx_chat_messages_room_unread
  ON public.chat_messages USING btree (room_id)
  WHERE read_at IS NULL;

-- ===== admin support tickets / messages =====
-- Ticket lists & stats per user
CREATE INDEX IF NOT EXISTS idx_admin_support_tickets_user_id
  ON public.admin_support_tickets USING btree (user_id);

-- Support message threads
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket_id
  ON public.support_messages USING btree (ticket_id);

-- ===== special deals =====
-- Deal lookups by store and by product
CREATE INDEX IF NOT EXISTS idx_special_deals_store_id
  ON public.special_deals USING btree (store_id);

CREATE INDEX IF NOT EXISTS idx_special_deals_product_id
  ON public.special_deals USING btree (product_id);
