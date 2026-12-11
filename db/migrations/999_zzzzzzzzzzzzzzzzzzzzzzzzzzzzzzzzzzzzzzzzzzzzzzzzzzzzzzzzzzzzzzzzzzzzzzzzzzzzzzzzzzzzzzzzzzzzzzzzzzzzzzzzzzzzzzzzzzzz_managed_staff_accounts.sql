-- Internally managed staff accounts are separate from personal email identities.
CREATE FUNCTION public.provision_business_staff(p_business uuid,p_alias text,p_name text,p_role text,p_hash text,p_invitation uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE uid uuid; address text; pending public.business_invitations%ROWTYPE;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false)
 OR NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.active) THEN
  RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501';
 END IF;
 IF p_role IS NULL OR p_role NOT IN ('employee','manager') THEN RAISE EXCEPTION 'Tipo de acceso inválido'; END IF;
 IF p_role='manager' AND NOT coalesce(public.is_business_owner(p_business) OR public.is_platform_admin(),false) THEN
  RAISE EXCEPTION 'Solo el propietario o un administrador puede crear responsables' USING ERRCODE='42501';
 END IF;
 IF p_alias IS NULL OR p_alias !~ '^[a-z0-9][a-z0-9._-]{2,63}$' OR p_name IS NULL OR length(btrim(p_name)) NOT BETWEEN 2 AND 120 OR p_hash IS NULL OR p_hash !~ '^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$' THEN RAISE EXCEPTION 'Datos de cuenta inválidos'; END IF;
 address:=p_alias||'@equipo.kreyvi.invalid';
 IF p_invitation IS NOT NULL THEN
  SELECT * INTO pending FROM public.business_invitations i WHERE i.id=p_invitation AND i.business_id=p_business AND i.claimed_at IS NULL FOR UPDATE;
  IF NOT FOUND OR pending.role<>p_role THEN RAISE EXCEPTION 'Invitación no disponible'; END IF;
 END IF;
 INSERT INTO auth.users(email,password_hash,email_confirmed_at,raw_user_meta_data)
 VALUES(address,p_hash,now(),jsonb_build_object('full_name',btrim(p_name),'managed_staff_account',true,'managed_business_id',p_business))
 RETURNING id INTO uid;
 INSERT INTO public.business_members(business_id,user_id,role,active) VALUES(p_business,uid,p_role,true);
 IF p_invitation IS NOT NULL THEN DELETE FROM public.business_invitations WHERE id=p_invitation; END IF;
 RETURN jsonb_build_object('id',uid,'email',address,'name',btrim(p_name),'role',p_role,'active',true);
END $fn$;
REVOKE ALL ON FUNCTION public.provision_business_staff(uuid,text,text,text,text,uuid) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.provision_business_staff(uuid,text,text,text,text,uuid) TO authenticated;

CREATE FUNCTION public.reset_managed_business_staff(p_business uuid,p_user uuid,p_hash text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE member_role text;
BEGIN
 IF auth.uid() IS NULL OR p_user=auth.uid() OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT m.role INTO member_role FROM public.business_members m JOIN auth.users u ON u.id=m.user_id
 WHERE m.business_id=p_business AND m.user_id=p_user AND u.raw_user_meta_data->>'managed_staff_account'='true'
 AND u.raw_user_meta_data->>'managed_business_id'=p_business::text AND u.email LIKE '%@equipo.kreyvi.invalid';
 IF member_role IS NULL OR member_role='owner' OR (member_role='manager' AND NOT coalesce(public.is_business_owner(p_business) OR public.is_platform_admin(),false))
 OR EXISTS(SELECT 1 FROM public.business_members WHERE user_id=p_user AND business_id<>p_business)
 OR EXISTS(SELECT 1 FROM public.platform_admins WHERE user_id=p_user)
 OR EXISTS(SELECT 1 FROM public.crm_marketing_users WHERE user_id=p_user) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_hash IS NULL OR p_hash !~ '^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$' THEN RAISE EXCEPTION 'Contraseña inválida'; END IF;
 UPDATE auth.users SET password_hash=p_hash,updated_at=now() WHERE id=p_user;
 DELETE FROM auth.sessions WHERE user_id=p_user;
 DELETE FROM auth.email_tokens WHERE user_id=p_user;
END $fn$;
REVOKE ALL ON FUNCTION public.reset_managed_business_staff(uuid,uuid,text) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.reset_managed_business_staff(uuid,uuid,text) TO authenticated;

CREATE FUNCTION public.managed_staff_login_allowed(p_user uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
 SELECT coalesce((SELECT CASE WHEN u.raw_user_meta_data->>'managed_staff_account'='true'
 THEN EXISTS(SELECT 1 FROM public.business_members m JOIN public.businesses b ON b.id=m.business_id
 WHERE m.user_id=u.id AND m.business_id::text=u.raw_user_meta_data->>'managed_business_id' AND m.active AND b.active AND m.role IN ('employee','manager'))
 ELSE true END FROM auth.users u WHERE u.id=p_user),false)
$fn$;
REVOKE ALL ON FUNCTION public.managed_staff_login_allowed(uuid) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.managed_staff_login_allowed(uuid) TO lp_auth;

CREATE FUNCTION public.cancel_staff_invitation(p_business uuid,p_invitation uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 DELETE FROM public.business_invitations i WHERE i.id=p_invitation AND i.business_id=p_business AND i.claimed_at IS NULL
 AND (i.role='employee' OR (i.role='manager' AND (public.is_business_owner(p_business) OR public.is_platform_admin())));
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitación no disponible o sin permisos'; END IF;
END $fn$;
REVOKE ALL ON FUNCTION public.cancel_staff_invitation(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cancel_staff_invitation(uuid,uuid) TO authenticated;

CREATE FUNCTION public.revoke_managed_staff_sessions() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
BEGIN
 IF (TG_OP='DELETE' OR NOT NEW.active) AND EXISTS(SELECT 1 FROM auth.users u WHERE u.id=OLD.user_id AND u.raw_user_meta_data->>'managed_staff_account'='true' AND u.raw_user_meta_data->>'managed_business_id'=OLD.business_id::text) THEN
  DELETE FROM auth.sessions WHERE user_id=OLD.user_id;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $fn$;
REVOKE ALL ON FUNCTION public.revoke_managed_staff_sessions() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE TRIGGER revoke_managed_staff_sessions AFTER UPDATE OF active OR DELETE ON public.business_members FOR EACH ROW EXECUTE FUNCTION public.revoke_managed_staff_sessions();

-- Full internal identifiers are safe to display. Personal email addresses stay masked.
CREATE OR REPLACE FUNCTION public.business_staff_directory(p_business uuid)
RETURNS TABLE(user_id uuid,full_name text,email text,role text,active boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY SELECT m.user_id,p.full_name,
 CASE WHEN u.raw_user_meta_data->>'managed_staff_account'='true' AND u.email LIKE '%@equipo.kreyvi.invalid' THEN u.email
 ELSE (left(split_part(u.email,'@',1),2)||repeat('X',greatest(3,length(split_part(u.email,'@',1))-2))||'@'||left(split_part(u.email,'@',2),1)||repeat('X',greatest(3,length(split_part(u.email,'@',2))-1))) END::text,
 m.role,m.active FROM public.business_members m JOIN auth.users u ON u.id=m.user_id JOIN public.profiles p ON p.id=m.user_id
 WHERE m.business_id=p_business ORDER BY m.created_at;
END $$;
CREATE FUNCTION public.enforce_managed_staff_scope() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
BEGIN
 IF EXISTS(SELECT 1 FROM auth.users u WHERE u.id=NEW.user_id AND u.raw_user_meta_data->>'managed_staff_account'='true'
 AND (u.raw_user_meta_data->>'managed_business_id' IS DISTINCT FROM NEW.business_id::text OR NEW.role NOT IN ('employee','manager'))) THEN
 RAISE EXCEPTION 'La cuenta interna pertenece a otro ámbito' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $fn$;
REVOKE ALL ON FUNCTION public.enforce_managed_staff_scope() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE TRIGGER enforce_managed_staff_scope BEFORE INSERT OR UPDATE OF business_id,user_id,role ON public.business_members FOR EACH ROW EXECUTE FUNCTION public.enforce_managed_staff_scope();
