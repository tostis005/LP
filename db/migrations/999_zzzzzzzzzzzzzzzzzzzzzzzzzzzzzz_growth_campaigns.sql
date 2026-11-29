-- Complementary promotional campaigns. Private tables; only scoped functions are exposed.
ALTER TABLE public.business_offers ADD COLUMN IF NOT EXISTS growth_managed boolean NOT NULL DEFAULT false;
ALTER TABLE public.business_offers ADD COLUMN IF NOT EXISTS growth_attached boolean NOT NULL DEFAULT false;
CREATE TABLE public.growth_campaigns(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
 offer_id uuid NOT NULL UNIQUE REFERENCES public.business_offers(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('coupon','multiplier','wheel','scratch','surprise','birthday','referral','challenge')),
 title text NOT NULL CHECK(length(title) BETWEEN 3 AND 50), prize text NOT NULL CHECK(length(prize) BETWEEN 3 AND 120),
 starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL CHECK(ends_at>starts_at),
 disabled_at timestamptz, zone text NOT NULL, weekdays integer[] NOT NULL DEFAULT ARRAY[1,2,3,4,5,6,7],
 start_time time NOT NULL DEFAULT '00:00', end_time time NOT NULL DEFAULT '24:00',
 multiplier integer NOT NULL DEFAULT 2 CHECK(multiplier BETWEEN 2 AND 3),
 win_percent integer NOT NULL DEFAULT 50 CHECK(win_percent BETWEEN 1 AND 100),
 prize_options jsonb NOT NULL DEFAULT '[]'::jsonb,
 receipt_required boolean NOT NULL DEFAULT false,
 target integer NOT NULL DEFAULT 5 CHECK(target BETWEEN 1 AND 100),
 cap integer NOT NULL DEFAULT 100 CHECK(cap BETWEEN 1 AND 100000),
 validity_days integer NOT NULL DEFAULT 7 CHECK(validity_days BETWEEN 1 AND 90),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.loyalty_transactions ADD COLUMN IF NOT EXISTS growth_campaign_id uuid REFERENCES public.growth_campaigns(id) ON DELETE SET NULL;
CREATE INDEX growth_campaign_transactions_idx ON public.loyalty_transactions(growth_campaign_id) WHERE growth_campaign_id IS NOT NULL;
CREATE INDEX growth_campaign_business_idx ON public.growth_campaigns(business_id,starts_at,ends_at);
CREATE TABLE public.growth_entries(
 campaign_id uuid NOT NULL REFERENCES public.growth_campaigns(id) ON DELETE CASCADE, membership_id uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE,
 token uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(), won boolean NOT NULL,
 prize_index integer, prize_label text, created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL, redeemed_at timestamptz, redeemed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 PRIMARY KEY(campaign_id,membership_id)
);
CREATE INDEX growth_prize_inventory_idx ON public.growth_entries(campaign_id,prize_index) WHERE won;
CREATE TABLE public.growth_referral_codes(
 campaign_id uuid NOT NULL REFERENCES public.growth_campaigns(id) ON DELETE CASCADE, membership_id uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE,
 code uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(), PRIMARY KEY(campaign_id,membership_id)
);
CREATE TABLE public.growth_referrals(
 campaign_id uuid NOT NULL REFERENCES public.growth_campaigns(id) ON DELETE CASCADE, inviter uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE,
 invitee uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(campaign_id,invitee), CHECK(inviter<>invitee)
);
ALTER TABLE public.growth_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_referrals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.growth_campaigns,public.growth_entries,public.growth_referral_codes,public.growth_referrals FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.growth_progress(c public.growth_campaigns,m uuid) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT count(*)::int FROM public.loyalty_transactions t
 WHERE t.membership_id=m AND t.kind='earn' AND t.reversal_of IS NULL
 AND coalesce(t.captured_at,t.created_at)>=greatest(c.starts_at,c.created_at) AND coalesce(t.captured_at,t.created_at)<c.ends_at
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
$$;
CREATE FUNCTION public.growth_eligible(c public.growth_campaigns,m public.loyalty_memberships) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT c.business_id=m.business_id AND c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at AND
 (NOT c.receipt_required OR EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=c.offer_id AND r.customer_id=m.customer_id)) AND
 CASE c.kind
 WHEN 'birthday' THEN EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=m.customer_id AND
 EXISTS(SELECT 1 FROM generate_series(0,c.validity_days-1) AS d(n) WHERE to_char(p.birth_date,'MM-DD')=to_char((now() AT TIME ZONE c.zone)::date-d.n,'MM-DD')))
 WHEN 'challenge' THEN public.growth_progress(c,m.id)>=c.target
 WHEN 'referral' THEN EXISTS(SELECT 1 FROM public.growth_referrals r WHERE r.campaign_id=c.id AND (r.inviter=m.id OR r.invitee=m.id)
 AND EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.membership_id=r.invitee AND t.kind='earn'
 AND coalesce(t.captured_at,t.created_at)>=r.created_at AND coalesce(t.captured_at,t.created_at)<c.ends_at
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)))
 WHEN 'multiplier' THEN false ELSE true END
$$;
CREATE FUNCTION public.growth_manage(p_business uuid,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype; o uuid; k text; n text; v_prize text; z text; s timestamptz; e timestamptz; opts jsonb; opt jsonb; total integer:=0; i integer; linked boolean:=false;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_input->>'action'='stop' THEN
 UPDATE public.growth_campaigns SET disabled_at=coalesce(disabled_at,now()) WHERE id=(p_input->>'id')::uuid AND business_id=p_business;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no encontrada'; END IF;
 ELSIF p_input->>'action'='create' THEN
 k:=p_input->>'kind';n:=btrim(p_input->>'title');v_prize:=btrim(p_input->>'prize');z:=p_input->>'zone';
 opts:=coalesce(p_input->'prize_options','[]'::jsonb);
 IF jsonb_typeof(opts)<>'array' THEN RAISE EXCEPTION 'Premios incorrectos'; END IF;
 IF jsonb_array_length(opts)>0 THEN
  IF k NOT IN ('wheel','scratch','surprise') OR jsonb_array_length(opts)>8 THEN RAISE EXCEPTION 'Configura hasta 8 premios para el juego'; END IF;
  FOR opt IN SELECT value FROM jsonb_array_elements(opts) LOOP
   IF jsonb_typeof(opt)<>'object' OR coalesce(length(btrim(opt->>'label')),0) NOT BETWEEN 3 AND 120
    OR coalesce(opt->>'chance','') !~ '^[0-9]{1,3},'multiplier','wheel','scratch','surprise','birthday','referral','challenge') OR k IS NULL
 OR coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR coalesce(length(v_prize),0) NOT BETWEEN 3 AND 120
 OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) THEN RAISE EXCEPTION 'Revisa el tipo, título, premio y zona horaria'; END IF;
 s:=((p_input->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_input->>'end')::date+1)::timestamp AT TIME ZONE z);
 IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa la vigencia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(p_business::text),934);
 IF (SELECT count(*) FROM public.growth_campaigns WHERE business_id=p_business AND disabled_at IS NULL AND ends_at>now())>=30 THEN RAISE EXCEPTION 'Máximo 30 campañas activas'; END IF;
 IF nullif(p_input->>'offer_id','') IS NOT NULL THEN
  IF k NOT IN ('coupon','wheel','scratch','surprise') THEN RAISE EXCEPTION 'Incentivo no compatible'; END IF;
  SELECT id INTO o FROM public.business_offers WHERE id=(p_input->>'offer_id')::uuid AND business_id=p_business AND archived_at IS NULL AND NOT growth_managed AND NOT growth_attached FOR UPDATE;
  IF NOT FOUND OR EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=o) THEN RAISE EXCEPTION 'El incentivo requiere una campaña nueva sin entregas'; END IF;
  UPDATE public.business_offers SET growth_attached=true WHERE id=o;
  linked:=true;
 ELSE
  INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind,valid_from,valid_until,growth_managed)
  VALUES(p_business,auth.uid(),n,left(v_prize,120),'Consulta las condiciones y participa desde el detalle de tu tarjeta.','offer',(p_input->>'start')::date,(p_input->>'end')::date,true) RETURNING id INTO o;
 END IF;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,prize_options,receipt_required,target,cap,validity_days)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),CASE WHEN jsonb_array_length(opts)>0 THEN total ELSE coalesce((p_input->>'win_percent')::int,50) END,opts,linked,coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7)) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT id,kind,title,prize,prize_options,win_percent,receipt_required,starts_at,ends_at,disabled_at,zone,cap,created_at FROM public.growth_campaigns WHERE business_id=p_business ORDER BY created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid; opt jsonb; idx integer; selected_idx integer; selected_label text; draw numeric; cumulative integer:=0;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid();
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 IF p_action IN ('claim','invite') THEN
 SELECT * INTO c FROM public.growth_campaigns WHERE id=p_campaign AND business_id=m.business_id FOR UPDATE;
 IF NOT FOUND OR c.disabled_at IS NOT NULL OR now()<c.starts_at OR now()>=c.ends_at THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF p_action='invite' THEN
  IF c.kind<>'referral' THEN RAISE EXCEPTION 'Campaña incorrecta'; END IF;
  INSERT INTO public.growth_referral_codes(campaign_id,membership_id) VALUES(c.id,m.id) ON CONFLICT DO NOTHING;
  SELECT code INTO ref FROM public.growth_referral_codes WHERE campaign_id=c.id AND membership_id=m.id;
  RETURN jsonb_build_object('code',ref);
 END IF;
 SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id;
 IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF;
 IF NOT coalesce(public.growth_eligible(c,m),false) THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 IF (SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won)>=c.cap THEN RAISE EXCEPTION 'Premios agotados'; END IF;
 win:=c.kind NOT IN ('wheel','scratch','surprise'); selected_label:=CASE WHEN win THEN c.prize ELSE NULL END;
 IF c.kind IN ('wheel','scratch','surprise') THEN
  draw:=random()*100;
  IF jsonb_array_length(c.prize_options)>0 THEN
   FOR opt,idx IN SELECT value,(ordinality-1)::int FROM jsonb_array_elements(c.prize_options) WITH ORDINALITY LOOP
    cumulative:=cumulative+(opt->>'chance')::int;
    IF draw<cumulative THEN
     IF (SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won AND prize_index=idx)<(opt->>'stock')::int THEN
      win:=true;selected_idx:=idx;selected_label:=btrim(opt->>'label');
     END IF;
     EXIT;
    END IF;
   END LOOP;
  ELSE win:=draw<c.win_percent;IF win THEN selected_label:=c.prize; END IF;
  END IF;
 END IF;
 INSERT INTO public.growth_entries(campaign_id,membership_id,won,prize_index,prize_label,expires_at) VALUES(c.id,m.id,win,selected_idx,selected_label,now()+make_interval(days=>c.validity_days)) RETURNING * INTO g;
 RETURN to_jsonb(g)-'redeemed_by'-'membership_id';
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',c0.id,'offer_id',c0.offer_id,'kind',c0.kind,'title',c0.title,'prize',c0.prize,'target',c0.target,'prize_options',c0.prize_options,
 'progress',CASE WHEN c0.kind='challenge' THEN public.growth_progress(c0,m.id) ELSE 0 END,
 'eligible',public.growth_eligible(c0,m),'win_percent',c0.win_percent,'zone',c0.zone,'weekdays',c0.weekdays,'start_time',c0.start_time,'end_time',c0.end_time,'entry',CASE WHEN g0.token IS NULL THEN NULL ELSE to_jsonb(g0)-'redeemed_by'-'membership_id' END)
 ORDER BY c0.created_at DESC)
 FROM public.growth_campaigns c0 LEFT JOIN public.growth_entries g0 ON g0.campaign_id=c0.id AND g0.membership_id=m.id
 WHERE c0.business_id=m.business_id AND (NOT c0.receipt_required OR EXISTS(SELECT 1 FROM public.offer_receipts rr WHERE rr.offer_id=c0.offer_id AND rr.customer_id=m.customer_id) OR g0.token IS NOT NULL) AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_join(p_business uuid,p_code uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype;r public.growth_referral_codes%rowtype;m uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(p_business::text));
 IF EXISTS(SELECT 1 FROM public.loyalty_memberships WHERE business_id=p_business AND customer_id=auth.uid()) THEN
 RETURN public.join_program_with_notifications(p_business,true); END IF;
 SELECT * INTO r FROM public.growth_referral_codes WHERE code=p_code;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=r.campaign_id AND business_id=p_business AND kind='referral' AND disabled_at IS NULL AND now()>=starts_at AND now()<ends_at;
 m:=public.join_program_with_notifications(p_business,true);
 IF c.id IS NOT NULL AND r.membership_id<>m THEN
 INSERT INTO public.growth_referrals(campaign_id,inviter,invitee) VALUES(c.id,r.membership_id,m) ON CONFLICT DO NOTHING;
 END IF;
 RETURN m;
END $$;
CREATE FUNCTION public.growth_staff(p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.growth_entries%rowtype;c public.growth_campaigns%rowtype;
BEGIN
 SELECT * INTO g FROM public.growth_entries WHERE token=p_token FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=g.campaign_id;
 IF c.id IS NULL OR NOT coalesce(public.is_business_staff(c.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=c.business_id AND active) THEN RAISE EXCEPTION 'Cupón no disponible' USING ERRCODE='42501'; END IF;
 IF NOT g.won OR g.redeemed_at IS NOT NULL OR g.expires_at<=now() THEN RAISE EXCEPTION 'Cupón caducado o ya canjeado'; END IF;
 IF p_redeem THEN UPDATE public.growth_entries SET redeemed_at=now(),redeemed_by=auth.uid() WHERE token=p_token; END IF;
 RETURN jsonb_build_object('title',c.title,'prize',coalesce(g.prize_label,c.prize),'expires_at',g.expires_at,'redeemed',p_redeem);
END $$;
CREATE FUNCTION public.growth_report(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT c.id,c.title,c.kind,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.created_at>=now()-make_interval(days=>p_days)) AS participants,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won AND g.created_at>=now()-make_interval(days=>p_days)) AS prizes,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.redeemed_at>=now()-make_interval(days=>p_days)) AS redeemed,
 (SELECT count(*) FROM public.growth_referrals r WHERE r.campaign_id=c.id AND r.created_at>=now()-make_interval(days=>p_days)) AS referrals,
 (SELECT count(*) FROM public.loyalty_transactions t WHERE t.growth_campaign_id=c.id AND coalesce(t.captured_at,t.created_at)>=now()-make_interval(days=>p_days) AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)) AS boosted
 FROM public.growth_campaigns c WHERE c.business_id=p_business AND c.ends_at>=now()-make_interval(days=>p_days) ORDER BY c.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_deliver() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.offer_receipts(offer_id,customer_id)
 SELECT c.offer_id,m.customer_id FROM public.growth_campaigns c JOIN public.loyalty_memberships m ON m.business_id=c.business_id
 JOIN public.businesses b ON b.id=c.business_id AND b.active
 WHERE NOT c.receipt_required AND c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at
 AND (c.kind IN ('multiplier','referral','challenge') OR public.growth_eligible(c,m))
 AND EXISTS(SELECT 1 FROM public.marketing_consents x WHERE x.business_id=m.business_id AND x.customer_id=m.customer_id AND (x.opted_in OR x.push_opted_in OR x.whatsapp_opted_in))
 AND NOT EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=c.offer_id AND r.customer_id=m.customer_id)
 ORDER BY c.id,m.id LIMIT 500 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.growth_progress(public.growth_campaigns,uuid),public.growth_eligible(public.growth_campaigns,public.loyalty_memberships),public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer),public.growth_deliver() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.growth_deliver() TO lp_auth;
CREATE OR REPLACE FUNCTION public.apply_staff_award(p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype;
 v_delta integer; v_ref text; v_growth uuid; v_factor integer;
BEGIN
 SELECT * INTO v_m FROM public.loyalty_memberships WHERE card_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no encontrada'; END IF;
 PERFORM public.assert_staff_capture_access(v_m.business_id,auth.uid(),p_captured_at,p_revision);
 IF NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=v_m.business_id AND active)
 THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 SELECT * INTO v_p FROM public.loyalty_programs WHERE business_id=v_m.business_id;
 IF (v_p.require_purchase_amount OR v_p.type<>'stamps') AND coalesce(p_purchase_cents,0)<1 THEN RAISE EXCEPTION 'Indica el importe de la compra'; END IF;
 IF coalesce(p_purchase_cents,0)<0 OR p_purchase_cents>v_p.max_ticket_cents
 THEN RAISE EXCEPTION 'Importe de compra fuera del límite'; END IF;
 IF v_p.require_ticket_reference AND nullif(btrim(coalesce(p_ticket_ref,'')),'') IS NULL
 THEN RAISE EXCEPTION 'Indica la referencia del ticket'; END IF;
 IF v_p.type='stamps' THEN
  IF p_stamps IS NULL OR p_stamps<1 OR p_stamps>v_p.max_stamps_per_action THEN RAISE EXCEPTION 'Sellos fuera del límite'; END IF;
  v_delta:=p_stamps;
 ELSE
  IF p_purchase_cents<1 THEN RAISE EXCEPTION 'Indica un importe positivo'; END IF;
  v_delta:=CASE WHEN v_p.type='cashback'
   THEN floor(p_purchase_cents::numeric*v_p.cashback_bps/10000)::int
   ELSE floor(p_purchase_cents::numeric*v_p.points_per_euro/100)::int END;
  IF v_delta<1 THEN RAISE EXCEPTION 'Importe demasiado pequeño para generar saldo'; END IF;
 END IF;
 SELECT c.id,c.multiplier INTO v_growth,v_factor FROM public.growth_campaigns c
 WHERE c.business_id=v_m.business_id AND c.kind='multiplier'
 AND coalesce(p_captured_at,now())>=greatest(c.starts_at,c.created_at) AND coalesce(p_captured_at,now())<least(c.ends_at,coalesce(c.disabled_at,c.ends_at))
 AND extract(isodow FROM coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::int=ANY(c.weekdays)
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time>=c.start_time
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time<c.end_time
 ORDER BY c.multiplier DESC,c.created_at,c.id LIMIT 1;
 v_delta:=v_delta*coalesce(v_factor,1);
 v_ref:=nullif(left(btrim(coalesce(p_ticket_ref,'')),100),'');
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,captured_at,offline_access_revision,growth_campaign_id)
 VALUES(v_m.business_id,v_m.id,auth.uid(),'earn',v_delta,
   nullif(p_purchase_cents,0),v_ref,p_captured_at,p_revision,v_growth);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 RETURN v_m.balance+v_delta;
END $$;

REVOKE ALL ON FUNCTION public.apply_staff_award(uuid,integer,integer,text,timestamptz,uuid) FROM PUBLIC,anon,authenticated,lp_api;

 OR coalesce(opt->>'stock','') !~ '^[0-9]{1,6},'multiplier','wheel','scratch','surprise','birthday','referral','challenge') OR k IS NULL
 OR coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR coalesce(length(v_prize),0) NOT BETWEEN 3 AND 120
 OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) THEN RAISE EXCEPTION 'Revisa el tipo, título, premio y zona horaria'; END IF;
 s:=((p_input->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_input->>'end')::date+1)::timestamp AT TIME ZONE z);
 IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa la vigencia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(p_business::text),934);
 IF (SELECT count(*) FROM public.growth_campaigns WHERE business_id=p_business AND disabled_at IS NULL AND ends_at>now())>=30 THEN RAISE EXCEPTION 'Máximo 30 campañas activas'; END IF;
 INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind,valid_from,valid_until,growth_managed)
 VALUES(p_business,auth.uid(),n,left(v_prize,120),'Consulta las condiciones y participa desde el detalle de tu tarjeta.','offer',(p_input->>'start')::date,(p_input->>'end')::date,true) RETURNING id INTO o;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,target,cap,validity_days)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),coalesce((p_input->>'win_percent')::int,50),coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7)) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT id,kind,title,prize,starts_at,ends_at,disabled_at,zone,cap,created_at FROM public.growth_campaigns WHERE business_id=p_business ORDER BY created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid();
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 IF p_action IN ('claim','invite') THEN
 SELECT * INTO c FROM public.growth_campaigns WHERE id=p_campaign AND business_id=m.business_id FOR UPDATE;
 IF NOT FOUND OR c.disabled_at IS NOT NULL OR now()<c.starts_at OR now()>=c.ends_at THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF p_action='invite' THEN
  IF c.kind<>'referral' THEN RAISE EXCEPTION 'Campaña incorrecta'; END IF;
  INSERT INTO public.growth_referral_codes(campaign_id,membership_id) VALUES(c.id,m.id) ON CONFLICT DO NOTHING;
  SELECT code INTO ref FROM public.growth_referral_codes WHERE campaign_id=c.id AND membership_id=m.id;
  RETURN jsonb_build_object('code',ref);
 END IF;
 SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id;
 IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF;
 IF NOT coalesce(public.growth_eligible(c,m),false) THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 IF (SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won)>=c.cap THEN RAISE EXCEPTION 'Premios agotados'; END IF;
 win:=c.kind NOT IN ('wheel','scratch','surprise') OR random()*100<c.win_percent;
 INSERT INTO public.growth_entries(campaign_id,membership_id,won,expires_at) VALUES(c.id,m.id,win,now()+make_interval(days=>c.validity_days)) RETURNING * INTO g;
 RETURN to_jsonb(g)-'redeemed_by'-'membership_id';
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',c0.id,'kind',c0.kind,'title',c0.title,'prize',c0.prize,'target',c0.target,
 'progress',CASE WHEN c0.kind='challenge' THEN public.growth_progress(c0,m.id) ELSE 0 END,
 'eligible',public.growth_eligible(c0,m),'win_percent',c0.win_percent,'zone',c0.zone,'weekdays',c0.weekdays,'start_time',c0.start_time,'end_time',c0.end_time,'entry',CASE WHEN g0.token IS NULL THEN NULL ELSE to_jsonb(g0)-'redeemed_by'-'membership_id' END)
 ORDER BY c0.created_at DESC)
 FROM public.growth_campaigns c0 LEFT JOIN public.growth_entries g0 ON g0.campaign_id=c0.id AND g0.membership_id=m.id
 WHERE c0.business_id=m.business_id AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_join(p_business uuid,p_code uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype;r public.growth_referral_codes%rowtype;m uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(p_business::text));
 IF EXISTS(SELECT 1 FROM public.loyalty_memberships WHERE business_id=p_business AND customer_id=auth.uid()) THEN
 RETURN public.join_program_with_notifications(p_business,true); END IF;
 SELECT * INTO r FROM public.growth_referral_codes WHERE code=p_code;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=r.campaign_id AND business_id=p_business AND kind='referral' AND disabled_at IS NULL AND now()>=starts_at AND now()<ends_at;
 m:=public.join_program_with_notifications(p_business,true);
 IF c.id IS NOT NULL AND r.membership_id<>m THEN
 INSERT INTO public.growth_referrals(campaign_id,inviter,invitee) VALUES(c.id,r.membership_id,m) ON CONFLICT DO NOTHING;
 END IF;
 RETURN m;
END $$;
CREATE FUNCTION public.growth_staff(p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.growth_entries%rowtype;c public.growth_campaigns%rowtype;
BEGIN
 SELECT * INTO g FROM public.growth_entries WHERE token=p_token FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=g.campaign_id;
 IF c.id IS NULL OR NOT coalesce(public.is_business_staff(c.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=c.business_id AND active) THEN RAISE EXCEPTION 'Cupón no disponible' USING ERRCODE='42501'; END IF;
 IF NOT g.won OR g.redeemed_at IS NOT NULL OR g.expires_at<=now() THEN RAISE EXCEPTION 'Cupón caducado o ya canjeado'; END IF;
 IF p_redeem THEN UPDATE public.growth_entries SET redeemed_at=now(),redeemed_by=auth.uid() WHERE token=p_token; END IF;
 RETURN jsonb_build_object('title',c.title,'prize',c.prize,'expires_at',g.expires_at,'redeemed',p_redeem);
END $$;
CREATE FUNCTION public.growth_report(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT c.id,c.title,c.kind,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.created_at>=now()-make_interval(days=>p_days)) AS participants,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won AND g.created_at>=now()-make_interval(days=>p_days)) AS prizes,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.redeemed_at>=now()-make_interval(days=>p_days)) AS redeemed,
 (SELECT count(*) FROM public.growth_referrals r WHERE r.campaign_id=c.id AND r.created_at>=now()-make_interval(days=>p_days)) AS referrals,
 (SELECT count(*) FROM public.loyalty_transactions t WHERE t.growth_campaign_id=c.id AND coalesce(t.captured_at,t.created_at)>=now()-make_interval(days=>p_days) AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)) AS boosted
 FROM public.growth_campaigns c WHERE c.business_id=p_business AND c.ends_at>=now()-make_interval(days=>p_days) ORDER BY c.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_deliver() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.offer_receipts(offer_id,customer_id)
 SELECT c.offer_id,m.customer_id FROM public.growth_campaigns c JOIN public.loyalty_memberships m ON m.business_id=c.business_id
 JOIN public.businesses b ON b.id=c.business_id AND b.active
 WHERE c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at
 AND (c.kind IN ('multiplier','referral','challenge') OR public.growth_eligible(c,m))
 AND EXISTS(SELECT 1 FROM public.marketing_consents x WHERE x.business_id=m.business_id AND x.customer_id=m.customer_id AND (x.opted_in OR x.push_opted_in OR x.whatsapp_opted_in))
 AND NOT EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=c.offer_id AND r.customer_id=m.customer_id)
 ORDER BY c.id,m.id LIMIT 500 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.growth_progress(public.growth_campaigns,uuid),public.growth_eligible(public.growth_campaigns,public.loyalty_memberships),public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer),public.growth_deliver() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.growth_deliver() TO lp_auth;
CREATE OR REPLACE FUNCTION public.apply_staff_award(p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype;
 v_delta integer; v_ref text; v_growth uuid; v_factor integer;
BEGIN
 SELECT * INTO v_m FROM public.loyalty_memberships WHERE card_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no encontrada'; END IF;
 PERFORM public.assert_staff_capture_access(v_m.business_id,auth.uid(),p_captured_at,p_revision);
 IF NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=v_m.business_id AND active)
 THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 SELECT * INTO v_p FROM public.loyalty_programs WHERE business_id=v_m.business_id;
 IF (v_p.require_purchase_amount OR v_p.type<>'stamps') AND coalesce(p_purchase_cents,0)<1 THEN RAISE EXCEPTION 'Indica el importe de la compra'; END IF;
 IF coalesce(p_purchase_cents,0)<0 OR p_purchase_cents>v_p.max_ticket_cents
 THEN RAISE EXCEPTION 'Importe de compra fuera del límite'; END IF;
 IF v_p.require_ticket_reference AND nullif(btrim(coalesce(p_ticket_ref,'')),'') IS NULL
 THEN RAISE EXCEPTION 'Indica la referencia del ticket'; END IF;
 IF v_p.type='stamps' THEN
  IF p_stamps IS NULL OR p_stamps<1 OR p_stamps>v_p.max_stamps_per_action THEN RAISE EXCEPTION 'Sellos fuera del límite'; END IF;
  v_delta:=p_stamps;
 ELSE
  IF p_purchase_cents<1 THEN RAISE EXCEPTION 'Indica un importe positivo'; END IF;
  v_delta:=CASE WHEN v_p.type='cashback'
   THEN floor(p_purchase_cents::numeric*v_p.cashback_bps/10000)::int
   ELSE floor(p_purchase_cents::numeric*v_p.points_per_euro/100)::int END;
  IF v_delta<1 THEN RAISE EXCEPTION 'Importe demasiado pequeño para generar saldo'; END IF;
 END IF;
 SELECT c.id,c.multiplier INTO v_growth,v_factor FROM public.growth_campaigns c
 WHERE c.business_id=v_m.business_id AND c.kind='multiplier'
 AND coalesce(p_captured_at,now())>=greatest(c.starts_at,c.created_at) AND coalesce(p_captured_at,now())<least(c.ends_at,coalesce(c.disabled_at,c.ends_at))
 AND extract(isodow FROM coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::int=ANY(c.weekdays)
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time>=c.start_time
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time<c.end_time
 ORDER BY c.multiplier DESC,c.created_at,c.id LIMIT 1;
 v_delta:=v_delta*coalesce(v_factor,1);
 v_ref:=nullif(left(btrim(coalesce(p_ticket_ref,'')),100),'');
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,captured_at,offline_access_revision,growth_campaign_id)
 VALUES(v_m.business_id,v_m.id,auth.uid(),'earn',v_delta,
   nullif(p_purchase_cents,0),v_ref,p_captured_at,p_revision,v_growth);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 RETURN v_m.balance+v_delta;
END $$;

REVOKE ALL ON FUNCTION public.apply_staff_award(uuid,integer,integer,text,timestamptz,uuid) FROM PUBLIC,anon,authenticated,lp_api;

 THEN RAISE EXCEPTION 'Revisa cada premio, probabilidad y unidades'; END IF;
   IF (opt->>'chance')::int NOT BETWEEN 1 AND 100 OR (opt->>'stock')::int NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Probabilidad o unidades incorrectas'; END IF;
   total:=total+(opt->>'chance')::int;
  END LOOP;
  IF total>100 THEN RAISE EXCEPTION 'Las probabilidades no pueden superar el 100%'; END IF;
  IF (SELECT count(DISTINCT lower(btrim(value->>'label'))) FROM jsonb_array_elements(opts))<>jsonb_array_length(opts) THEN RAISE EXCEPTION 'Usa nombres diferentes para cada premio'; END IF;
  v_prize:='Premios del juego';
 END IF;
 IF k NOT IN ('coupon','multiplier','wheel','scratch','surprise','birthday','referral','challenge') OR k IS NULL
 OR coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR coalesce(length(v_prize),0) NOT BETWEEN 3 AND 120
 OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) THEN RAISE EXCEPTION 'Revisa el tipo, título, premio y zona horaria'; END IF;
 s:=((p_input->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_input->>'end')::date+1)::timestamp AT TIME ZONE z);
 IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa la vigencia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(p_business::text),934);
 IF (SELECT count(*) FROM public.growth_campaigns WHERE business_id=p_business AND disabled_at IS NULL AND ends_at>now())>=30 THEN RAISE EXCEPTION 'Máximo 30 campañas activas'; END IF;
 INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind,valid_from,valid_until,growth_managed)
 VALUES(p_business,auth.uid(),n,left(v_prize,120),'Consulta las condiciones y participa desde el detalle de tu tarjeta.','offer',(p_input->>'start')::date,(p_input->>'end')::date,true) RETURNING id INTO o;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,target,cap,validity_days)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),coalesce((p_input->>'win_percent')::int,50),coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7)) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT id,kind,title,prize,starts_at,ends_at,disabled_at,zone,cap,created_at FROM public.growth_campaigns WHERE business_id=p_business ORDER BY created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid();
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 IF p_action IN ('claim','invite') THEN
 SELECT * INTO c FROM public.growth_campaigns WHERE id=p_campaign AND business_id=m.business_id FOR UPDATE;
 IF NOT FOUND OR c.disabled_at IS NOT NULL OR now()<c.starts_at OR now()>=c.ends_at THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF p_action='invite' THEN
  IF c.kind<>'referral' THEN RAISE EXCEPTION 'Campaña incorrecta'; END IF;
  INSERT INTO public.growth_referral_codes(campaign_id,membership_id) VALUES(c.id,m.id) ON CONFLICT DO NOTHING;
  SELECT code INTO ref FROM public.growth_referral_codes WHERE campaign_id=c.id AND membership_id=m.id;
  RETURN jsonb_build_object('code',ref);
 END IF;
 SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id;
 IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF;
 IF NOT coalesce(public.growth_eligible(c,m),false) THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 IF (SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won)>=c.cap THEN RAISE EXCEPTION 'Premios agotados'; END IF;
 win:=c.kind NOT IN ('wheel','scratch','surprise') OR random()*100<c.win_percent;
 INSERT INTO public.growth_entries(campaign_id,membership_id,won,expires_at) VALUES(c.id,m.id,win,now()+make_interval(days=>c.validity_days)) RETURNING * INTO g;
 RETURN to_jsonb(g)-'redeemed_by'-'membership_id';
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',c0.id,'kind',c0.kind,'title',c0.title,'prize',c0.prize,'target',c0.target,
 'progress',CASE WHEN c0.kind='challenge' THEN public.growth_progress(c0,m.id) ELSE 0 END,
 'eligible',public.growth_eligible(c0,m),'win_percent',c0.win_percent,'zone',c0.zone,'weekdays',c0.weekdays,'start_time',c0.start_time,'end_time',c0.end_time,'entry',CASE WHEN g0.token IS NULL THEN NULL ELSE to_jsonb(g0)-'redeemed_by'-'membership_id' END)
 ORDER BY c0.created_at DESC)
 FROM public.growth_campaigns c0 LEFT JOIN public.growth_entries g0 ON g0.campaign_id=c0.id AND g0.membership_id=m.id
 WHERE c0.business_id=m.business_id AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_join(p_business uuid,p_code uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype;r public.growth_referral_codes%rowtype;m uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(p_business::text));
 IF EXISTS(SELECT 1 FROM public.loyalty_memberships WHERE business_id=p_business AND customer_id=auth.uid()) THEN
 RETURN public.join_program_with_notifications(p_business,true); END IF;
 SELECT * INTO r FROM public.growth_referral_codes WHERE code=p_code;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=r.campaign_id AND business_id=p_business AND kind='referral' AND disabled_at IS NULL AND now()>=starts_at AND now()<ends_at;
 m:=public.join_program_with_notifications(p_business,true);
 IF c.id IS NOT NULL AND r.membership_id<>m THEN
 INSERT INTO public.growth_referrals(campaign_id,inviter,invitee) VALUES(c.id,r.membership_id,m) ON CONFLICT DO NOTHING;
 END IF;
 RETURN m;
END $$;
CREATE FUNCTION public.growth_staff(p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.growth_entries%rowtype;c public.growth_campaigns%rowtype;
BEGIN
 SELECT * INTO g FROM public.growth_entries WHERE token=p_token FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=g.campaign_id;
 IF c.id IS NULL OR NOT coalesce(public.is_business_staff(c.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=c.business_id AND active) THEN RAISE EXCEPTION 'Cupón no disponible' USING ERRCODE='42501'; END IF;
 IF NOT g.won OR g.redeemed_at IS NOT NULL OR g.expires_at<=now() THEN RAISE EXCEPTION 'Cupón caducado o ya canjeado'; END IF;
 IF p_redeem THEN UPDATE public.growth_entries SET redeemed_at=now(),redeemed_by=auth.uid() WHERE token=p_token; END IF;
 RETURN jsonb_build_object('title',c.title,'prize',c.prize,'expires_at',g.expires_at,'redeemed',p_redeem);
END $$;
CREATE FUNCTION public.growth_report(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT c.id,c.title,c.kind,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.created_at>=now()-make_interval(days=>p_days)) AS participants,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won AND g.created_at>=now()-make_interval(days=>p_days)) AS prizes,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.redeemed_at>=now()-make_interval(days=>p_days)) AS redeemed,
 (SELECT count(*) FROM public.growth_referrals r WHERE r.campaign_id=c.id AND r.created_at>=now()-make_interval(days=>p_days)) AS referrals,
 (SELECT count(*) FROM public.loyalty_transactions t WHERE t.growth_campaign_id=c.id AND coalesce(t.captured_at,t.created_at)>=now()-make_interval(days=>p_days) AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)) AS boosted
 FROM public.growth_campaigns c WHERE c.business_id=p_business AND c.ends_at>=now()-make_interval(days=>p_days) ORDER BY c.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.growth_deliver() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.offer_receipts(offer_id,customer_id)
 SELECT c.offer_id,m.customer_id FROM public.growth_campaigns c JOIN public.loyalty_memberships m ON m.business_id=c.business_id
 JOIN public.businesses b ON b.id=c.business_id AND b.active
 WHERE c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at
 AND (c.kind IN ('multiplier','referral','challenge') OR public.growth_eligible(c,m))
 AND EXISTS(SELECT 1 FROM public.marketing_consents x WHERE x.business_id=m.business_id AND x.customer_id=m.customer_id AND (x.opted_in OR x.push_opted_in OR x.whatsapp_opted_in))
 AND NOT EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=c.offer_id AND r.customer_id=m.customer_id)
 ORDER BY c.id,m.id LIMIT 500 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.growth_progress(public.growth_campaigns,uuid),public.growth_eligible(public.growth_campaigns,public.loyalty_memberships),public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer),public.growth_deliver() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.growth_manage(uuid,jsonb),public.growth_customer(uuid,text,uuid),public.growth_join(uuid,uuid),public.growth_staff(uuid,boolean),public.growth_report(uuid,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.growth_deliver() TO lp_auth;
CREATE OR REPLACE FUNCTION public.apply_staff_award(p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype;
 v_delta integer; v_ref text; v_growth uuid; v_factor integer;
BEGIN
 SELECT * INTO v_m FROM public.loyalty_memberships WHERE card_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no encontrada'; END IF;
 PERFORM public.assert_staff_capture_access(v_m.business_id,auth.uid(),p_captured_at,p_revision);
 IF NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=v_m.business_id AND active)
 THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 SELECT * INTO v_p FROM public.loyalty_programs WHERE business_id=v_m.business_id;
 IF (v_p.require_purchase_amount OR v_p.type<>'stamps') AND coalesce(p_purchase_cents,0)<1 THEN RAISE EXCEPTION 'Indica el importe de la compra'; END IF;
 IF coalesce(p_purchase_cents,0)<0 OR p_purchase_cents>v_p.max_ticket_cents
 THEN RAISE EXCEPTION 'Importe de compra fuera del límite'; END IF;
 IF v_p.require_ticket_reference AND nullif(btrim(coalesce(p_ticket_ref,'')),'') IS NULL
 THEN RAISE EXCEPTION 'Indica la referencia del ticket'; END IF;
 IF v_p.type='stamps' THEN
  IF p_stamps IS NULL OR p_stamps<1 OR p_stamps>v_p.max_stamps_per_action THEN RAISE EXCEPTION 'Sellos fuera del límite'; END IF;
  v_delta:=p_stamps;
 ELSE
  IF p_purchase_cents<1 THEN RAISE EXCEPTION 'Indica un importe positivo'; END IF;
  v_delta:=CASE WHEN v_p.type='cashback'
   THEN floor(p_purchase_cents::numeric*v_p.cashback_bps/10000)::int
   ELSE floor(p_purchase_cents::numeric*v_p.points_per_euro/100)::int END;
  IF v_delta<1 THEN RAISE EXCEPTION 'Importe demasiado pequeño para generar saldo'; END IF;
 END IF;
 SELECT c.id,c.multiplier INTO v_growth,v_factor FROM public.growth_campaigns c
 WHERE c.business_id=v_m.business_id AND c.kind='multiplier'
 AND coalesce(p_captured_at,now())>=greatest(c.starts_at,c.created_at) AND coalesce(p_captured_at,now())<least(c.ends_at,coalesce(c.disabled_at,c.ends_at))
 AND extract(isodow FROM coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::int=ANY(c.weekdays)
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time>=c.start_time
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time<c.end_time
 ORDER BY c.multiplier DESC,c.created_at,c.id LIMIT 1;
 v_delta:=v_delta*coalesce(v_factor,1);
 v_ref:=nullif(left(btrim(coalesce(p_ticket_ref,'')),100),'');
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,captured_at,offline_access_revision,growth_campaign_id)
 VALUES(v_m.business_id,v_m.id,auth.uid(),'earn',v_delta,
   nullif(p_purchase_cents,0),v_ref,p_captured_at,p_revision,v_growth);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 RETURN v_m.balance+v_delta;
END $$;

REVOKE ALL ON FUNCTION public.apply_staff_award(uuid,integer,integer,text,timestamptz,uuid) FROM PUBLIC,anon,authenticated,lp_api;

