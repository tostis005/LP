-- Persistent employee branch assignment, including the capture-time offline authorization.
ALTER TABLE public.business_members ADD COLUMN IF NOT EXISTS location_id uuid REFERENCES public.business_locations(id) ON DELETE SET NULL;
ALTER TABLE public.staff_access_events ADD COLUMN IF NOT EXISTS location_id uuid;
CREATE OR REPLACE FUNCTION public.validate_staff_location() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
BEGIN
 IF NEW.location_id IS NOT NULL AND (NEW.role<>'employee' OR NOT EXISTS(SELECT 1 FROM public.business_locations l WHERE l.id=NEW.location_id AND l.business_id=NEW.business_id)) THEN
  RAISE EXCEPTION 'La sucursal no pertenece al empleado';
 END IF;
 RETURN NEW;
END $fn$;
CREATE TRIGGER validate_staff_location BEFORE INSERT OR UPDATE OF location_id,role,business_id ON public.business_members FOR EACH ROW EXECUTE FUNCTION public.validate_staff_location();
REVOKE ALL ON FUNCTION public.validate_staff_location() FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.track_staff_access_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_now timestamptz:=clock_timestamp();
BEGIN
 IF TG_OP='DELETE' THEN
  UPDATE public.staff_access_events SET valid_until=v_now WHERE revision=OLD.offline_revision AND valid_until IS NULL;
  RETURN OLD;
 END IF;
 IF TG_OP='UPDATE' THEN
  IF NEW.active IS NOT DISTINCT FROM OLD.active AND NEW.role IS NOT DISTINCT FROM OLD.role AND NEW.location_id IS NOT DISTINCT FROM OLD.location_id THEN
   NEW.offline_revision:=OLD.offline_revision; NEW.access_changed_at:=OLD.access_changed_at; RETURN NEW;
  END IF;
 END IF;
 IF TG_OP='UPDATE' THEN
  UPDATE public.staff_access_events SET valid_until=v_now WHERE revision=OLD.offline_revision AND valid_until IS NULL;
 END IF;
 NEW.offline_revision:=gen_random_uuid(); NEW.access_changed_at:=v_now;
 INSERT INTO public.staff_access_events(business_id,user_id,active,role,changed_at,changed_by,revision,location_id)
 VALUES(NEW.business_id,NEW.user_id,NEW.active,NEW.role,NEW.access_changed_at,auth.uid(),NEW.offline_revision,NEW.location_id);
 RETURN NEW;
END $$;

CREATE FUNCTION public.set_staff_location(p_business uuid,p_user uuid,p_location uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_location IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.business_locations WHERE id=p_location AND business_id=p_business AND visible) THEN RAISE EXCEPTION 'Sucursal no disponible'; END IF;
 UPDATE public.business_members SET location_id=p_location WHERE business_id=p_business AND user_id=p_user AND role='employee';
 IF NOT FOUND THEN RAISE EXCEPTION 'Empleado no encontrado'; END IF;
END $fn$;
REVOKE ALL ON FUNCTION public.set_staff_location(uuid,uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_staff_location(uuid,uuid,uuid) TO authenticated;
CREATE FUNCTION public.business_staff_directory_with_location(p_business uuid)
RETURNS TABLE(user_id uuid,full_name text,email text,role text,active boolean,location_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
 SELECT d.user_id,d.full_name,d.email,d.role,d.active,m.location_id FROM public.business_staff_directory(p_business) d
 JOIN public.business_members m ON m.business_id=p_business AND m.user_id=d.user_id
$fn$;
REVOKE ALL ON FUNCTION public.business_staff_directory_with_location(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_staff_directory_with_location(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.assign_transaction_location() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE supplied text; assigned uuid;
BEGIN
 IF NEW.reversal_of IS NOT NULL THEN
  SELECT location_id INTO NEW.location_id FROM public.loyalty_transactions WHERE id=NEW.reversal_of;
 ELSE
  IF NEW.employee_id IS NOT NULL THEN
   IF NEW.offline_access_revision IS NOT NULL THEN
    SELECT location_id INTO assigned FROM public.staff_access_events WHERE revision=NEW.offline_access_revision AND business_id=NEW.business_id AND user_id=NEW.employee_id;
   ELSE
    SELECT location_id INTO assigned FROM public.business_members WHERE business_id=NEW.business_id AND user_id=NEW.employee_id AND active AND role='employee' FOR SHARE;
   END IF;
  END IF;
  supplied:=nullif(current_setting('kreyvi.operation_location',true),'');
  IF assigned IS NOT NULL THEN
   IF (NEW.location_id IS NOT NULL AND NEW.location_id<>assigned) OR (supplied IS NOT NULL AND supplied::uuid<>assigned) THEN RAISE EXCEPTION 'La operación debe registrarse en la sucursal asignada'; END IF;
   NEW.location_id:=assigned;
  ELSIF NEW.location_id IS NULL THEN
   IF supplied IS NOT NULL THEN NEW.location_id:=supplied::uuid;
   ELSIF (SELECT count(*) FROM public.business_locations WHERE business_id=NEW.business_id)=1 THEN SELECT id INTO NEW.location_id FROM public.business_locations WHERE business_id=NEW.business_id; END IF;
  END IF;
 END IF;
 IF NEW.location_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.business_locations WHERE id=NEW.location_id AND business_id=NEW.business_id) THEN RAISE EXCEPTION 'La ubicación no pertenece al negocio'; END IF;
 RETURN NEW;
END $fn$;
