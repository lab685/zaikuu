-- ============================================================================
-- MULTI-DEVICE SUPPORT & DEVICE TRACKING
-- ============================================================================

-- First, ensure the push_notification_tokens table exists with proper structure
CREATE TABLE IF NOT EXISTS push_notification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    is_active BOOLEAN DEFAULT true,
    is_app_in_foreground BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add device tracking columns
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT,
ADD COLUMN IF NOT EXISTS device_model TEXT,
ADD COLUMN IF NOT EXISTS device_os_version TEXT,
ADD COLUMN IF NOT EXISTS device_brand TEXT,
ADD COLUMN IF NOT EXISTS device_identifier TEXT,
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS ip_address TEXT,
ADD COLUMN IF NOT EXISTS location_city TEXT,
ADD COLUMN IF NOT EXISTS location_country TEXT;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id 
ON push_notification_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_push_tokens_active 
ON push_notification_tokens(user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_push_tokens_foreground 
ON push_notification_tokens(user_id, is_active, is_app_in_foreground);

CREATE INDEX IF NOT EXISTS idx_push_tokens_last_active 
ON push_notification_tokens(user_id, last_active_at DESC);

-- Unique constraint: one token per device (user can have multiple devices)
-- Remove old unique constraint if exists
DROP INDEX IF EXISTS idx_push_tokens_unique;

-- Create new unique constraint on token only (token is unique across all users)
CREATE UNIQUE INDEX IF NOT EXISTS idx_push_tokens_token_unique 
ON push_notification_tokens(token);

-- Enable RLS
ALTER TABLE push_notification_tokens ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can insert their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can update their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can delete their own tokens" ON push_notification_tokens;

-- RLS Policies
CREATE POLICY "Users can view their own tokens"
    ON push_notification_tokens FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tokens"
    ON push_notification_tokens FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tokens"
    ON push_notification_tokens FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tokens"
    ON push_notification_tokens FOR DELETE
    USING (auth.uid() = user_id);

-- Create function to auto-update updated_at and last_active_at
CREATE OR REPLACE FUNCTION update_push_token_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  NEW.last_active_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for timestamps
DROP TRIGGER IF EXISTS update_push_token_timestamps_trigger ON push_notification_tokens;
CREATE TRIGGER update_push_token_timestamps_trigger
  BEFORE UPDATE ON push_notification_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_push_token_timestamps();

-- Add comments for documentation
COMMENT ON TABLE push_notification_tokens IS 
'Stores push notification tokens for all user devices. One user can have multiple active tokens (multiple devices).';

COMMENT ON COLUMN push_notification_tokens.is_app_in_foreground IS 
'Tracks whether the app is currently in foreground for this device. Used to prevent duplicate notifications.';

COMMENT ON COLUMN push_notification_tokens.device_name IS 
'User-friendly device name (e.g., "iPhone 13 Pro", "Samsung Galaxy S21")';

COMMENT ON COLUMN push_notification_tokens.device_identifier IS 
'Unique device identifier for tracking (not the push token)';

COMMENT ON COLUMN push_notification_tokens.last_active_at IS 
'Last time this device was active (updated on app state changes)';

-- Create view for active devices per user
CREATE OR REPLACE VIEW user_active_devices AS
SELECT 
    user_id,
    COUNT(*) as total_devices,
    COUNT(*) FILTER (WHERE is_active = true) as active_devices,
    COUNT(*) FILTER (WHERE is_app_in_foreground = true) as foreground_devices,
    MAX(last_active_at) as last_device_activity
FROM push_notification_tokens
GROUP BY user_id;

-- Grant access to the view
GRANT SELECT ON user_active_devices TO authenticated;

-- Create function to clean up old inactive tokens (optional, for maintenance)
CREATE OR REPLACE FUNCTION cleanup_old_push_tokens()
RETURNS void AS $$
BEGIN
    -- Deactivate tokens that haven't been active in 90 days
    UPDATE push_notification_tokens
    SET is_active = false
    WHERE is_active = true
    AND last_active_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup job (runs daily at 2 AM)
-- Note: Requires pg_cron extension
SELECT cron.schedule(
    'cleanup-old-push-tokens',
    '0 2 * * *',
    'SELECT cleanup_old_push_tokens();'
);
