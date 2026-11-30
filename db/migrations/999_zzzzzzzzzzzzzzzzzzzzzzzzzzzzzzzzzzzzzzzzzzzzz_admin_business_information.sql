-- Platform admins and owners edit the same published menu; no impersonation.
CREATE FUNCTION public.can_edit_business_menu(p_business uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND (public.is_business_menu_owner(p_business) OR (public.is_platform_admin() AND EXISTS(SELECT 1 FROM public.businesses WHERE id=p_business AND active)))
$$;
REVOKE ALL ON FUNCTION public.can_edit_business_menu(uuid) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE OR REPLACE FUNCTION public.owner_business_menu(p_business uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.business_menus%rowtype; cur text;
BEGIN
 IF NOT public.can_edit_business_menu(p_business) THEN RAISE EXCEPTION 'Solo el propietario o un administrador de Kreyvi puede editar la carta' USING ERRCODE='42501'; END IF;
 SELECT * INTO m FROM public.business_menus WHERE business_id=p_business;
 SELECT coalesce(b.currency,'MXN') INTO cur FROM public.businesses b WHERE b.id=p_business;
 RETURN jsonb_build_object('version',coalesce(m.version,0),'currency',cur,'document',coalesce(m.document,'{"languages":["es"],"default_language":"es","published":false,"categories":[]}'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.save_business_menu(p_business uuid,p_version integer,p_document jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE current_version integer; next_version integer;
BEGIN
 IF NOT public.can_edit_business_menu(p_business) THEN RAISE EXCEPTION 'Solo el propietario o un administrador de Kreyvi puede editar la carta' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.businesses WHERE id=p_business FOR UPDATE;
 PERFORM 1 FROM public.business_members WHERE business_id=p_business AND user_id=auth.uid() AND role='owner' AND active FOR SHARE;
 -- Recheck after serializing against concurrent business changes.
 IF NOT public.can_edit_business_menu(p_business) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT version INTO current_version FROM public.business_menus WHERE business_id=p_business FOR UPDATE;
 IF p_version IS DISTINCT FROM coalesce(current_version,0) THEN RAISE EXCEPTION 'La carta cambió en otro dispositivo. Recarga antes de guardar'; END IF;
 PERFORM public.validate_business_menu(p_business,p_document);
 next_version:=coalesce(current_version,0)+1;
 INSERT INTO public.business_menus(business_id,document,version,updated_by) VALUES(p_business,p_document,next_version,auth.uid())
 ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=EXCLUDED.version,updated_at=now(),updated_by=auth.uid();
 RETURN jsonb_build_object('version',next_version,'document',p_document);
END $$;


CREATE TRIGGER audit_admin_business_action AFTER INSERT OR UPDATE OR DELETE ON public.business_menus FOR EACH ROW EXECUTE FUNCTION public.record_admin_business_action();
CREATE TRIGGER audit_admin_business_action AFTER INSERT OR UPDATE OR DELETE ON public.business_opening_hours FOR EACH ROW EXECUTE FUNCTION public.record_admin_business_action();
