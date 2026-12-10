-- Delegation reuses business_members, business_invitations and existing invite_staff.
-- A group link never confers access. All selected establishments require the
-- same invitation permission as a single establishment.
CREATE OR REPLACE FUNCTION public.business_group_invite_options(p_business uuid,p_role text)
RETURNS TABLE(id uuid,name text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid;
BEGIN
 IF p_role IS NULL OR p_role NOT IN ('manager','employee') OR NOT public.is_business_manager(p_business)
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_role='manager' AND NOT (public.is_business_owner(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'Solo el propietario puede invitar responsables'; END IF;
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business AND b.active;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no disponible'; END IF;
 RETURN QUERY SELECT b.id,b.name FROM public.businesses b
 WHERE b.active AND (b.id=v_root OR b.parent_business_id=v_root)
  AND public.is_business_manager(b.id)
  AND (p_role='employee' OR public.is_business_owner(b.id) OR public.is_platform_admin())
 ORDER BY b.name,b.id;
END $$;
REVOKE ALL ON FUNCTION public.business_group_invite_options(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_invite_options(uuid,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.invite_group_staff(p_business uuid,p_selected uuid[],p_email text,p_role text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_allowed uuid[]; v_target uuid; v_email text; v_total integer:=0;
BEGIN
 -- Serialize against group relinking through the platform admin RPC.
 PERFORM pg_advisory_xact_lock(71934211);
 SELECT array_agg(o.id) INTO v_allowed FROM public.business_group_invite_options(p_business,p_role) o;
 IF p_selected IS NULL OR cardinality(p_selected)=0 OR cardinality(p_selected)>100
 OR array_position(p_selected,NULL::uuid) IS NOT NULL OR v_allowed IS NULL OR NOT(p_selected <@ v_allowed)
 THEN RAISE EXCEPTION 'Selección de establecimientos no autorizada'; END IF;
 v_email:=lower(btrim(coalesce(p_email,'')));
 IF length(v_email)>254 OR v_email !~ '^[^ @]+@[^ @]+\.[^ @]+$' THEN RAISE EXCEPTION 'Correo no válido'; END IF;
 FOR v_target IN SELECT DISTINCT unnest(p_selected) ORDER BY 1 LOOP
  -- Do not silently reactivate, upgrade or replace existing accounts/invitations.
  IF EXISTS(SELECT 1 FROM public.business_members m JOIN auth.users u ON u.id=m.user_id
    WHERE m.business_id=v_target AND lower(u.email)=v_email) THEN
   RAISE EXCEPTION 'Ya existe un acceso en uno de los locales. Revísalo desde Empleados.';
  END IF;
  IF EXISTS(SELECT 1 FROM public.business_invitations i WHERE i.business_id=v_target AND lower(i.email)=v_email AND i.claimed_at IS NULL)
  THEN
   IF EXISTS(SELECT 1 FROM public.business_invitations i WHERE i.business_id=v_target AND lower(i.email)=v_email AND i.claimed_at IS NULL AND i.role<>p_role)
   THEN RAISE EXCEPTION 'Ya existe una invitación con otro tipo de acceso'; END IF;
   CONTINUE;
  END IF;
  PERFORM public.invite_staff(v_target,v_email,p_role);
  v_total:=v_total+1;
 END LOOP;
 RETURN v_total;
END $$;
REVOKE ALL ON FUNCTION public.invite_group_staff(uuid,uuid[],text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.invite_group_staff(uuid,uuid[],text,text) TO authenticated;
