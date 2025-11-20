alter table "public"."push_notification_tokens" add column "device_brand" text;

alter table "public"."push_notification_tokens" add column "device_identifier" text;

alter table "public"."push_notification_tokens" add column "device_model" text;

alter table "public"."push_notification_tokens" add column "device_name" text;

alter table "public"."push_notification_tokens" add column "device_os_version" text;

alter table "public"."push_notification_tokens" add column "ip_address" text;

alter table "public"."push_notification_tokens" add column "is_app_in_foreground" boolean default false;

alter table "public"."push_notification_tokens" add column "last_active_at" timestamp with time zone default now();

alter table "public"."push_notification_tokens" add column "location_city" text;

alter table "public"."push_notification_tokens" add column "location_country" text;

CREATE INDEX idx_push_tokens_active ON public.push_notification_tokens USING btree (user_id, is_active);

CREATE INDEX idx_push_tokens_foreground ON public.push_notification_tokens USING btree (user_id, is_active, is_app_in_foreground);

CREATE INDEX idx_push_tokens_last_active ON public.push_notification_tokens USING btree (user_id, last_active_at DESC);

CREATE UNIQUE INDEX idx_push_tokens_token_unique ON public.push_notification_tokens USING btree (token);

CREATE INDEX idx_push_tokens_user_id ON public.push_notification_tokens USING btree (user_id);

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.cleanup_old_push_tokens()
 RETURNS void
 LANGUAGE plpgsql
AS $function$
BEGIN
    -- Deactivate tokens that haven't been active in 90 days
    UPDATE push_notification_tokens
    SET is_active = false
    WHERE is_active = true
    AND last_active_at < NOW() - INTERVAL '90 days';
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_push_token_timestamps()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = NOW();
  NEW.last_active_at = NOW();
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_push_token_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$
;

create or replace view "public"."user_active_devices" as  SELECT user_id,
    count(*) AS total_devices,
    count(*) FILTER (WHERE (is_active = true)) AS active_devices,
    count(*) FILTER (WHERE (is_app_in_foreground = true)) AS foreground_devices,
    max(last_active_at) AS last_device_activity
   FROM public.push_notification_tokens
  GROUP BY user_id;



  create policy "Users can delete their own tokens"
  on "public"."push_notification_tokens"
  as permissive
  for delete
  to public
using ((auth.uid() = user_id));



  create policy "Users can insert their own tokens"
  on "public"."push_notification_tokens"
  as permissive
  for insert
  to public
with check ((auth.uid() = user_id));



  create policy "Users can update their own tokens"
  on "public"."push_notification_tokens"
  as permissive
  for update
  to public
using ((auth.uid() = user_id));



  create policy "Users can view their own tokens"
  on "public"."push_notification_tokens"
  as permissive
  for select
  to public
using ((auth.uid() = user_id));


CREATE TRIGGER update_push_token_timestamps_trigger BEFORE UPDATE ON public.push_notification_tokens FOR EACH ROW EXECUTE FUNCTION public.update_push_token_timestamps();

CREATE TRIGGER update_push_token_updated_at_trigger BEFORE UPDATE ON public.push_notification_tokens FOR EACH ROW EXECUTE FUNCTION public.update_push_token_updated_at();


