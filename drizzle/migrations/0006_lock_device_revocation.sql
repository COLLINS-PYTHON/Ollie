CREATE OR REPLACE FUNCTION public.protect_device_revocation() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.revoked AND current_user IN ('authenticated','anon') THEN RAISE EXCEPTION 'Logged-out devices cannot be removed' USING ERRCODE='42501'; END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'INSERT' THEN NEW.revoked := COALESCE(NEW.revoked,false); RETURN NEW; END IF;
  IF OLD.revoked AND NOT NEW.revoked THEN RAISE EXCEPTION 'Logged-out devices cannot be restored' USING ERRCODE='42501'; END IF;
  IF OLD.device_key <> NEW.device_key OR OLD.account_id <> NEW.account_id THEN RAISE EXCEPTION 'Device identity cannot change' USING ERRCODE='42501'; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS protect_device_revocation ON public.devices;
CREATE TRIGGER protect_device_revocation BEFORE INSERT OR UPDATE OR DELETE ON public.devices FOR EACH ROW EXECUTE FUNCTION public.protect_device_revocation();

CREATE OR REPLACE FUNCTION public.select_daily_lesson(p_child_id uuid, p_day date, p_custom jsonb, p_device_key text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.devices WHERE account_id=auth.uid() AND device_key=p_device_key AND NOT revoked) THEN
  RAISE EXCEPTION 'This device was logged out' USING ERRCODE='42501';
 END IF;
 RETURN public.select_daily_lesson_core(p_child_id, p_day, p_custom);
END $function$;

ALTER FUNCTION public.select_daily_lesson(uuid, date, jsonb) RENAME TO select_daily_lesson_core;
REVOKE EXECUTE ON FUNCTION public.select_daily_lesson_core(uuid, date, jsonb) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.select_daily_lesson(uuid, date, jsonb, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.select_daily_lesson(uuid, date, jsonb, text) TO authenticated;