-- ============================================================================
-- CHECK AND FIX PUSH_NOTIFICATION_TOKENS TABLE
-- ============================================================================

-- First, check if the table exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'push_notification_tokens') THEN
        -- Create the table if it doesn't exist
        CREATE TABLE push_notification_tokens (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
            token TEXT NOT NULL,
            platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
            is_active BOOLEAN DEFAULT true,
            is_app_in_foreground BOOLEAN DEFAULT false,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        RAISE NOTICE 'Created push_notification_tokens table';
    END IF;
END $$;

-- Add missing columns if they don't exist
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_app_in_foreground BOOLEAN DEFAULT false;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_name TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_model TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_brand TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_os_version TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS device_identifier TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS ip_address TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS location_city TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS location_country TEXT;

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id 
ON push_notification_tokens(user_id);

CREATE INDEX IF NOT EXISTS idx_push_tokens_active 
ON push_notification_tokens(user_id, is_active);

CREATE INDEX IF NOT EXISTS idx_push_tokens_foreground 
ON push_notification_tokens(user_id, is_active, is_app_in_foreground);

CREATE INDEX IF NOT EXISTS idx_push_tokens_last_active 
ON push_notification_tokens(user_id, last_active_at DESC);

-- Create unique index on token
CREATE UNIQUE INDEX IF NOT EXISTS idx_push_tokens_token_unique 
ON push_notification_tokens(token);

-- Enable RLS
ALTER TABLE push_notification_tokens ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can insert their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can update their own tokens" ON push_notification_tokens;
DROP POLICY IF EXISTS "Users can delete their own tokens" ON push_notification_tokens;

-- Create RLS policies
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

-- Create or replace function to update timestamps
CREATE OR REPLACE FUNCTION update_push_token_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  IF TG_OP = 'UPDATE' THEN
    NEW.last_active_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for timestamps
DROP TRIGGER IF EXISTS update_push_token_timestamps_trigger ON push_notification_tokens;
CREATE TRIGGER update_push_token_timestamps_trigger
  BEFORE UPDATE ON push_notification_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_push_token_timestamps();

-- Update existing rows to set default values
UPDATE push_notification_tokens
SET 
  is_active = COALESCE(is_active, true),
  is_app_in_foreground = COALESCE(is_app_in_foreground, false),
  last_active_at = COALESCE(last_active_at, created_at, NOW()),
  updated_at = COALESCE(updated_at, created_at, NOW())
WHERE is_active IS NULL 
   OR is_app_in_foreground IS NULL 
   OR last_active_at IS NULL 
   OR updated_at IS NULL;

-- Show table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'push_notification_tokens'
ORDER BY ordinal_position;
