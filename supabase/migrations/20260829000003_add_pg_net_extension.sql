-- ============================================================================
-- add_pg_net_extension
--
-- Install the pg_net extension required for HTTP requests from database triggers
-- (used by the push notification trigger on notifications table)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_net;