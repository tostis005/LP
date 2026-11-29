-- Same engine, different activation: a promotional game may renew each local calendar day.
ALTER TABLE public.growth_campaigns ADD COLUMN participation_frequency text NOT NULL DEFAULT 'once' CHECK(participation_frequency IN ('once','daily'));
ALTER TABLE public.growth_campaigns ADD CHECK(participation_frequency='once' OR (offer_id IS NOT NULL AND kind IN ('wheel','scratch','surprise')));
ALTER TABLE public.growth_entries ADD COLUMN participation_day integer NOT NULL DEFAULT 0 CHECK(participation_day>=0);
ALTER TABLE public.growth_entries DROP CONSTRAINT growth_entries_pkey;
ALTER TABLE public.growth_entries ADD PRIMARY KEY(campaign_id,membership_id,threshold_total,participation_day);
CREATE OR REPLACE FUNCTION public.growth_manage(p_business uuid,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype; o uuid; k text; n text; v_prize text; z text; s timestamptz; e timestamptz; opts jsonb; opt jsonb; total integer:=0; i integer; linked boolean:=false; bonus_type text; bonus_amount integer; normalized jsonb:='[]'::jsonb; opt_kind text; opt_units integer;frequency text;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_input->>'action'='stop' THEN
 UPDATE public.growth_campaigns SET disabled_at=coalesce(disabled_at,now()) WHERE id=(p_input->>'id')::uuid AND business_id=p_business AND offer_id IS NOT NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no encontrada'; END IF;
 ELSIF p_input->>'action'='create' THEN
 k:=p_input->>'kind';n:=btrim(p_input->>'title');v_prize:=btrim(p_input->>'prize');z:=p_input->>'zone';
 bonus_type:=coalesce(p_input->>'bonus_kind','coupon');bonus_amount:=coalesce((p_input->>'bonus_units')::int,0);
 frequency:=coalesce(p_input->>'participation_frequency','once');
 IF frequency NOT IN ('once','daily') OR (frequency='daily' AND k NOT IN ('wheel','scratch','surprise')) THEN RAISE EXCEPTION 'Frecuencia de participación no válida'; END IF;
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
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,prize_options,bonus_kind,bonus_units,receipt_required,target,cap,validity_days,participation_frequency)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),CASE WHEN jsonb_array_length(opts)>0 THEN total ELSE coalesce((p_input->>'win_percent')::int,50) END,opts,bonus_type,bonus_amount,linked,coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7),frequency) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT id,offer_id,kind,title,prize,prize_options,win_percent,receipt_required,starts_at,ends_at,disabled_at,zone,cap,created_at,participation_frequency FROM public.growth_campaigns WHERE business_id=p_business AND offer_id IS NOT NULL ORDER BY created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
CREATE OR REPLACE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid; opt jsonb; idx integer; selected_idx integer; selected_label text; draw numeric; cumulative integer:=0; selected_kind text:='coupon';selected_units integer:=0; tx uuid;grant_row public.stamp_milestone_grants%rowtype;game_id uuid;threshold integer:=0;cap_reached boolean;regular_rows jsonb;daily_prizes jsonb;day_key integer:=0;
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
 IF c.participation_frequency='daily' THEN day_key:=(now() AT TIME ZONE c.zone)::date-DATE '2000-01-01'; END IF;
 IF threshold>0 THEN
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid() FOR UPDATE;
  IF NOT FOUND OR m.total_earned<threshold THEN RAISE EXCEPTION 'Aún no cumples las condiciones'; END IF;
 END IF;
 IF p_action='claim' THEN SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id AND threshold_total=threshold AND participation_day=day_key;IF FOUND THEN RETURN to_jsonb(g)-'redeemed_by'-'membership_id'; END IF; END IF;
 IF threshold=0 AND (c.disabled_at IS NOT NULL OR now()<c.starts_at OR now()>=c.ends_at) THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF p_action='invite' THEN
  IF c.kind<>'referral' THEN RAISE EXCEPTION 'Campaña incorrecta'; END IF;
  INSERT INTO public.growth_referral_codes(campaign_id,membership_id) VALUES(c.id,m.id) ON CONFLICT DO NOTHING;
  SELECT code INTO ref FROM public.growth_referral_codes WHERE campaign_id=c.id AND membership_id=m.id;
  RETURN jsonb_build_object('code',ref);
 END IF;
 SELECT * INTO g FROM public.growth_entries WHERE campaign_id=c.id AND membership_id=m.id AND threshold_total=threshold AND participation_day=day_key;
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
 INSERT INTO public.growth_entries(campaign_id,membership_id,threshold_total,participation_day,won,prize_index,prize_label,bonus_kind,bonus_units,bonus_transaction_id,expires_at,redeemed_at)
 VALUES(c.id,m.id,threshold,day_key,win,selected_idx,selected_label,selected_kind,selected_units,tx,now()+make_interval(days=>c.validity_days),CASE WHEN tx IS NOT NULL THEN now() END) RETURNING * INTO g;
 RETURN to_jsonb(g)-'redeemed_by'-'membership_id';
 ELSIF p_action<>'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 SELECT coalesce((SELECT jsonb_agg(jsonb_build_object('id',c0.id,'offer_id',c0.offer_id,'kind',c0.kind,'title',c0.title,'prize',c0.prize,'target',c0.target,'prize_options',c0.prize_options,'bonus_kind',c0.bonus_kind,
 'participation_frequency',c0.participation_frequency,'progress',CASE WHEN c0.kind='challenge' THEN public.growth_progress(c0,m.id) ELSE 0 END,
 'eligible',public.growth_eligible(c0,m),'win_percent',c0.win_percent,'zone',c0.zone,'weekdays',c0.weekdays,'start_time',c0.start_time,'end_time',c0.end_time,'entry',CASE WHEN g0.token IS NULL THEN NULL ELSE to_jsonb(g0)-'redeemed_by'-'membership_id' END)
 ORDER BY c0.created_at DESC)
 FROM public.growth_campaigns c0 LEFT JOIN public.growth_entries g0 ON g0.campaign_id=c0.id AND g0.membership_id=m.id AND g0.threshold_total=0 AND g0.participation_day=CASE WHEN c0.participation_frequency='daily' THEN (now() AT TIME ZONE c0.zone)::date-DATE '2000-01-01' ELSE 0 END
 WHERE c0.offer_id IS NOT NULL AND c0.business_id=m.business_id AND (NOT c0.receipt_required OR EXISTS(SELECT 1 FROM public.offer_receipts rr WHERE rr.offer_id=c0.offer_id AND rr.customer_id=m.customer_id) OR g0.token IS NOT NULL) AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb) INTO regular_rows;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',ge.token,'offer_id',gc.offer_id,'kind',gc.kind,'title',gc.title,'prize',gc.prize,'target',0,'progress',0,
 'prize_options',gc.prize_options,'eligible',false,'win_percent',gc.win_percent,'zone',gc.zone,'weekdays',gc.weekdays,'start_time',gc.start_time,'end_time',gc.end_time,
 'participation_frequency','daily','entry',to_jsonb(ge)-'redeemed_by'-'membership_id') ORDER BY ge.created_at DESC),'[]'::jsonb) INTO daily_prizes
 FROM public.growth_entries ge JOIN public.growth_campaigns gc ON gc.id=ge.campaign_id
 WHERE ge.membership_id=m.id AND gc.business_id=m.business_id AND gc.offer_id IS NOT NULL AND gc.participation_frequency='daily'
 AND ge.threshold_total=0 AND ge.participation_day<>((now() AT TIME ZONE gc.zone)::date-DATE '2000-01-01') AND ge.won AND ge.bonus_kind='coupon' AND ge.redeemed_at IS NULL AND ge.expires_at>now();
 RETURN regular_rows||daily_prizes||coalesce((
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
