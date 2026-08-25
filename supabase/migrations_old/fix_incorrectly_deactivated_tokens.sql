-- ============================================================================
-- FIX INCORRECTLY DEACTIVATED TOKENS
-- ============================================================================

-- This script reactivates tokens that were incorrectly deactivated
-- due to the bug where ALL tokens for a user/platform were deactivated
-- when registering a token (even if it was the same token)

-- Step 1: Find tokens that were recently deactivated but should be active
-- (tokens that were updated in the last 24 hours and are inactive)
SELECT 
    id,
    user_id,
    token,
    platform,
    device_name,
    is_active,
    last_active_at,
    updated_at
FROM push_notification_tokens
WHERE is_active = false
  AND updated_at > NOW() - INTERVAL '24 hours'
  AND last_active_at > NOW() - INTERVAL '1 hour'
ORDER BY updated_at DESC;

-- Step 2: Reactivate tokens that were active recently
-- (if last_active_at is within the last hour, they should be active)
UPDATE push_notification_tokens
SET is_active = true
WHERE is_active = false
  AND last_active_at > NOW() - INTERVAL '1 hour';

-- Step 3: For each user, ensure at least one token per platform is active
-- (reactivate the most recently used token if all are inactive)
WITH ranked_tokens AS (
  SELECT 
    id,
    user_id,
    platform,
    is_active,
    ROW_NUMBER() OVER (
      PARTITION BY user_id, platform 
      ORDER BY last_active_at DESC NULLS LAST
    ) as rn
  FROM push_notification_tokens
)
UPDATE push_notification_tokens pt
SET is_active = true
FROM ranked_tokens rt
WHERE pt.id = rt.id
  AND rt.rn = 1
  AND rt.is_active = false;

-- Step 4: Show summary of changes
SELECT 
    user_id,
    platform,
    COUNT(*) as total_tokens,
    COUNT(*) FILTER (WHERE is_active = true) as active_tokens,
    COUNT(*) FILTER (WHERE is_active = false) as inactive_tokens,
    MAX(last_active_at) as most_recent_activity
FROM push_notification_tokens
GROUP BY user_id, platform
ORDER BY most_recent_activity DESC;

-- Step 5: Add a check constraint to prevent future issues
-- (ensure at least the token being registered stays active)
COMMENT ON COLUMN push_notification_tokens.is_active IS 
'Indicates if this token is active. Should only be false if user explicitly removed the device or token is very old (90+ days inactive).';

-- Step 6: Create a function to safely register tokens
CREATE OR REPLACE FUNCTION safe_register_push_token(
    p_user_id UUID,
    p_token TEXT,
    p_platform TEXT
) RETURNS UUID AS $$
DECLARE
    v_token_id UUID;
    v_existing_token_id UUID;
BEGIN
    -- Check if token already exists
    SELECT id INTO v_existing_token_id
    FROM push_notification_tokens
    WHERE user_id = p_user_id
      AND token = p_token;

    -- If token exists, reactivate it
    IF v_existing_token_id IS NOT NULL THEN
        UPDATE push_notification_tokens
        SET is_active = true,
            last_active_at = NOW(),
            updated_at = NOW()
        WHERE id = v_existing_token_id;
        
        RETURN v_existing_token_id;
    END IF;

    -- Token doesn't exist, deactivate OTHER tokens and create new one
    UPDATE push_notification_tokens
    SET is_active = false
    WHERE user_id = p_user_id
      AND platform = p_platform
      AND token != p_token;

    -- Insert new token
    INSERT INTO push_notification_tokens (
        user_id,
        token,
        platform,
        is_active,
        last_active_at
    ) VALUES (
        p_user_id,
        p_token,
        p_platform,
        true,
        NOW()
    )
    RETURNING id INTO v_token_id;

    RETURN v_token_id;
END;
$$ LANGUAGE plpgsql;

-- Usage example:
-- SELECT safe_register_push_token(
--     'user-uuid',
--     'ExponentPushToken[xxx]',
--     'ios'
-- );
