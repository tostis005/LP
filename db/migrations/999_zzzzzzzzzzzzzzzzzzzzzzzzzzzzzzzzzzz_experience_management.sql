-- Owner management preserves entry tokens and historical prize indices.
ALTER TABLE public.growth_campaigns ADD COLUMN owner_archived_at timestamptz;
ALTER TABLE public.stamp_milestone_rules ADD COLUMN owner_archived_at timestamptz;
CREATE FUNCTION public.manager_experience_stats(p_campaign uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('participations',count(*),'customers',count(DISTINCT membership_id),'wins',count(*) FILTER(WHERE won),'redeemed',count(*) FILTER(WHERE won AND redeemed_at IS NOT NULL),'pending',count(*) FILTER(WHERE won AND redeemed_at IS NULL AND expires_at>now()),'expired',count(*) FILTER(WHERE won AND redeemed_at IS NULL AND expires_at<=now()),'by_prize',coalesce((SELECT jsonb_object_agg(prize_index::text,n) FROM (SELECT prize_index,count(*) n FROM public.growth_entries WHERE campaign_id=p_campaign AND won AND prize_index IS NOT NULL GROUP BY prize_index) x),'{}'::jsonb))
 FROM public.growth_entries WHERE campaign_id=p_campaign
$$;
REVOKE ALL ON FUNCTION public.manager_experience_stats(uuid) FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.manager_edit_experience(p_business uuid,p_id uuid,p_config jsonb) RETURNS boolean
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
 ELSIF c.kind<>'multiplier' THEN
  bonus_type:=coalesce(p_config->>'bonus_kind','coupon');bonus_amount:=coalesce((p_config->>'bonus_units')::int,0);
  v_prize:=public.growth_bonus_label(p_business,bonus_type,bonus_amount,p_config->>'prize');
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
REVOKE ALL ON FUNCTION public.manager_edit_experience(uuid,uuid,jsonb) FROM PUBLIC,anon,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_edit_experience(uuid,uuid,jsonb) TO authenticated;
-- Direct stamp rewards have snapshot grants; changing their rule cannot rewrite earned rewards.
CREATE FUNCTION public.manager_edit_stamp_gift(p_business uuid,p_rule uuid,p_config jsonb) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.stamp_milestone_rules%rowtype;p public.loyalty_programs%rowtype;slot integer;reward uuid;
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=p_business FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Programa no disponible'; END IF;
 SELECT * INTO r FROM public.stamp_milestone_rules WHERE id=p_rule AND business_id=p_business AND game_campaign_id IS NULL AND owner_archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Regalo no encontrado'; END IF;
 IF p_config->>'action'='delete' THEN UPDATE public.stamp_milestone_rules SET active=false,owner_archived_at=now() WHERE id=r.id;RETURN true;END IF;
 IF p_config->>'action' IS DISTINCT FROM 'edit' OR NOT r.active THEN RAISE EXCEPTION 'Regalo desactivado'; END IF;
 slot:=(p_config->'positions'->>0)::int;reward:=(p_config->>'reward')::uuid;
 IF jsonb_array_length(p_config->'positions')<>1 OR slot IS NULL OR slot<1 OR slot>=p.reward_cost OR p.type<>'stamps' THEN RAISE EXCEPTION 'Selecciona un sello anterior al premio final'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.milestone_reward_options WHERE id=reward AND business_id=p_business AND active) THEN RAISE EXCEPTION 'Selecciona un regalo activo'; END IF;
 IF EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE business_id=p_business AND active AND position=slot AND id<>r.id) THEN RAISE EXCEPTION 'Sello ocupado'; END IF;
 UPDATE public.stamp_milestone_rules SET position=slot,reward_option_id=reward,cycle_size=p.reward_cost,created_at=now() WHERE id=r.id;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.manager_edit_stamp_gift(uuid,uuid,jsonb) FROM PUBLIC,anon,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_edit_stamp_gift(uuid,uuid,jsonb) TO authenticated;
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
 (SELECT c0.id,c0.offer_id,c0.kind,c0.title,c0.prize,c0.prize_options,c0.win_percent,c0.receipt_required,c0.starts_at,c0.ends_at,c0.disabled_at,c0.zone,c0.cap,c0.created_at,c0.participation_frequency,c0.bonus_kind,c0.bonus_units,c0.validity_days,c0.weekdays,c0.start_time,c0.end_time,c0.multiplier,c0.target,public.manager_experience_stats(c0.id) AS stats FROM public.growth_campaigns c0 WHERE c0.business_id=p_business AND c0.offer_id IS NOT NULL AND c0.owner_archived_at IS NULL ORDER BY c0.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
DROP FUNCTION public.manager_stamp_milestones(uuid);
CREATE FUNCTION public.manager_stamp_milestones(p_business uuid)
RETURNS TABLE(id uuid,"position" integer,cycle_size integer,label text,active boolean,kind text,prize_options jsonb,cap integer,validity_days integer,awarded bigint,game_campaign_id uuid,game_title text,reward_option_id uuid,stats jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT (coalesce(public.is_business_manager(p_business),false) OR coalesce(public.is_platform_admin(),false)) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY SELECT r.id,r.position,r.cycle_size,coalesce(o.label,public.stamp_game_label(c.kind)),r.active,coalesce(c.kind,'coupon'),c.prize_options,c.cap,c.validity_days,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won),c.id,c.title,r.reward_option_id,
 CASE WHEN c.id IS NOT NULL THEN public.manager_experience_stats(c.id) ELSE (SELECT jsonb_build_object('participations',count(*),'customers',count(DISTINCT membership_id),'wins',count(*),'redeemed',count(*) FILTER(WHERE transaction_id IS NOT NULL),'pending',count(*) FILTER(WHERE transaction_id IS NULL),'expired',0,'by_prize','{}'::jsonb) FROM public.stamp_milestone_grants WHERE rule_id=r.id) END
 FROM public.stamp_milestone_rules r LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 WHERE r.business_id=p_business AND r.owner_archived_at IS NULL AND (c.id IS NULL OR c.owner_archived_at IS NULL) ORDER BY r.active DESC,r.position,r.created_at DESC;
END $$;
REVOKE ALL ON FUNCTION public.manager_stamp_milestones(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_stamp_milestones(uuid) TO authenticated;
