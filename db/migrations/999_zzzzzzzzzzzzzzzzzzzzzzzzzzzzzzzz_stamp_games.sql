-- Stamp-triggered experiences use the very same growth campaigns, entries and coupon scanner.
-- Ordinary campaigns keep threshold_total=0; a game on a stamp gets one entry per earned threshold.
ALTER TABLE public.growth_campaigns ALTER COLUMN offer_id DROP NOT NULL;
ALTER TABLE public.growth_entries ADD COLUMN threshold_total integer NOT NULL DEFAULT 0 CHECK(threshold_total>=0);
ALTER TABLE public.growth_entries DROP CONSTRAINT growth_entries_pkey;
ALTER TABLE public.growth_entries ADD PRIMARY KEY(campaign_id,membership_id,threshold_total);
ALTER TABLE public.stamp_milestone_rules ALTER COLUMN reward_option_id DROP NOT NULL;
ALTER TABLE public.stamp_milestone_rules ADD COLUMN game_campaign_id uuid REFERENCES public.growth_campaigns(id) ON DELETE RESTRICT;
ALTER TABLE public.stamp_milestone_rules ADD CHECK((reward_option_id IS NOT NULL) <> (game_campaign_id IS NOT NULL));
ALTER TABLE public.stamp_milestone_rules DROP CONSTRAINT stamp_milestone_rules_position_check;
ALTER TABLE public.stamp_milestone_rules DROP CONSTRAINT stamp_milestone_rules_check;
ALTER TABLE public.stamp_milestone_rules ADD CHECK(position BETWEEN 1 AND 30);
ALTER TABLE public.stamp_milestone_rules ADD CHECK(position<=cycle_size AND (game_campaign_id IS NOT NULL OR position<cycle_size));
CREATE INDEX stamp_milestone_game_idx ON public.stamp_milestone_rules(game_campaign_id) WHERE game_campaign_id IS NOT NULL;

CREATE FUNCTION public.stamp_game_label(p_kind text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE p_kind WHEN 'wheel' THEN 'Ruleta' WHEN 'scratch' THEN 'Rasca y gana' WHEN 'surprise' THEN 'Regalo sorpresa' END
$$;
REVOKE ALL ON FUNCTION public.stamp_game_label(text) FROM PUBLIC,anon,authenticated,lp_api;


CREATE FUNCTION public.growth_normalize_game_prizes(p_business uuid,opts jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE opt jsonb;total integer:=0;normalized jsonb:='[]'::jsonb;opt_kind text;opt_units integer;
BEGIN
 IF jsonb_typeof(opts) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Premios incorrectos'; END IF;
 IF jsonb_array_length(opts) NOT BETWEEN 1 AND 8 THEN RAISE EXCEPTION 'Configura entre 1 y 8 premios para el juego'; END IF;
  FOR opt IN SELECT value FROM jsonb_array_elements(opts) LOOP
   IF jsonb_typeof(opt)<>'object'
    OR coalesce(opt->>'chance','') !~ '^[0-9]{1,3}$' OR coalesce(opt->>'stock','') !~ '^[0-9]{1,6}$' THEN RAISE EXCEPTION 'Revisa cada premio, probabilidad y unidades'; END IF;
   IF (opt->>'chance')::int NOT BETWEEN 1 AND 100 OR (opt->>'stock')::int NOT BETWEEN 1 AND 100000 THEN RAISE EXCEPTION 'Probabilidad o unidades incorrectas'; END IF;
   opt_kind:=coalesce(opt->>'bonus_kind','coupon');opt_units:=coalesce((opt->>'bonus_units')::int,0);
   normalized:=normalized||jsonb_build_array(jsonb_build_object('label',public.growth_bonus_label(p_business,opt_kind,opt_units,opt->>'label'),'chance',(opt->>'chance')::int,'stock',(opt->>'stock')::int,'bonus_kind',opt_kind,'bonus_units',opt_units));
   total:=total+(opt->>'chance')::int;
  END LOOP;
  opts:=normalized;
  IF total>100 THEN RAISE EXCEPTION 'Las probabilidades no pueden superar el 100 por ciento'; END IF;
  IF (SELECT count(DISTINCT lower(btrim(value->>'label'))) FROM jsonb_array_elements(opts))<>jsonb_array_length(opts) THEN RAISE EXCEPTION 'Usa nombres diferentes para cada premio'; END IF;
 RETURN opts;
END $$;
REVOKE ALL ON FUNCTION public.growth_normalize_game_prizes(uuid,jsonb) FROM PUBLIC,anon,authenticated,lp_api;


CREATE FUNCTION public.manager_add_stamp_game(p_business uuid,p_positions text,p_config text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.loyalty_programs%rowtype;cfg jsonb;opts jsonb;k text;campaign uuid;total integer;max_prizes integer;valid_days integer;slots integer[];pos integer;
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=p_business FOR UPDATE;
 IF NOT FOUND OR p.type<>'stamps' OR p.reward_cost NOT BETWEEN 2 AND 30 THEN RAISE EXCEPTION 'Elige una tarjeta de 2 a 30 sellos'; END IF;
 IF jsonb_typeof(p_positions::jsonb) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Selecciona los sellos'; END IF;
 SELECT array_agg(DISTINCT value::int ORDER BY value::int) INTO slots FROM jsonb_array_elements_text(p_positions::jsonb);
 IF coalesce(cardinality(slots),0)=0 OR EXISTS(SELECT 1 FROM unnest(slots) AS s(n) WHERE n IS NULL OR n<1 OR n>p.reward_cost) THEN RAISE EXCEPTION 'Selecciona posiciones válidas'; END IF;
 IF EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE business_id=p_business AND position=ANY(slots) AND active) THEN RAISE EXCEPTION 'Algún sello ya tiene una experiencia asignada. Elige otros sellos.'; END IF;
 cfg:=p_config::jsonb;k:=cfg->>'kind';
 IF k IS NULL OR k NOT IN ('wheel','scratch','surprise') THEN RAISE EXCEPTION 'Elige un juego válido'; END IF;
 opts:=public.growth_normalize_game_prizes(p_business,cfg->'prize_options');
 SELECT sum((value->>'chance')::int),least(100000,sum((value->>'stock')::int)) INTO total,max_prizes FROM jsonb_array_elements(opts);
 max_prizes:=coalesce((cfg->>'cap')::int,max_prizes);valid_days:=coalesce((cfg->>'validity_days')::int,7);
 IF max_prizes NOT BETWEEN 1 AND 100000 OR valid_days NOT BETWEEN 1 AND 90 THEN RAISE EXCEPTION 'Revisa el límite total y la validez del premio'; END IF;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,win_percent,prize_options,cap,validity_days)
 VALUES(p_business,NULL,k,coalesce(nullif(btrim(cfg->>'title'),''),public.stamp_game_label(k)||' por sellos'),'Premios del juego',now(),'infinity','UTC',total,opts,max_prizes,valid_days) RETURNING id INTO campaign;
 INSERT INTO public.stamp_milestone_rules(business_id,position,cycle_size,game_campaign_id)
 SELECT p_business,n,p.reward_cost,campaign FROM unnest(slots) AS s(n);
 RETURN campaign;
END $$;
REVOKE ALL ON FUNCTION public.manager_add_stamp_game(uuid,text,text) FROM PUBLIC,anon,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_add_stamp_game(uuid,text,text) TO authenticated;

CREATE FUNCTION public.manager_add_stamp_gifts(p_business uuid,p_positions text,p_reward uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE pos integer;slots integer[];
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF jsonb_typeof(p_positions::jsonb) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Selecciona los sellos'; END IF;
 SELECT array_agg(DISTINCT value::int ORDER BY value::int) INTO slots FROM jsonb_array_elements_text(p_positions::jsonb);
 IF coalesce(cardinality(slots),0)=0 THEN RAISE EXCEPTION 'Selecciona los sellos'; END IF;
 FOREACH pos IN ARRAY slots LOOP
  PERFORM public.manager_add_stamp_milestone(p_business,pos,p_reward);
 END LOOP;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.manager_add_stamp_gifts(uuid,text,uuid) FROM PUBLIC,anon,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_add_stamp_gifts(uuid,text,uuid) TO authenticated;

CREATE FUNCTION public.manager_disable_stamp_game(p_campaign uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_business uuid;
BEGIN
 SELECT business_id INTO v_business FROM public.growth_campaigns WHERE id=p_campaign AND offer_id IS NULL FOR UPDATE;
 IF NOT FOUND OR NOT (coalesce(public.is_business_manager(v_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 UPDATE public.stamp_milestone_rules SET active=false WHERE game_campaign_id=p_campaign;
 UPDATE public.growth_campaigns SET disabled_at=coalesce(disabled_at,now()) WHERE id=p_campaign;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.manager_disable_stamp_game(uuid) FROM PUBLIC,anon,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_disable_stamp_game(uuid) TO authenticated;

DROP FUNCTION public.manager_stamp_milestones(uuid);
CREATE FUNCTION public.manager_stamp_milestones(p_business uuid)
RETURNS TABLE(id uuid,"position" integer,cycle_size integer,label text,active boolean,kind text,prize_options jsonb,cap integer,validity_days integer,awarded bigint,game_campaign_id uuid,game_title text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY SELECT r.id,r.position,r.cycle_size,coalesce(o.label,public.stamp_game_label(c.kind)),r.active,coalesce(c.kind,'coupon'),c.prize_options,c.cap,c.validity_days,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won),c.id,c.title
 FROM public.stamp_milestone_rules r LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 WHERE r.business_id=p_business ORDER BY r.active DESC,r.position,r.created_at DESC;
END $$;
REVOKE ALL ON FUNCTION public.manager_stamp_milestones(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_stamp_milestones(uuid) TO authenticated;

DROP FUNCTION public.public_stamp_milestones(text);
CREATE FUNCTION public.public_stamp_milestones(p_slug text)
RETURNS TABLE("position" integer,label text,kind text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT r.position,coalesce(o.label,public.stamp_game_label(c.kind)),coalesce(c.kind,'coupon')
 FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id AND p.type='stamps'
 JOIN public.stamp_milestone_rules r ON r.business_id=b.id AND r.active
 LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id AND o.business_id=b.id AND o.active
 LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id AND c.business_id=b.id
 WHERE b.slug=p_slug AND b.active AND r.position>0 AND r.position<=p.reward_cost AND (o.id IS NOT NULL OR c.id IS NOT NULL)
 ORDER BY r.position
$$;
REVOKE ALL ON FUNCTION public.public_stamp_milestones(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_stamp_milestones(text) TO anon,authenticated;


CREATE OR REPLACE FUNCTION public.growth_eligible(c public.growth_campaigns,m public.loyalty_memberships) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT c.offer_id IS NOT NULL AND c.business_id=m.business_id AND c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at AND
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

CREATE OR REPLACE FUNCTION public.growth_manage(p_business uuid,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype; o uuid; k text; n text; v_prize text; z text; s timestamptz; e timestamptz; opts jsonb; opt jsonb; total integer:=0; i integer; linked boolean:=false; bonus_type text; bonus_amount integer; normalized jsonb:='[]'::jsonb; opt_kind text; opt_units integer;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_input->>'action'='stop' THEN
 UPDATE public.growth_campaigns SET disabled_at=coalesce(disabled_at,now()) WHERE id=(p_input->>'id')::uuid AND business_id=p_business AND offer_id IS NOT NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no encontrada'; END IF;
 ELSIF p_input->>'action'='create' THEN
 k:=p_input->>'kind';n:=btrim(p_input->>'title');v_prize:=btrim(p_input->>'prize');z:=p_input->>'zone';
 bonus_type:=coalesce(p_input->>'bonus_kind','coupon');bonus_amount:=coalesce((p_input->>'bonus_units')::int,0);
 opts:=coalesce(p_input->'prize_options','[]'::jsonb);
 IF jsonb_typeof(opts)<>'array' THEN RAISE EXCEPTION 'Premios incorrectos'; END IF;
 IF jsonb_array_length(opts)>0 THEN
  IF k NOT IN ('wheel','scratch','surprise') OR jsonb_array_length(opts)>8 THEN RAISE EXCEPTION 'Configura hasta 8 premios para el juego'; END IF;
  opts:=public.growth_normalize_game_prizes(p_business,opts);
  SELECT sum((value->>'chance')::int) INTO total FROM jsonb_array_elements(opts);
  v_prize:='Premios del juego';bonus_type:='coupon';bonus_amount:=0;
 ELSIF k<>'multiplier' THEN v_prize:=public.growth_bonus_label(p_business,bonus_type,bonus_amount,v_prize);
 ELSE bonus_type:='coupon';bonus_amount:=0;
 END IF;
 IF k NOT IN ('coupon','multiplier','wheel','scratch','surprise','birthday','referral','challenge') OR k IS NULL
 OR coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR coalesce(length(v_prize),0) NOT BETWEEN 3 AND 120
 OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) THEN RAISE EXCEPTION 'Revisa el tipo, título, premio y zona horaria'; END IF;
 s:=((p_input->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_input->>'end')::date+1)::timestamp AT TIME ZONE z);
 IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa la vigencia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(p_business::text),934);
 IF (SELECT count(*) FROM public.growth_campaigns WHERE business_id=p_business AND offer_id IS NOT NULL AND disabled_at IS NULL AND ends_at>now())>=30 THEN RAISE EXCEPTION 'Máximo 30 campañas activas'; END IF;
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
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,prize_options,bonus_kind,bonus_units,receipt_required,target,cap,validity_days)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),CASE WHEN jsonb_array_length(opts)>0 THEN total ELSE coalesce((p_input->>'win_percent')::int,50) END,opts,bonus_type,bonus_amount,linked,coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7)) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT id,offer_id,kind,title,prize,prize_options,win_percent,receipt_required,starts_at,ends_at,disabled_at,zone,cap,created_at FROM public.growth_campaigns WHERE business_id=p_business AND offer_id IS NOT NULL ORDER BY created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.growth_deliver() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.offer_receipts(offer_id,customer_id)
 SELECT c.offer_id,m.customer_id FROM public.growth_campaigns c JOIN public.loyalty_memberships m ON m.business_id=c.business_id
 JOIN public.businesses b ON b.id=c.business_id AND b.active
 WHERE c.offer_id IS NOT NULL AND NOT c.receipt_required AND c.disabled_at IS NULL AND now()>=c.starts_at AND now()<c.ends_at
 AND (c.kind IN ('multiplier','referral','challenge') OR public.growth_eligible(c,m))
 AND EXISTS(SELECT 1 FROM public.marketing_consents x WHERE x.business_id=m.business_id AND x.customer_id=m.customer_id AND (x.opted_in OR x.push_opted_in OR x.whatsapp_opted_in))
 AND NOT EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=c.offer_id AND r.customer_id=m.customer_id)
 ORDER BY c.id,m.id LIMIT 500 ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid; opt jsonb; idx integer; selected_idx integer; selected_label text; draw numeric; cumulative integer:=0; selected_kind text:='coupon';selected_units integer:=0; tx uuid;grant_row public.stamp_milestone_grants%rowtype;game_id uuid;threshold integer:=0;cap_reached boolean;regular_rows jsonb;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid();
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 IF p_action IN ('claim','invite') THEN
 IF p_action='claim' THEN
  SELECT sg.* INTO grant_row FROM public.stamp_milestone_grants sg JOIN public.stamp_milestone_rules r ON r.id=sg.rule_id
  WHERE sg.id=p_campaign AND sg.membership_id=m.id AND r.game_campaign_id IS NOT NULL;
  IF FOUND THEN
   threshold:=grant_row.threshold_total;
   SELECT game_campaign_id INTO game_id FROM public.stamp_milestone_rules WHERE id=grant_row.rule_id;
  END IF;
 END IF;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=coalesce(game_id,p_campaign) AND business_id=m.business_id
 AND ((threshold=0 AND offer_id IS NOT NULL) OR (threshold>0 AND offer_id IS NULL)) FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF threshold>0 THEN
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid() FOR UPDATE;
  IF NOT FOUND OR m.total_earned<threshold THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 END IF;
 IF p_action='claim' THEN SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id AND threshold_total=threshold;IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF; END IF;
 IF threshold=0 AND (c.disabled_at IS NOT NULL OR now()<c.starts_at OR now()>=c.ends_at) THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF p_action='invite' THEN
  IF c.kind<>'referral' THEN RAISE EXCEPTION 'Campaña incorrecta'; END IF;
  INSERT INTO public.growth_referral_codes(campaign_id,membership_id) VALUES(c.id,m.id) ON CONFLICT DO NOTHING;
  SELECT code INTO ref FROM public.growth_referral_codes WHERE campaign_id=c.id AND membership_id=m.id;
  RETURN jsonb_build_object('code',ref);
 END IF;
 SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id AND threshold_total=threshold;
 IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF;
 IF threshold=0 AND NOT coalesce(public.growth_eligible(c,m),false) THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 cap_reached:=(SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won)>=c.cap;
 IF cap_reached AND c.kind NOT IN ('wheel','scratch','surprise') THEN RAISE EXCEPTION 'Premios agotados'; END IF;
 win:=c.kind NOT IN ('wheel','scratch','surprise'); selected_label:=CASE WHEN win THEN c.prize ELSE NULL END;
 IF win THEN selected_kind:=c.bonus_kind;selected_units:=c.bonus_units; END IF;
 IF c.kind IN ('wheel','scratch','surprise') AND NOT cap_reached THEN
  draw:=random()*100;
  IF jsonb_array_length(c.prize_options)>0 THEN
   FOR opt,idx IN SELECT value,(ordinality-1)::int FROM jsonb_array_elements(c.prize_options) WITH ORDINALITY LOOP
    cumulative:=cumulative+(opt->>'chance')::int;
    IF draw<cumulative THEN
     IF (SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won AND prize_index=idx)<(opt->>'stock')::int THEN
      win:=true;selected_idx:=idx;selected_label:=btrim(opt->>'label');selected_kind:=coalesce(opt->>'bonus_kind','coupon');selected_units:=coalesce((opt->>'bonus_units')::int,0);
     END IF;
     EXIT;
    END IF;
   END LOOP;
  ELSE win:=draw<c.win_percent;IF win THEN selected_label:=c.prize;selected_kind:=c.bonus_kind;selected_units:=c.bonus_units; END IF;
  END IF;
 END IF;
 IF win AND selected_kind<>'coupon' THEN
  -- Lock membership before calculating balance; serialize against purchases and other grants.
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid() FOR UPDATE;
  selected_label:=public.growth_bonus_label(m.business_id,selected_kind,selected_units,selected_label);
  INSERT INTO public.loyalty_transactions(business_id,membership_id,kind,amount_delta,growth_campaign_id)
  VALUES(m.business_id,m.id,'bonus',selected_units,c.id) RETURNING id INTO tx;
  UPDATE public.loyalty_memberships SET balance=balance+selected_units,total_earned=total_earned+selected_units WHERE id=m.id;
 END IF;
 INSERT INTO public.growth_entries(campaign_id,membership_id,threshold_total,won,prize_index,prize_label,bonus_kind,bonus_units,bonus_transaction_id,expires_at,redeemed_at)
 VALUES(c.id,m.id,threshold,win,selected_idx,selected_label,selected_kind,selected_units,tx,now()+make_interval(days=>c.validity_days),CASE WHEN tx IS NOT NULL THEN now() END) RETURNING * INTO g;
 RETURN to_jsonb(g)-'redeemed_by'-'membership_id';
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 SELECT coalesce((SELECT jsonb_agg(jsonb_build_object('id',c0.id,'offer_id',c0.offer_id,'kind',c0.kind,'title',c0.title,'prize',c0.prize,'target',c0.target,'prize_options',c0.prize_options,'bonus_kind',c0.bonus_kind,
 'progress',CASE WHEN c0.kind='challenge' THEN public.growth_progress(c0,m.id) ELSE 0 END,
 'eligible',public.growth_eligible(c0,m),'win_percent',c0.win_percent,'zone',c0.zone,'weekdays',c0.weekdays,'start_time',c0.start_time,'end_time',c0.end_time,'entry',CASE WHEN g0.token IS NULL THEN NULL ELSE to_jsonb(g0)-'redeemed_by'-'membership_id' END)
 ORDER BY c0.created_at DESC)
 FROM public.growth_campaigns c0 LEFT JOIN public.growth_entries g0 ON g0.campaign_id=c0.id AND g0.membership_id=m.id AND g0.threshold_total=0
 WHERE c0.offer_id IS NOT NULL AND c0.business_id=m.business_id AND (NOT c0.receipt_required OR EXISTS(SELECT 1 FROM public.offer_receipts rr WHERE rr.offer_id=c0.offer_id AND rr.customer_id=m.customer_id) OR g0.token IS NOT NULL) AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb) INTO regular_rows;
 RETURN regular_rows||coalesce((
  SELECT jsonb_agg(jsonb_build_object('id',sg.id,'offer_id',NULL,'kind',gc.kind,'title',gc.title,'prize',gc.prize,'target',0,'progress',0,
   'prize_options',gc.prize_options,'eligible',true,'win_percent',gc.win_percent,'zone',gc.zone,'weekdays',gc.weekdays,
   'start_time',gc.start_time,'end_time',gc.end_time,'milestone_position',sg.position,
   'entry',CASE WHEN ge.token IS NULL THEN NULL ELSE to_jsonb(ge)-'redeemed_by'-'membership_id' END) ORDER BY sg.threshold_total)
  FROM public.stamp_milestone_grants sg JOIN public.stamp_milestone_rules sr ON sr.id=sg.rule_id
  JOIN public.growth_campaigns gc ON gc.id=sr.game_campaign_id AND gc.business_id=m.business_id
  LEFT JOIN public.growth_entries ge ON ge.campaign_id=gc.id AND ge.membership_id=m.id AND ge.threshold_total=sg.threshold_total
  WHERE sg.membership_id=m.id AND m.total_earned>=sg.threshold_total
  AND (ge.token IS NULL OR (ge.won AND ge.redeemed_at IS NULL AND ge.expires_at>now()))
 ),'[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.growth_staff(p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.growth_entries%rowtype;c public.growth_campaigns%rowtype;
BEGIN
 SELECT * INTO g FROM public.growth_entries WHERE token=p_token FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=g.campaign_id;
 IF c.id IS NULL OR NOT coalesce(public.is_business_staff(c.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=c.business_id AND active) THEN RAISE EXCEPTION 'Cupón no disponible' USING ERRCODE='42501'; END IF;
 IF g.threshold_total>0 THEN
  PERFORM 1 FROM public.loyalty_memberships m WHERE m.id=g.membership_id AND m.business_id=c.business_id AND m.total_earned>=g.threshold_total FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'El sello que desbloqueó este premio ya no está disponible'; END IF;
 END IF;
 IF g.bonus_kind<>'coupon' OR NOT g.won OR g.redeemed_at IS NOT NULL OR g.expires_at<=now() THEN RAISE EXCEPTION 'Cupón caducado o ya canjeado'; END IF;
 IF p_redeem THEN UPDATE public.growth_entries SET redeemed_at=now(),redeemed_by=auth.uid() WHERE token=p_token; END IF;
 RETURN jsonb_build_object('title',c.title,'prize',coalesce(g.prize_label,c.prize),'expires_at',g.expires_at,'redeemed',p_redeem);
END $$;

CREATE OR REPLACE FUNCTION public.issue_stamp_milestones()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.total_earned<=OLD.total_earned OR NEW.balance<=OLD.balance THEN RETURN NEW; END IF;
 -- Base consumida: los canjes finales reducen saldo pero no total_earned.
 -- Cruces múltiples en una compra y ciclos adelantados se registran todos.
 INSERT INTO public.stamp_milestone_grants(rule_id,membership_id,threshold_total,position,reward_option_id,label,cost_cents,retail_cents)
 SELECT r.id,NEW.id,(OLD.total_earned-OLD.balance)+r.position+k*r.cycle_size,r.position,o.id,coalesce(o.label,public.stamp_game_label(c.kind)),o.cost_cents,o.retail_cents
 FROM public.stamp_milestone_rules r
 LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id AND o.active
 LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 JOIN public.loyalty_programs p ON p.business_id=r.business_id AND p.type='stamps' AND p.reward_cost=r.cycle_size
 CROSS JOIN LATERAL generate_series(GREATEST(0,(OLD.balance-r.position)/r.cycle_size-1),GREATEST(0,(NEW.balance-r.position)/r.cycle_size)) k
 WHERE r.business_id=NEW.business_id AND r.active
 AND (o.id IS NOT NULL OR (c.id IS NOT NULL AND coalesce(nullif(current_setting('kreyvi.stamp_capture_at',true),'')::timestamptz,now())>=r.created_at))
 AND r.position+k*r.cycle_size>OLD.balance AND r.position+k*r.cycle_size<=NEW.balance
 ON CONFLICT(membership_id,threshold_total) DO NOTHING;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.stamp_milestone_details(p_membership uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership;
 IF NOT FOUND OR auth.uid() IS NULL OR NOT (m.customer_id=auth.uid() OR public.is_business_staff(m.business_id))
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN jsonb_build_object(
 'rules',coalesce((SELECT jsonb_agg(jsonb_build_object('position',r.position,'label',coalesce(o.label,public.stamp_game_label(c.kind)),'kind',coalesce(c.kind,'coupon')) ORDER BY r.position)
 FROM public.stamp_milestone_rules r LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id AND o.active LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 WHERE r.business_id=m.business_id AND r.active AND (o.id IS NOT NULL OR c.id IS NOT NULL)),'[]'::jsonb),
 'grants',coalesce((SELECT jsonb_agg(jsonb_build_object('id',g.id,'label',g.label,'position',g.position,'issued_at',g.issued_at,
 'available',m.total_earned>=g.threshold_total AND (g.transaction_id IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)),
 'redeemed',g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)) ORDER BY g.issued_at DESC,g.threshold_total DESC)
 FROM public.stamp_milestone_grants g JOIN public.stamp_milestone_rules r ON r.id=g.rule_id WHERE g.membership_id=m.id AND r.game_campaign_id IS NULL),'[]'::jsonb));
END $$;

CREATE OR REPLACE FUNCTION public.staff_claim_stamp_milestone(p_grant uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.stamp_milestone_grants%rowtype; m public.loyalty_memberships%rowtype; v_tx uuid; v_cost integer;
BEGIN
 SELECT * INTO g FROM public.stamp_milestone_grants WHERE id=p_grant;
 IF NOT FOUND OR EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE id=g.rule_id AND game_campaign_id IS NOT NULL) THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=g.membership_id FOR UPDATE;
 IF NOT FOUND OR NOT public.is_business_staff(m.business_id) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active)
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT * INTO g FROM public.stamp_milestone_grants WHERE id=p_grant FOR UPDATE;
 IF m.total_earned<g.threshold_total OR (g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions WHERE reversal_of=g.transaction_id))
 THEN RAISE EXCEPTION 'Premio no disponible o ya canjeado'; END IF;
 -- El coste queda fijado al canjear (si no existe el regalo, conserva el coste emitido).
 SELECT cost_cents INTO v_cost FROM public.milestone_reward_options WHERE id=g.reward_option_id AND business_id=m.business_id;
 IF NOT FOUND THEN v_cost:=g.cost_cents; END IF;
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta)
 VALUES(m.business_id,m.id,auth.uid(),'redeem',0) RETURNING id INTO v_tx;
 UPDATE public.reward_redemptions SET reward_option_id=NULL,milestone_reward_option_id=g.reward_option_id,reward_label=g.label,cost_cents=v_cost,retail_cents=g.retail_cents WHERE transaction_id=v_tx;
 UPDATE public.stamp_milestone_grants SET transaction_id=v_tx WHERE id=g.id;
 RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.manager_disable_stamp_milestone(p_rule uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_business uuid;
BEGIN
 SELECT business_id INTO v_business FROM public.stamp_milestone_rules WHERE id=p_rule;
 IF NOT FOUND OR NOT (public.is_business_manager(v_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 UPDATE public.stamp_milestone_rules SET active=false WHERE id=p_rule;
 UPDATE public.growth_campaigns c SET disabled_at=coalesce(disabled_at,now()) WHERE c.id=(SELECT game_campaign_id FROM public.stamp_milestone_rules WHERE id=p_rule) AND NOT EXISTS(SELECT 1 FROM public.stamp_milestone_rules r WHERE r.game_campaign_id=c.id AND r.active);
 RETURN true;
END $$;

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
 PERFORM set_config('kreyvi.stamp_capture_at',coalesce(p_captured_at,now())::text,true);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 PERFORM set_config('kreyvi.stamp_capture_at','',true);
 RETURN v_m.balance+v_delta;
END $$;
