-- Fix Realtime Notifications
-- This migration ensures realtime notifications work properly

-- 1. Ensure RLS is enabled on notifications table
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing notification policies if they exist
DROP POLICY IF EXISTS "Users can manage their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can insert their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON public.notifications;

-- 3. Create comprehensive RLS policies for notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own notifications"
ON public.notifications
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- 4. Allow service role to insert notifications (for system notifications)
CREATE POLICY "Service role can insert notifications"
ON public.notifications
FOR INSERT
TO service_role
WITH CHECK (true);

-- 5. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON public.notifications(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_status ON public.notifications(user_id, status);

-- 6. Enable realtime for notifications table
-- Note: This needs to be done in Supabase Dashboard as well
-- Go to Database > Replication and enable realtime for 'notifications' table

-- 7. Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO service_role;

-- 8. Create a function to test realtime (for debugging)
CREATE OR REPLACE FUNCTION public.test_realtime_notifications(test_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    notification_id uuid;
BEGIN
    -- Insert a test notification
    INSERT INTO public.notifications (user_id, type, title, body, data, status)
    VALUES (
        test_user_id,
        6, -- system_announcement
        'Realtime Test',
        'This is a test notification to verify realtime functionality',
        '{"test": true, "timestamp": "' || now()::text || '"}'::jsonb,
        0 -- unread
    )
    RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$;

-- 9. Create a function to clean up test notifications
CREATE OR REPLACE FUNCTION public.cleanup_test_notifications(test_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    deleted_count integer;
BEGIN
    -- Delete test notifications
    DELETE FROM public.notifications 
    WHERE user_id = test_user_id 
    AND title = 'Realtime Test'
    AND (data->>'test')::boolean = true;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$;

-- 10. Grant execute permissions on test functions
GRANT EXECUTE ON FUNCTION public.test_realtime_notifications(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_test_notifications(uuid) TO authenticated;

-- 11. Add a comment for documentation
COMMENT ON TABLE public.notifications IS 'User notifications with realtime support. Ensure realtime is enabled in Supabase Dashboard.';
COMMENT ON FUNCTION public.test_realtime_notifications(uuid) IS 'Test function to create a realtime notification for debugging';
COMMENT ON FUNCTION public.cleanup_test_notifications(uuid) IS 'Cleanup function to remove test notifications';