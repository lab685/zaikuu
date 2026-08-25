-- Add column to track if app is in foreground
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS is_app_in_foreground BOOLEAN DEFAULT false;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_push_tokens_foreground 
ON push_notification_tokens(user_id, is_active, is_app_in_foreground);

-- Add updated_at column if it doesn't exist
ALTER TABLE push_notification_tokens
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_push_token_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_push_token_updated_at_trigger ON push_notification_tokens;
CREATE TRIGGER update_push_token_updated_at_trigger
  BEFORE UPDATE ON push_notification_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_push_token_updated_at();

-- Add comment
COMMENT ON COLUMN push_notification_tokens.is_app_in_foreground IS 
'Tracks whether the app is currently in foreground for this device. Used to prevent duplicate notifications.';
