-- Optional profile details and an installation incentive scoped to the original registration business.
DROP TRIGGER IF EXISTS profile_birth_date_required ON public.profiles;
CREATE TABLE public.install_stamp_promotions (
 business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.install_stamp_observations (
 customer_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
 membership_id uuid REFERENCES public.loyalty_memberships(id) ON DELETE SET NULL,
 eligible boolean NOT NULL,
 observed_at timestamptz NOT NULL DEFAULT now(),
 granted_transaction uuid UNIQUE REFERENCES public.loyalty_transactions(id) ON DELETE SET NULL,
 granted_at timestamptz
);
ALTER TABLE public.install_stamp_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.install_stamp_observations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.install_stamp_promotions,public.install_stamp_observations FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE FUNCTION public.registration_origin_business(p_slug text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT id FROM public.businesses WHERE slug=p_slug AND active LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.registration_origin_business(text) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.registration_origin_business(text) TO lp_auth;
CREATE FUNCTION public.admin_install_stamp_promotion(p_business uuid,p_enabled boolean DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE supported boolean; enabled_now boolean; n integer;
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT EXISTS(SELECT 1 FROM public.loyalty_programs WHERE business_id=p_business AND type='stamps') INTO supported;
 IF p_enabled IS NOT NULL THEN
  IF p_enabled AND NOT supported THEN RAISE EXCEPTION 'La promoción requiere una tarjeta de sellos'; END IF;
  INSERT INTO public.install_stamp_promotions(business_id,enabled) VALUES(p_business,p_enabled)
  ON CONFLICT(business_id) DO UPDATE SET enabled=EXCLUDED.enabled,updated_at=now();
 END IF;
 SELECT enabled INTO enabled_now FROM public.install_stamp_promotions WHERE business_id=p_business;
 SELECT count(*)::integer INTO n FROM public.install_stamp_observations WHERE business_id=p_business AND granted_at IS NOT NULL;
 RETURN jsonb_build_object('enabled',coalesce(enabled_now,false),'supported',supported,'granted',n);
END $$;
REVOKE ALL ON FUNCTION public.admin_install_stamp_promotion(uuid,boolean) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.admin_install_stamp_promotion(uuid,boolean) TO authenticated;
CREATE FUNCTION public.customer_install_stamp(p_observed boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE v_user uuid:=auth.uid(); u auth.users%ROWTYPE; b public.businesses%ROWTYPE; m public.loyalty_memberships%ROWTYPE; observed public.install_stamp_observations%ROWTYPE; eligible_now boolean; tx uuid;
BEGIN
 IF v_user IS NULL THEN RAISE EXCEPTION 'Inicia sesión' USING ERRCODE='42501'; END IF;
 IF public.is_platform_admin() OR public.crm_is_marketing() OR EXISTS(SELECT 1 FROM public.business_members WHERE user_id=v_user AND active) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO u FROM auth.users WHERE id=v_user FOR UPDATE;
 IF NOT FOUND OR NOT (coalesce(u.raw_user_meta_data->>'registration_origin_business','') ~ '^[a-f0-9-]{36} THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO b FROM public.businesses WHERE id=(u.raw_user_meta_data->>'registration_origin_business')::uuid AND active;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE business_id=b.id AND customer_id=v_user FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO observed FROM public.install_stamp_observations WHERE customer_id=v_user;
 IF NOT FOUND THEN
  SELECT EXISTS(SELECT 1 FROM public.install_stamp_promotions s JOIN public.loyalty_programs p ON p.business_id=s.business_id WHERE s.business_id=b.id AND s.enabled AND p.type='stamps') INTO eligible_now;
  IF NOT p_observed THEN RETURN jsonb_build_object('status',CASE WHEN eligible_now THEN 'available' ELSE 'none' END,'business',b.name); END IF;
  INSERT INTO public.install_stamp_observations(customer_id,business_id,membership_id,eligible) VALUES(v_user,b.id,m.id,eligible_now) RETURNING * INTO observed;
 END IF;
 IF NOT observed.eligible OR observed.business_id<>b.id OR observed.membership_id IS DISTINCT FROM m.id THEN RETURN jsonb_build_object('status','none'); END IF;
 IF observed.granted_at IS NOT NULL THEN RETURN jsonb_build_object('status','already','business',b.name); END IF;
 IF u.email_confirmed_at IS NULL THEN RETURN jsonb_build_object('status','pending','business',b.name); END IF;
 IF NOT EXISTS(SELECT 1 FROM public.loyalty_programs WHERE business_id=b.id AND type='stamps') THEN RETURN jsonb_build_object('status','none'); END IF;
 -- Browser display-mode is not cryptographic attestation; verification and one permanent grant per account limit abuse.
 INSERT INTO public.loyalty_transactions(business_id,membership_id,kind,amount_delta) VALUES(b.id,m.id,'bonus',1) RETURNING id INTO tx;
 UPDATE public.loyalty_memberships SET balance=balance+1,total_earned=total_earned+1 WHERE id=m.id;
 UPDATE public.install_stamp_observations SET granted_transaction=tx,granted_at=now() WHERE customer_id=v_user;
 RETURN jsonb_build_object('status','granted','business',b.name);
END $$;
REVOKE ALL ON FUNCTION public.customer_install_stamp(boolean) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.customer_install_stamp(boolean) TO authenticated;
) THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO b FROM public.businesses WHERE id=(u.raw_user_meta_data->>'registration_origin_business')::uuid AND active;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE business_id=b.id AND customer_id=v_user FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('status','none'); END IF;
 SELECT * INTO observed FROM public.install_stamp_observations WHERE customer_id=v_user;
 IF NOT FOUND THEN
  SELECT EXISTS(SELECT 1 FROM public.install_stamp_promotions s JOIN public.loyalty_programs p ON p.business_id=s.business_id WHERE s.business_id=b.id AND s.enabled AND p.type='stamps') INTO eligible_now;
  IF NOT p_observed THEN RETURN jsonb_build_object('status',CASE WHEN eligible_now THEN 'available' ELSE 'none' END,'business',b.name); END IF;
  INSERT INTO public.install_stamp_observations(customer_id,business_id,membership_id,eligible) VALUES(v_user,b.id,m.id,eligible_now) RETURNING * INTO observed;
 END IF;
 IF NOT observed.eligible OR observed.business_id<>b.id OR observed.membership_id IS DISTINCT FROM m.id THEN RETURN jsonb_build_object('status','none'); END IF;
 IF observed.granted_at IS NOT NULL THEN RETURN jsonb_build_object('status','already','business',b.name); END IF;
 IF u.email_confirmed_at IS NULL THEN RETURN jsonb_build_object('status','pending','business',b.name); END IF;
 IF NOT EXISTS(SELECT 1 FROM public.loyalty_programs WHERE business_id=b.id AND type='stamps') THEN RETURN jsonb_build_object('status','none'); END IF;
 -- Browser display-mode is not cryptographic attestation; verification and one permanent grant per account limit abuse.
 INSERT INTO public.loyalty_transactions(business_id,membership_id,kind,amount_delta) VALUES(b.id,m.id,'bonus',1) RETURNING id INTO tx;
 UPDATE public.loyalty_memberships SET balance=balance+1,total_earned=total_earned+1 WHERE id=m.id;
 UPDATE public.install_stamp_observations SET granted_transaction=tx,granted_at=now() WHERE customer_id=v_user;
 RETURN jsonb_build_object('status','granted','business',b.name);
END $$;
REVOKE ALL ON FUNCTION public.customer_install_stamp(boolean) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.customer_install_stamp(boolean) TO authenticated;

-- Preserve an explicit opt-out when a new account joins a card before verification.
CREATE FUNCTION public.initialize_pending_no_marketing() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF NEW.raw_user_meta_data->>'customer_pending_verification'='true' AND NEW.raw_user_meta_data->>'card_notifications_opt_in'='false' THEN
  INSERT INTO public.marketing_consents(customer_id,business_id,opted_in,push_opted_in,whatsapp_opted_in,global_business_opt_in)
  VALUES(NEW.id,NULL,false,false,false,false)
  ON CONFLICT(customer_id) WHERE business_id IS NULL DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.initialize_pending_no_marketing() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE TRIGGER zzzz_pending_signup_marketing AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.initialize_pending_no_marketing();
