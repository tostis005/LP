-- Optional engagement invitations, never rewards or proof of a published review/follow.
ALTER TABLE public.growth_campaigns DROP CONSTRAINT growth_campaigns_kind_check;
ALTER TABLE public.growth_campaigns ADD CHECK(kind IN ('coupon','multiplier','wheel','scratch','surprise','birthday','referral','challenge','review','follow'));
ALTER TABLE public.growth_campaigns ADD COLUMN action_url text;
ALTER TABLE public.growth_campaigns ADD COLUMN action_message text;
ALTER TABLE public.growth_campaigns ADD CHECK((kind IN ('review','follow')) = (action_url IS NOT NULL AND action_message IS NOT NULL));
CREATE TABLE public.experience_link_responses(
 campaign_id uuid NOT NULL REFERENCES public.growth_campaigns(id) ON DELETE CASCADE,
 membership_id uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE,
 response text NOT NULL CHECK(response IN ('open','dismiss')),
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(campaign_id,membership_id)
);
ALTER TABLE public.experience_link_responses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.experience_link_responses FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.experience_link_url(v text) RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
BEGIN
 v:=btrim(v);
 IF v IS NULL OR length(v)>2048 OR v !~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z]{2,}([/?#][^[:space:]\\]*)?$' THEN RAISE EXCEPTION 'Introduce un enlace HTTPS público válido'; END IF;
 RETURN v;
END $$;
CREATE FUNCTION public.experience_link_message(k text,v text) RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
BEGIN
 v:=coalesce(nullif(btrim(v),''),CASE WHEN k='review' THEN '¿Nos cuentas cómo fue tu experiencia? Tu opinión sincera nos ayuda a mejorar.' ELSE 'Síguenos para conocer nuestras novedades.' END);
 IF length(v)>280 THEN RAISE EXCEPTION 'El mensaje admite hasta 280 caracteres'; END IF;
 RETURN v;
END $$;
CREATE FUNCTION public.experience_link_eligible(c public.growth_campaigns,m public.loyalty_memberships) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT c.kind IN ('review','follow') AND c.business_id=m.business_id AND c.disabled_at IS NULL AND c.owner_archived_at IS NULL AND
 (CASE WHEN c.offer_id IS NOT NULL THEN public.growth_eligible(c,m) ELSE EXISTS(SELECT 1 FROM public.stamp_milestone_grants sg JOIN public.stamp_milestone_rules sr ON sr.id=sg.rule_id WHERE sr.game_campaign_id=c.id AND sr.active AND sg.membership_id=m.id AND sg.threshold_total<=m.total_earned) END)
 AND (c.kind<>'review' OR EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.membership_id=m.id AND t.kind='earn' AND t.reversal_of IS NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)))
$$;
REVOKE ALL ON FUNCTION public.experience_link_url(text),public.experience_link_message(text,text),public.experience_link_eligible(public.growth_campaigns,public.loyalty_memberships) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.stamp_game_label(p_kind text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE p_kind WHEN 'wheel' THEN 'Ruleta' WHEN 'scratch' THEN 'Rasca y gana' WHEN 'surprise' THEN 'Regalo sorpresa' WHEN 'review' THEN 'Reseña' WHEN 'follow' THEN 'Redes sociales' END
$$;
CREATE OR REPLACE FUNCTION public.manager_experience_stats(p_campaign uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE WHEN EXISTS(SELECT 1 FROM public.growth_campaigns WHERE id=p_campaign AND kind IN ('review','follow')) THEN (SELECT jsonb_build_object('participations',count(*),'customers',count(*),'wins',0,'redeemed',0,'pending',0,'expired',0,'by_prize','{}'::jsonb,'clicks',count(*) FILTER(WHERE response='open'),'dismissed',count(*) FILTER(WHERE response='dismiss')) FROM public.experience_link_responses WHERE campaign_id=p_campaign) ELSE jsonb_build_object('participations',count(*),'customers',count(DISTINCT membership_id),'wins',count(*) FILTER(WHERE won),'redeemed',count(*) FILTER(WHERE won AND redeemed_at IS NOT NULL),'pending',count(*) FILTER(WHERE won AND redeemed_at IS NULL AND expires_at>now()),'expired',count(*) FILTER(WHERE won AND redeemed_at IS NULL AND expires_at<=now()),'by_prize',coalesce((SELECT jsonb_object_agg(prize_index::text,n) FROM (SELECT prize_index,count(*) n FROM public.growth_entries WHERE campaign_id=p_campaign AND won AND prize_index IS NOT NULL GROUP BY prize_index) x),'{}'::jsonb)) END
 FROM public.growth_entries WHERE campaign_id=p_campaign
$$;
CREATE OR REPLACE FUNCTION public.manager_edit_experience(p_business uuid,p_id uuid,p_config jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype; p public.loyalty_programs%rowtype; opts jsonb; oldopt jsonb; newopt jsonb; n text; z text; s timestamptz; e timestamptz; frequency text; slots integer[]; w integer; cap_value integer; validity integer; total integer; v_prize text; bonus_type text; bonus_amount integer; weekdays_value integer[]; from_time time; to_time time; m integer; target_value integer; used bigint; i integer;
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 -- Serialize stamp placement with creation; serialize inventory with claims.
 PERFORM 1 FROM public.loyalty_programs WHERE business_id=p_business FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=p_id AND business_id=p_business AND owner_archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Experiencia no encontrada'; END IF;
 IF p_config->>'action'='delete' THEN
  UPDATE public.growth_campaigns SET owner_archived_at=now(),disabled_at=coalesce(disabled_at,now()) WHERE id=c.id;
  UPDATE public.stamp_milestone_rules SET active=false,owner_archived_at=now() WHERE game_campaign_id=c.id;
  RETURN true;
 END IF;
 IF p_config->>'action' IS DISTINCT FROM 'edit' OR c.disabled_at IS NOT NULL THEN RAISE EXCEPTION 'La experiencia está finalizada'; END IF;
 IF p_config->>'kind' IS DISTINCT FROM c.kind THEN RAISE EXCEPTION 'El tipo de experiencia no se puede cambiar durante la edición'; END IF;
 n:=btrim(p_config->>'title');cap_value:=(p_config->>'cap')::int;validity:=(p_config->>'validity_days')::int;
 IF coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR cap_value IS NULL OR cap_value NOT BETWEEN 1 AND 100000 OR validity IS NULL OR validity NOT BETWEEN 1 AND 90 THEN RAISE EXCEPTION 'Revisa nombre, límite y caducidad'; END IF;
 IF cap_value<(SELECT count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won) THEN RAISE EXCEPTION 'El límite no puede ser inferior a los premios ya emitidos'; END IF;
 opts:=c.prize_options;total:=c.win_percent;v_prize:=c.prize;bonus_type:=c.bonus_kind;bonus_amount:=c.bonus_units;
 IF c.kind IN ('wheel','scratch','surprise') THEN
  opts:=public.growth_normalize_game_prizes(p_business,p_config->'prize_options');
  IF EXISTS(SELECT 1 FROM public.growth_entries WHERE campaign_id=c.id AND won AND prize_index IS NULL) AND jsonb_array_length(c.prize_options)=0 THEN RAISE EXCEPTION 'Este juego antiguo ya tiene premios emitidos; crea otro para modificar su inventario'; END IF;
  SELECT sum((value->>'chance')::int) INTO total FROM jsonb_array_elements(opts);
  -- Prize index is a historical inventory key. Never repurpose or remove an awarded slot.
  FOR i,used IN SELECT prize_index,count(*) FROM public.growth_entries WHERE campaign_id=c.id AND won AND prize_index IS NOT NULL GROUP BY prize_index LOOP
   oldopt:=c.prize_options->i;newopt:=opts->i;
   IF newopt IS NULL OR newopt->>'label' IS DISTINCT FROM oldopt->>'label' OR coalesce(newopt->>'bonus_kind','coupon') IS DISTINCT FROM coalesce(oldopt->>'bonus_kind','coupon') OR coalesce(newopt->>'bonus_units','0') IS DISTINCT FROM coalesce(oldopt->>'bonus_units','0') THEN RAISE EXCEPTION 'No cambies ni elimines un premio que ya se ha emitido. Puedes ajustar su probabilidad o unidades y añadir otros.'; END IF;
   IF (newopt->>'stock')::int<used THEN RAISE EXCEPTION 'Las unidades no pueden ser inferiores a las ya emitidas'; END IF;
  END LOOP;
  v_prize:='Premios del juego';bonus_type:='coupon';bonus_amount:=0;
 ELSIF c.kind IN ('review','follow') THEN v_prize:=public.stamp_game_label(c.kind);bonus_type:='coupon';bonus_amount:=0;
 ELSIF c.kind<>'multiplier' THEN
  bonus_type:=coalesce(p_config->>'bonus_kind','coupon');bonus_amount:=coalesce((p_config->>'bonus_units')::int,0);
  v_prize:=public.growth_bonus_label(p_business,bonus_type,bonus_amount,p_config->>'prize');
 END IF;
 IF c.kind IN ('review','follow') THEN
  UPDATE public.growth_campaigns SET action_url=public.experience_link_url(p_config->>'action_url'),action_message=public.experience_link_message(c.kind,p_config->>'action_message') WHERE id=c.id;
 END IF;
 IF c.offer_id IS NULL THEN
  SELECT * INTO p FROM public.loyalty_programs WHERE business_id=p_business;
  IF NOT FOUND OR p.type<>'stamps' OR p.reward_cost NOT BETWEEN 2 AND 30 THEN RAISE EXCEPTION 'Programa no compatible'; END IF;
  IF jsonb_typeof(p_config->'positions') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Selecciona sellos'; END IF;
  SELECT array_agg(DISTINCT value::int ORDER BY value::int) INTO slots FROM jsonb_array_elements_text(p_config->'positions');
  IF coalesce(cardinality(slots),0)=0 OR EXISTS(SELECT 1 FROM unnest(slots) q(n) WHERE q.n<1 OR q.n>p.reward_cost OR q.n IS NULL) THEN RAISE EXCEPTION 'Selecciona posiciones válidas'; END IF;
  IF EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE business_id=p_business AND active AND position=ANY(slots) AND game_campaign_id IS DISTINCT FROM c.id) THEN RAISE EXCEPTION 'Algún sello ya está ocupado'; END IF;
  UPDATE public.stamp_milestone_rules SET active=false WHERE game_campaign_id=c.id AND active AND NOT(position=ANY(slots));
  INSERT INTO public.stamp_milestone_rules(business_id,position,cycle_size,game_campaign_id)
  SELECT p_business,q.n,p.reward_cost,c.id FROM unnest(slots) q(n) WHERE NOT EXISTS(SELECT 1 FROM public.stamp_milestone_rules r WHERE r.game_campaign_id=c.id AND r.position=q.n AND r.active);
  UPDATE public.growth_campaigns SET title=n,prize_options=opts,win_percent=total,cap=cap_value,validity_days=validity WHERE id=c.id;
 ELSE
  IF c.receipt_required THEN RAISE EXCEPTION 'Edita el incentivo desde su campaña de origen'; END IF;
  z:=p_config->>'zone';frequency:=coalesce(p_config->>'participation_frequency','once');
  IF NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) OR frequency NOT IN ('once','daily') OR (frequency='daily' AND c.kind NOT IN ('wheel','scratch','surprise')) THEN RAISE EXCEPTION 'Zona o frecuencia incorrecta'; END IF;
  IF EXISTS(SELECT 1 FROM public.growth_entries WHERE campaign_id=c.id) AND (frequency IS DISTINCT FROM c.participation_frequency OR z IS DISTINCT FROM c.zone) THEN RAISE EXCEPTION 'No se puede cambiar la frecuencia ni la zona horaria tras la primera participación'; END IF;
  s:=((p_config->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_config->>'end')::date+1)::timestamp AT TIME ZONE z);
  IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa las fechas'; END IF;
  weekdays_value:=ARRAY(SELECT jsonb_array_elements_text(coalesce(p_config->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int);
  from_time:=coalesce((p_config->>'start_time')::time,'00:00');to_time:=coalesce((p_config->>'end_time')::time,'24:00');
  m:=coalesce((p_config->>'multiplier')::int,c.multiplier);target_value:=coalesce((p_config->>'target')::int,c.target);
  IF from_time>=to_time OR cardinality(weekdays_value)=0 OR NOT weekdays_value<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
  IF c.kind='multiplier' THEN v_prize:=m||'× saldo en compras'; END IF;
  UPDATE public.growth_campaigns SET title=n,prize=v_prize,prize_options=opts,win_percent=total,cap=cap_value,validity_days=validity,bonus_kind=bonus_type,bonus_units=bonus_amount,starts_at=s,ends_at=e,zone=z,participation_frequency=frequency,weekdays=weekdays_value,start_time=from_time,end_time=to_time,multiplier=m,target=target_value WHERE id=c.id;
  UPDATE public.business_offers SET title=n,preview=left(v_prize,120),valid_from=(p_config->>'start')::date,valid_until=(p_config->>'end')::date WHERE id=c.offer_id AND growth_managed;
 END IF;
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.manager_add_stamp_game(p_business uuid,p_positions text,p_config text) RETURNS uuid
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
 IF k IS NULL OR k NOT IN ('wheel','scratch','surprise','review','follow') THEN RAISE EXCEPTION 'Elige un juego válido'; END IF;
 IF k IN ('review','follow') THEN
  INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,action_url,action_message)
  VALUES(p_business,NULL,k,coalesce(nullif(btrim(cfg->>'title'),''),public.stamp_game_label(k)),public.stamp_game_label(k),now(),'infinity','UTC',public.experience_link_url(cfg->>'action_url'),public.experience_link_message(k,cfg->>'action_message')) RETURNING id INTO campaign;
 ELSE
 opts:=public.growth_normalize_game_prizes(p_business,cfg->'prize_options');
 SELECT sum((value->>'chance')::int),least(100000,sum((value->>'stock')::int)) INTO total,max_prizes FROM jsonb_array_elements(opts);
 max_prizes:=coalesce((cfg->>'cap')::int,max_prizes);valid_days:=coalesce((cfg->>'validity_days')::int,7);
 IF max_prizes NOT BETWEEN 1 AND 100000 OR valid_days NOT BETWEEN 1 AND 90 THEN RAISE EXCEPTION 'Revisa el límite total y la validez del premio'; END IF;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,win_percent,prize_options,cap,validity_days)
 VALUES(p_business,NULL,k,coalesce(nullif(btrim(cfg->>'title'),''),public.stamp_game_label(k)||' por sellos'),'Premios del juego',now(),'infinity','UTC',total,opts,max_prizes,valid_days) RETURNING id INTO campaign;
 END IF;
 INSERT INTO public.stamp_milestone_rules(business_id,position,cycle_size,game_campaign_id)
 SELECT p_business,n,p.reward_cost,campaign FROM unnest(slots) AS s(n);
 RETURN campaign;
END $$;
CREATE OR REPLACE FUNCTION public.growth_manage(p_business uuid,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.growth_campaigns%rowtype; o uuid; k text; n text; v_prize text; z text; s timestamptz; e timestamptz; opts jsonb; opt jsonb; total integer:=0; i integer; linked boolean:=false; bonus_type text; bonus_amount integer; normalized jsonb:='[]'::jsonb; opt_kind text; opt_units integer;frequency text;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_input->>'action' IN ('edit','delete') THEN
  PERFORM public.manager_edit_experience(p_business,(p_input->>'id')::uuid,p_input);
 ELSIF p_input->>'action'='stop' THEN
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
 ELSIF k IN ('review','follow') THEN v_prize:=public.stamp_game_label(k);bonus_type:='coupon';bonus_amount:=0;
 ELSIF k<>'multiplier' THEN v_prize:=public.growth_bonus_label(p_business,bonus_type,bonus_amount,v_prize);
 ELSE bonus_type:='coupon';bonus_amount:=0;
 END IF;
 IF k NOT IN ('coupon','multiplier','wheel','scratch','surprise','birthday','referral','challenge','review','follow') OR k IS NULL
 OR coalesce(length(n),0) NOT BETWEEN 3 AND 50 OR coalesce(length(v_prize),0) NOT BETWEEN 3 AND 120
 OR NOT EXISTS(SELECT 1 FROM pg_timezone_names WHERE name=z) THEN RAISE EXCEPTION 'Revisa el tipo, título, premio y zona horaria'; END IF;
 s:=((p_input->>'start')::date::timestamp AT TIME ZONE z);e:=(((p_input->>'end')::date+1)::timestamp AT TIME ZONE z);
 IF s IS NULL OR e IS NULL OR e<=greatest(s,now()) OR e-s>interval '366 days' THEN RAISE EXCEPTION 'Revisa la vigencia'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(p_business::text),934);
 IF (SELECT count(*) FROM public.growth_campaigns WHERE business_id=p_business AND offer_id IS NOT NULL AND disabled_at IS NULL AND ends_at>now())>=30 THEN RAISE EXCEPTION 'Máximo 30 campañas activas'; END IF;
 IF nullif(p_input->>'offer_id','') IS NOT NULL THEN
  IF k NOT IN ('coupon','wheel','scratch','surprise','review','follow') THEN RAISE EXCEPTION 'Incentivo no compatible'; END IF;
  SELECT id INTO o FROM public.business_offers WHERE id=(p_input->>'offer_id')::uuid AND business_id=p_business AND archived_at IS NULL AND NOT growth_managed AND NOT growth_attached FOR UPDATE;
  IF NOT FOUND OR EXISTS(SELECT 1 FROM public.offer_receipts r WHERE r.offer_id=o) THEN RAISE EXCEPTION 'El incentivo requiere una campaña nueva sin entregas'; END IF;
  UPDATE public.business_offers SET growth_attached=true WHERE id=o;
  linked:=true;
 ELSE
  INSERT INTO public.business_offers(business_id,created_by,title,preview,details,kind,valid_from,valid_until,growth_managed)
  VALUES(p_business,auth.uid(),n,left(v_prize,120),'Consulta las condiciones y participa desde el detalle de tu tarjeta.','offer',(p_input->>'start')::date,(p_input->>'end')::date,true) RETURNING id INTO o;
 END IF;
 INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,weekdays,start_time,end_time,multiplier,win_percent,prize_options,bonus_kind,bonus_units,receipt_required,target,cap,validity_days,participation_frequency,action_url,action_message)
 VALUES(p_business,o,k,n,v_prize,s,e,z,ARRAY(SELECT jsonb_array_elements_text(coalesce(p_input->'weekdays','[1,2,3,4,5,6,7]'::jsonb))::int),
 coalesce((p_input->>'start_time')::time,'00:00'),coalesce((p_input->>'end_time')::time,'24:00'),
 coalesce((p_input->>'multiplier')::int,2),CASE WHEN jsonb_array_length(opts)>0 THEN total ELSE coalesce((p_input->>'win_percent')::int,50) END,opts,bonus_type,bonus_amount,linked,coalesce((p_input->>'target')::int,5),
 coalesce((p_input->>'cap')::int,100),coalesce((p_input->>'validity_days')::int,7),frequency,CASE WHEN k IN ('review','follow') THEN public.experience_link_url(p_input->>'action_url') END,CASE WHEN k IN ('review','follow') THEN public.experience_link_message(k,p_input->>'action_message') END) RETURNING * INTO c;
 IF c.start_time>=c.end_time OR cardinality(c.weekdays)=0 OR NOT c.weekdays<@ARRAY[1,2,3,4,5,6,7] THEN RAISE EXCEPTION 'Horario no válido'; END IF;
 ELSIF p_input->>'action' IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created_at DESC) FROM
 (SELECT c0.id,c0.offer_id,c0.kind,c0.title,c0.prize,c0.prize_options,c0.win_percent,c0.receipt_required,c0.starts_at,c0.ends_at,c0.disabled_at,c0.zone,c0.cap,c0.created_at,c0.participation_frequency,c0.bonus_kind,c0.bonus_units,c0.validity_days,c0.weekdays,c0.start_time,c0.end_time,c0.multiplier,c0.target,c0.action_url,c0.action_message,public.manager_experience_stats(c0.id) AS stats FROM public.growth_campaigns c0 WHERE c0.business_id=p_business AND c0.offer_id IS NOT NULL AND c0.owner_archived_at IS NULL ORDER BY c0.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
DROP FUNCTION public.manager_stamp_milestones(uuid);
CREATE OR REPLACE FUNCTION public.manager_stamp_milestones(uuid);
CREATE FUNCTION public.manager_stamp_milestones(p_business uuid)
RETURNS TABLE(id uuid,"position" integer,cycle_size integer,label text,active boolean,kind text,prize_options jsonb,cap integer,validity_days integer,awarded bigint,game_campaign_id uuid,game_title text,reward_option_id uuid,stats jsonb,action_url text,action_message text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY SELECT r.id,r.position,r.cycle_size,coalesce(o.label,public.stamp_game_label(c.kind)),r.active,coalesce(c.kind,'coupon'),c.prize_options,c.cap,c.validity_days,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won),c.id,c.title,r.reward_option_id,
 CASE WHEN c.id IS NOT NULL THEN public.manager_experience_stats(c.id) ELSE (SELECT jsonb_build_object('participations',count(*),'customers',count(DISTINCT membership_id),'wins',count(*),'redeemed',count(*) FILTER(WHERE transaction_id IS NOT NULL),'pending',count(*) FILTER(WHERE transaction_id IS NULL),'expired',0,'by_prize','{}'::jsonb) FROM public.stamp_milestone_grants WHERE rule_id=r.id) END,c.action_url,c.action_message
 FROM public.stamp_milestone_rules r LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 WHERE r.business_id=p_business AND r.owner_archived_at IS NULL AND (c.id IS NULL OR c.owner_archived_at IS NULL) ORDER BY r.active DESC,r.position,r.created_at DESC;
END $$;
REVOKE ALL ON FUNCTION public.manager_stamp_milestones(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_stamp_milestones(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.growth_customer(p_membership uuid,p_action text,p_campaign uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;c public.growth_campaigns%rowtype;g public.growth_entries%rowtype;win boolean;ref uuid; opt jsonb; idx integer; selected_idx integer; selected_label text; draw numeric; cumulative integer:=0; selected_kind text:='coupon';selected_units integer:=0; tx uuid;grant_row public.stamp_milestone_grants%rowtype;game_id uuid;threshold integer:=0;cap_reached boolean;regular_rows jsonb;daily_prizes jsonb;day_key integer:=0;link_rows jsonb;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid();
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 IF p_action IN ('link_open','link_dismiss') THEN
  SELECT * INTO c FROM public.growth_campaigns WHERE id=p_campaign AND business_id=m.business_id AND kind IN ('review','follow') FOR UPDATE;
  IF NOT FOUND OR NOT public.experience_link_eligible(c,m) THEN RAISE EXCEPTION 'Invitación no disponible'; END IF;
  INSERT INTO public.experience_link_responses(campaign_id,membership_id,response) VALUES(c.id,m.id,CASE WHEN p_action='link_open' THEN 'open' ELSE 'dismiss' END) ON CONFLICT DO NOTHING;
  RETURN jsonb_build_object('ok',true);
 END IF;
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
 IF NOT FOUND OR c.kind IN ('review','follow') THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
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
 WHERE c0.kind NOT IN ('review','follow') AND c0.offer_id IS NOT NULL AND c0.business_id=m.business_id AND (NOT c0.receipt_required OR EXISTS(SELECT 1 FROM public.offer_receipts rr WHERE rr.offer_id=c0.offer_id AND rr.customer_id=m.customer_id) OR g0.token IS NOT NULL) AND ((c0.disabled_at IS NULL AND now()>=c0.starts_at AND now()<c0.ends_at) OR (g0.won AND g0.redeemed_at IS NULL AND g0.expires_at>now()))),'[]'::jsonb) INTO regular_rows;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',ge.token,'offer_id',gc.offer_id,'kind',gc.kind,'title',gc.title,'prize',gc.prize,'target',0,'progress',0,
 'prize_options',gc.prize_options,'eligible',false,'win_percent',gc.win_percent,'zone',gc.zone,'weekdays',gc.weekdays,'start_time',gc.start_time,'end_time',gc.end_time,
 'participation_frequency','daily','entry',to_jsonb(ge)-'redeemed_by'-'membership_id') ORDER BY ge.created_at DESC),'[]'::jsonb) INTO daily_prizes
 FROM public.growth_entries ge JOIN public.growth_campaigns gc ON gc.id=ge.campaign_id
 WHERE ge.membership_id=m.id AND gc.business_id=m.business_id AND gc.offer_id IS NOT NULL AND gc.participation_frequency='daily'
 AND ge.threshold_total=0 AND ge.participation_day<>((now() AT TIME ZONE gc.zone)::date-DATE '2000-01-01') AND ge.won AND ge.bonus_kind='coupon' AND ge.redeemed_at IS NULL AND ge.expires_at>now();
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',lc.id,'offer_id',lc.offer_id,'kind',lc.kind,'title',lc.title,'prize',lc.prize,'action_url',lc.action_url,'action_message',lc.action_message,'eligible',true,'entry',NULL,'milestone_position',(SELECT min(sg.position) FROM public.stamp_milestone_grants sg JOIN public.stamp_milestone_rules sr ON sr.id=sg.rule_id WHERE sr.game_campaign_id=lc.id AND sg.membership_id=m.id AND sg.threshold_total<=m.total_earned)) ORDER BY lc.created_at DESC),'[]'::jsonb) INTO link_rows
 FROM public.growth_campaigns lc WHERE lc.business_id=m.business_id AND lc.kind IN ('review','follow') AND public.experience_link_eligible(lc,m) AND NOT EXISTS(SELECT 1 FROM public.experience_link_responses lr WHERE lr.campaign_id=lc.id AND lr.membership_id=m.id);
 RETURN regular_rows||daily_prizes||link_rows||coalesce((
  SELECT jsonb_agg(jsonb_build_object('id',sg.id,'offer_id',NULL,'kind',gc.kind,'title',gc.title,'prize',gc.prize,'target',0,'progress',0,
   'prize_options',gc.prize_options,'eligible',true,'win_percent',gc.win_percent,'zone',gc.zone,'weekdays',gc.weekdays,
   'start_time',gc.start_time,'end_time',gc.end_time,'milestone_position',sg.position,
   'entry',CASE WHEN ge.token IS NULL THEN NULL ELSE to_jsonb(ge)-'redeemed_by'-'membership_id' END) ORDER BY sg.threshold_total)
  FROM public.stamp_milestone_grants sg JOIN public.stamp_milestone_rules sr ON sr.id=sg.rule_id
  JOIN public.growth_campaigns gc ON gc.id=sr.game_campaign_id AND gc.business_id=m.business_id
  LEFT JOIN public.growth_entries ge ON ge.campaign_id=gc.id AND ge.membership_id=m.id AND ge.threshold_total=sg.threshold_total
  WHERE gc.kind NOT IN ('review','follow') AND sg.membership_id=m.id AND m.total_earned>=sg.threshold_total
  AND (ge.token IS NULL OR (ge.won AND ge.redeemed_at IS NULL AND ge.expires_at>now()))
 ),'[]'::jsonb);
END $$;
