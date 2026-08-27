-- Enable realtime delivery of push_notification_tokens changes so a device
-- whose session was remotely removed ("Logged In Devices") can sign itself
-- out immediately.

ALTER PUBLICATION supabase_realtime ADD TABLE public.push_notification_tokens;
