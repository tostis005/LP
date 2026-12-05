-- One set of reward procedures for all locations, including existing single-store callers.
ALTER TABLE public.growth_entries ADD COLUMN IF NOT EXISTS redeemed_business_id uuid REFERENCES public.businesses(id);
ALTER TABLE public.automation_bonus_claims ADD COLUMN IF NOT EXISTS operation_business_id uuid REFERENCES public.businesses(id);
CREATE INDEX IF NOT EXISTS shared_loyalty_program_owner_idx ON public.shared_loyalty_locations(program_business_id);
CREATE OR REPLACE FUNCTION public.staff_claim_stamp_milestone_at(p_location uuid,p_grant uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.stamp_milestone_grants%rowtype; m public.loyalty_memberships%rowtype; v_tx uuid; v_cost integer;
BEGIN
 SELECT * INTO g FROM public.stamp_milestone_grants WHERE id=p_grant;
 IF NOT FOUND OR EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE id=g.rule_id AND game_campaign_id IS NOT NULL) THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=g.membership_id FOR UPDATE;
 IF NOT FOUND OR NOT public.loyalty_location_matches(m.business_id,coalesce(p_location,m.business_id)) OR NOT public.is_business_staff(coalesce(p_location,m.business_id)) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active)
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT * INTO g FROM public.stamp_milestone_grants WHERE id=p_grant FOR UPDATE;
 IF m.total_earned<g.threshold_total OR (g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions WHERE reversal_of=g.transaction_id))
 THEN RAISE EXCEPTION 'Premio no disponible o ya canjeado'; END IF;
 -- El coste queda fijado al canjear (si no existe el regalo, conserva el coste emitido).
 SELECT cost_cents INTO v_cost FROM public.milestone_reward_options WHERE id=g.reward_option_id AND business_id=m.business_id;
 IF NOT FOUND THEN v_cost:=g.cost_cents; END IF;
 INSERT INTO public.loyalty_transactions(business_id,operation_business_id,membership_id,employee_id,kind,amount_delta)
 VALUES(m.business_id,coalesce(p_location,m.business_id),m.id,auth.uid(),'redeem',0) RETURNING id INTO v_tx;
 UPDATE public.reward_redemptions SET reward_option_id=NULL,milestone_reward_option_id=g.reward_option_id,reward_label=g.label,cost_cents=v_cost,retail_cents=g.retail_cents WHERE transaction_id=v_tx;
 UPDATE public.stamp_milestone_grants SET transaction_id=v_tx WHERE id=g.id;
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.stamp_milestone_details_at(p_location uuid,p_membership uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership;
 IF NOT FOUND OR auth.uid() IS NULL OR NOT (m.customer_id=auth.uid() OR (public.loyalty_location_matches(m.business_id,coalesce(p_location,m.business_id)) AND public.is_business_staff(coalesce(p_location,m.business_id))))
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN jsonb_build_object(
 'rules',coalesce((SELECT jsonb_agg(jsonb_build_object('position',r.position,'label',coalesce(o.label,public.stamp_game_label(c.kind)),'kind',coalesce(c.kind,'coupon')) ORDER BY r.position)
 FROM public.stamp_milestone_rules r LEFT JOIN public.milestone_reward_options o ON o.id=r.reward_option_id AND o.active LEFT JOIN public.growth_campaigns c ON c.id=r.game_campaign_id
 WHERE r.business_id=m.business_id AND r.active AND NOT r.communication AND (o.id IS NOT NULL OR c.id IS NOT NULL)),'[]'::jsonb),
 'grants',coalesce((SELECT jsonb_agg(jsonb_build_object('id',g.id,'label',g.label,'position',g.position,'issued_at',g.issued_at,
 'available',m.total_earned>=g.threshold_total AND (g.transaction_id IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)),
 'redeemed',g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)) ORDER BY g.issued_at DESC,g.threshold_total DESC)
 FROM public.stamp_milestone_grants g JOIN public.stamp_milestone_rules r ON r.id=g.rule_id WHERE g.membership_id=m.id AND r.game_campaign_id IS NULL),'[]'::jsonb));
END $$;
CREATE OR REPLACE FUNCTION public.growth_staff_at(p_location uuid,p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.growth_entries%rowtype;c public.growth_campaigns%rowtype;
BEGIN
 SELECT * INTO g FROM public.growth_entries WHERE token=p_token FOR UPDATE;
 SELECT * INTO c FROM public.growth_campaigns WHERE id=g.campaign_id;
 IF c.id IS NULL OR NOT public.loyalty_location_matches(c.business_id,coalesce(p_location,c.business_id)) OR NOT coalesce(public.is_business_staff(coalesce(p_location,c.business_id)),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=c.business_id AND active) THEN RAISE EXCEPTION 'Cupón no disponible' USING ERRCODE='42501'; END IF;
 IF g.threshold_total>0 THEN
  PERFORM 1 FROM public.loyalty_memberships m WHERE m.id=g.membership_id AND m.business_id=c.business_id AND m.total_earned>=g.threshold_total FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'El sello que desbloqueó este premio ya no está disponible'; END IF;
 END IF;
 IF g.bonus_kind<>'coupon' OR NOT g.won OR g.redeemed_at IS NOT NULL OR g.expires_at<=now() THEN RAISE EXCEPTION 'Cupón caducado o ya canjeado'; END IF;
 IF p_redeem THEN UPDATE public.growth_entries SET redeemed_at=now(),redeemed_by=auth.uid(),redeemed_business_id=coalesce(p_location,c.business_id) WHERE token=p_token; END IF;
 RETURN jsonb_build_object('title',c.title,'prize',coalesce(g.prize_label,c.prize),'expires_at',g.expires_at,'redeemed',p_redeem);
END $$;
CREATE FUNCTION public.staff_reward_milestone_qr_at(p_location uuid,p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.stamp_milestone_grants%rowtype;m public.loyalty_memberships%rowtype;
BEGIN
 SELECT x.* INTO g FROM public.stamp_milestone_grants x JOIN public.stamp_milestone_rules r ON r.id=x.rule_id AND r.game_campaign_id IS NULL WHERE x.id=p_token;
 IF NOT FOUND THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=g.membership_id;
 IF NOT FOUND OR NOT public.loyalty_location_matches(m.business_id,coalesce(p_location,m.business_id)) OR NOT coalesce(public.is_business_staff(coalesce(p_location,m.business_id)),false) OR NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=m.business_id AND b.active) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF m.total_earned<g.threshold_total OR (g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)) THEN RAISE EXCEPTION 'Premio no disponible o ya canjeado'; END IF;
 IF p_redeem THEN PERFORM public.staff_claim_stamp_milestone_at(p_location,g.id); END IF;
 RETURN jsonb_build_object('title','Premio por sello','prize',g.label,'redeemed',p_redeem);
END $$;
CREATE OR REPLACE FUNCTION public.staff_claim_automation_bonus_at(p_location uuid,p_rule uuid,p_membership uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_rule public.automation_rules%rowtype;v_member public.loyalty_memberships%rowtype;
BEGIN
 SELECT * INTO v_rule FROM public.automation_rules WHERE id=p_rule;
 SELECT * INTO v_member FROM public.loyalty_memberships WHERE id=p_membership FOR UPDATE;
 IF NOT FOUND OR v_rule.id IS NULL OR v_rule.business_id IS DISTINCT FROM v_member.business_id
  OR NOT v_rule.active OR v_rule.trigger_kind<>'stamps' OR v_rule.staff_instruction=''
  OR v_member.total_earned<v_rule.target_stamps
  OR NOT EXISTS(SELECT 1 FROM public.automation_queue q
     WHERE q.rule_id=p_rule AND q.membership_id=p_membership)
  OR now()>v_member.created_at+make_interval(days=>v_rule.window_days)
  OR NOT public.loyalty_location_matches(v_member.business_id,coalesce(p_location,v_member.business_id)) OR NOT public.is_business_staff(coalesce(p_location,v_member.business_id))
  OR NOT EXISTS(SELECT 1 FROM public.loyalty_programs p
                WHERE p.business_id=v_member.business_id AND p.type='stamps')
 THEN RAISE EXCEPTION 'Este regalo no está disponible para esta tarjeta'; END IF;
 INSERT INTO public.automation_bonus_claims(rule_id,membership_id,claimed_by,operation_business_id)
 VALUES(p_rule,p_membership,auth.uid(),coalesce(p_location,v_member.business_id))
 ON CONFLICT(rule_id,membership_id) DO NOTHING;
 IF NOT FOUND THEN RAISE EXCEPTION 'Este regalo especial ya fue entregado'; END IF;
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.staff_card_context_at(p_location uuid,p_membership uuid)
RETURNS TABLE(customer_label text,joined_at timestamptz,verified_visits bigint,
 earned_total integer,staff_notes jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 RETURN QUERY
 SELECT
  CASE WHEN nullif(btrim(coalesce(p.full_name,'')),'') IS NULL THEN 'Cliente'::text ELSE
   (split_part(btrim(p.full_name),' ',1) ||
    CASE WHEN split_part(btrim(p.full_name),' ',2)<>'' THEN
     ' '||upper(left(split_part(btrim(p.full_name),' ',2),1))||'.' ELSE '' END)::text
  END,
  m.created_at,
  (SELECT count(*) FROM public.loyalty_transactions t
   WHERE t.membership_id=m.id AND t.kind='earn'
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)),
  m.total_earned,
  COALESCE((SELECT jsonb_agg(jsonb_build_object(
    'rule_id',r.id,'name',r.name,'target',r.target_stamps,
    'expires_at',m.created_at+make_interval(days=>r.window_days),
    'instruction',r.staff_instruction,
    'redeemed',EXISTS(SELECT 1 FROM public.automation_bonus_claims c
       WHERE c.rule_id=r.id AND c.membership_id=m.id)
   ) ORDER BY r.target_stamps)
   FROM public.automation_rules r
   WHERE r.business_id=m.business_id AND r.active AND r.trigger_kind='stamps'
    AND r.staff_instruction<>'' AND now()<=m.created_at+make_interval(days=>r.window_days)
    AND (m.total_earned<r.target_stamps OR EXISTS(
      SELECT 1 FROM public.automation_queue q WHERE q.rule_id=r.id AND q.membership_id=m.id))
    AND EXISTS(SELECT 1 FROM public.loyalty_programs pr
       WHERE pr.business_id=m.business_id AND pr.type='stamps')
  ),'[]'::jsonb)
 FROM public.loyalty_memberships m JOIN public.profiles p ON p.id=m.customer_id
 WHERE m.id=p_membership AND public.loyalty_location_matches(m.business_id,coalesce(p_location,m.business_id)) AND public.is_business_staff(coalesce(p_location,m.business_id))
 AND EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=m.business_id AND b.active);
END $$;
REVOKE ALL ON FUNCTION public.staff_claim_stamp_milestone_at(uuid,uuid),public.stamp_milestone_details_at(uuid,uuid),public.growth_staff_at(uuid,uuid,boolean),public.staff_reward_milestone_qr_at(uuid,uuid,boolean),public.staff_claim_automation_bonus_at(uuid,uuid,uuid),public.staff_card_context_at(uuid,uuid) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.staff_claim_stamp_milestone(p_grant uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT public.staff_claim_stamp_milestone_at(NULL,p_grant) $$;
CREATE OR REPLACE FUNCTION public.stamp_milestone_details(p_membership uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.stamp_milestone_details_at(NULL,p_membership) $$;
CREATE OR REPLACE FUNCTION public.growth_staff(p_token uuid,p_redeem boolean)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT public.growth_staff_at(NULL,p_token,p_redeem) $$;
CREATE OR REPLACE FUNCTION public.staff_reward_milestone_qr(p_token uuid,p_redeem boolean)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT public.staff_reward_milestone_qr_at(NULL,p_token,p_redeem) $$;
CREATE OR REPLACE FUNCTION public.staff_claim_automation_bonus(p_rule uuid,p_membership uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT public.staff_claim_automation_bonus_at(NULL,p_rule,p_membership) $$;
CREATE OR REPLACE FUNCTION public.staff_card_context(p_membership uuid)
RETURNS TABLE(customer_label text,joined_at timestamptz,verified_visits bigint,earned_total integer,staff_notes jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT * FROM public.staff_card_context_at(NULL,p_membership) $$;

CREATE OR REPLACE FUNCTION public.staff_shared_card(p_token uuid,p_voucher boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype; v public.reward_vouchers%rowtype; p public.loyalty_programs%rowtype; b public.businesses%rowtype; locations jsonb; v_context record; v_location uuid;
BEGIN
 IF p_voucher IS TRUE THEN
  SELECT * INTO v FROM public.reward_vouchers WHERE token=p_token AND status='issued';
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=v.membership_id;
 ELSE
  SELECT * INTO m FROM public.loyalty_memberships WHERE card_token=p_token;
 END IF;
 IF m.id IS NULL OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=m.business_id) THEN RETURN NULL; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',l.id,'name',l.name) ORDER BY l.name,l.id),'[]'::jsonb) INTO locations
 FROM public.businesses l WHERE public.loyalty_location_matches(m.business_id,l.id) AND public.is_business_staff(l.id);
 IF jsonb_array_length(locations)=0 THEN RETURN NULL; END IF;
 v_location:=(locations->0->>'id')::uuid;
 SELECT * INTO v_context FROM public.staff_card_context_at(v_location,m.id);
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=m.business_id;
 SELECT * INTO b FROM public.businesses WHERE id=m.business_id;
 IF p_voucher IS TRUE AND (p.reward_cost<=0 OR m.balance<p.reward_cost) THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('membership_id',m.id,'business_id',b.id,'business_name',b.name,'customer_name',
  coalesce(v_context.customer_label,'Cliente'),
  'joined_at',v_context.joined_at,'visits',v_context.verified_visits,'earned_total',v_context.earned_total,'staff_notes',v_context.staff_notes,
  'milestones',public.stamp_milestone_details_at(v_location,m.id),
  'program_type',p.type,'balance',m.balance,'reward_label',p.reward_label,'reward_cost',p.reward_cost,'voucher_id',v.id,
  'require_purchase_amount',p.require_purchase_amount,'require_ticket_reference',p.require_ticket_reference,
  'max_stamps_per_action',p.max_stamps_per_action,'currency',b.currency,'locations',locations,
  'rewards',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',o.id,'label',o.label,'retail_cents',o.retail_cents) ORDER BY o.position,o.label),'[]'::jsonb) FROM public.reward_options o WHERE o.business_id=b.id AND o.active));
END $$;

CREATE FUNCTION public.staff_shared_special(p_token uuid,p_kind text,p_location uuid,p_redeem boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_program uuid; v_locations jsonb; v_result jsonb;
BEGIN
 IF p_kind='milestone' THEN
  SELECT m.business_id INTO v_program FROM public.stamp_milestone_grants g JOIN public.loyalty_memberships m ON m.id=g.membership_id WHERE g.id=p_token;
 ELSIF p_kind='coupon' THEN
  SELECT c.business_id INTO v_program FROM public.growth_entries e JOIN public.growth_campaigns c ON c.id=e.campaign_id WHERE e.token=p_token;
 ELSE RAISE EXCEPTION 'Tipo de premio no válido'; END IF;
 IF v_program IS NULL OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_program) THEN RETURN NULL; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',b.id,'name',b.name) ORDER BY b.name,b.id),'[]'::jsonb) INTO v_locations
 FROM public.businesses b WHERE public.loyalty_location_matches(v_program,b.id) AND public.is_business_staff(b.id);
 IF jsonb_array_length(v_locations)=0 THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 IF p_redeem IS TRUE AND p_location IS NULL THEN RAISE EXCEPTION 'Selecciona el establecimiento'; END IF;
 p_location:=coalesce(p_location,(v_locations->0->>'id')::uuid);
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(v_locations) x WHERE (x->>'id')::uuid=p_location) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 v_result:=CASE WHEN p_kind='milestone' THEN public.staff_reward_milestone_qr_at(p_location,p_token,p_redeem) ELSE public.growth_staff_at(p_location,p_token,p_redeem) END;
 RETURN v_result||jsonb_build_object('locations',v_locations);
END $$;
REVOKE ALL ON FUNCTION public.staff_shared_special(uuid,text,uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_shared_special(uuid,text,uuid,boolean) TO authenticated;

CREATE FUNCTION public.staff_shared_claim(p_location uuid,p_membership uuid,p_grant uuid,p_rule uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_program uuid;
BEGIN
 SELECT m.business_id INTO v_program FROM public.loyalty_memberships m WHERE m.id=p_membership;
 IF v_program IS NULL OR NOT public.loyalty_location_matches(v_program,p_location) OR NOT public.is_business_staff(p_location)
 OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_program) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_grant IS NOT NULL AND p_rule IS NULL AND EXISTS(SELECT 1 FROM public.stamp_milestone_grants g WHERE g.id=p_grant AND g.membership_id=p_membership) THEN
  PERFORM public.staff_claim_stamp_milestone_at(p_location,p_grant);
 ELSIF p_rule IS NOT NULL AND p_grant IS NULL THEN
  PERFORM public.staff_claim_automation_bonus_at(p_location,p_rule,p_membership);
 ELSE RAISE EXCEPTION 'Premio no disponible'; END IF;
 RETURN public.stamp_milestone_details_at(p_location,p_membership);
END $$;
REVOKE ALL ON FUNCTION public.staff_shared_claim(uuid,uuid,uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_shared_claim(uuid,uuid,uuid,uuid) TO authenticated;

-- The common configuration is explicitly activated by a platform admin. A
-- historical branch card is a hard blocker; active groups cannot be relinked.
CREATE OR REPLACE FUNCTION public.admin_shared_program_plan(p_business uuid,p_locations uuid[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_saved uuid[]; v_selected uuid[]; v_result jsonb;
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no encontrado'; END IF;
 SELECT d.location_ids INTO v_saved FROM public.shared_loyalty_program_drafts d WHERE d.program_business_id=v_root;
 v_selected:=coalesce(p_locations,v_saved,ARRAY[v_root]);
 IF cardinality(v_selected) NOT BETWEEN 1 AND 100 OR array_position(v_selected,NULL::uuid) IS NOT NULL
 OR NOT(v_root=ANY(v_selected)) THEN RAISE EXCEPTION 'Selecciona la empresa matriz y hasta 99 sucursales'; END IF;
 SELECT ARRAY(SELECT DISTINCT unnest(v_selected) ORDER BY 1) INTO v_selected;
 IF p_locations IS NOT NULL AND EXISTS(
  SELECT 1 FROM unnest(v_selected) x(id) LEFT JOIN public.businesses b ON b.id=x.id
  WHERE b.id IS NULL OR (b.id<>v_root AND b.parent_business_id IS DISTINCT FROM v_root)
 ) THEN RAISE EXCEPTION 'Selecciona establecimientos del mismo grupo'; END IF;
 WITH root AS (
  SELECT b.id,b.active,b.public_listing,b.currency,p.type FROM public.businesses b
  LEFT JOIN public.loyalty_programs p ON p.business_id=b.id WHERE b.id=v_root
 ), members AS (
  SELECT m.business_id,count(*) AS cards,count(*) FILTER(WHERE m.balance>0) AS cards_with_balance
  FROM public.loyalty_memberships m WHERE m.business_id=ANY(v_selected) GROUP BY m.business_id
 ), locations AS (
  SELECT b.id,b.name,b.active,b.public_listing,b.currency,p.type AS program_type,
   coalesce(m.cards,0) AS cards,coalesce(m.cards_with_balance,0) AS cards_with_balance,
   b.id=ANY(v_selected) AS selected,
   CASE WHEN NOT b.active THEN 'inactivo'
    WHEN p.type IS NULL OR r.type IS NULL THEN 'sin_programa'
    WHEN b.currency IS DISTINCT FROM r.currency THEN 'moneda_distinta'
    WHEN p.type IS DISTINCT FROM r.type THEN 'tipo_distinto'
    ELSE NULL END AS issue
  FROM public.businesses b CROSS JOIN root r
  LEFT JOIN public.loyalty_programs p ON p.business_id=b.id
  LEFT JOIN members m ON m.business_id=b.id
  WHERE b.id=v_root OR b.parent_business_id=v_root
 ), conflicts AS (
  SELECT m.customer_id FROM public.loyalty_memberships m
  WHERE m.business_id=ANY(v_selected) GROUP BY m.customer_id HAVING count(DISTINCT m.business_id)>1
 )
 SELECT jsonb_build_object(
  'root',v_root,'root_name',(SELECT b.name FROM public.businesses b WHERE b.id=v_root),
  'saved',v_saved IS NOT NULL,'selected',to_jsonb(v_selected),
  'active',EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_root),
  'locations',(SELECT coalesce(jsonb_agg(to_jsonb(l) ORDER BY (l.id<>v_root),l.name,l.id),'[]'::jsonb) FROM locations l),
  'outside_group',(SELECT count(*) FROM unnest(v_selected) x(id) WHERE NOT EXISTS(SELECT 1 FROM locations l WHERE l.id=x.id)),
  'incompatible',(SELECT count(*) FROM locations l WHERE l.selected AND l.issue IS NOT NULL),
  'root_published',(SELECT active AND public_listing FROM root),
  'existing_branch_cards',(SELECT coalesce(sum(cards),0) FROM locations l WHERE l.selected AND l.id<>v_root),
  'existing_branch_balances',(SELECT coalesce(sum(cards_with_balance),0) FROM locations l WHERE l.selected AND l.id<>v_root),
  'duplicate_customers',(SELECT count(*) FROM conflicts)
 ) INTO v_result;
 RETURN v_result;
END $$;
CREATE OR REPLACE FUNCTION public.admin_save_shared_program_plan(p_business uuid,p_locations uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_plan jsonb; v_root uuid; v_selected uuid[];
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_locations IS NULL THEN RAISE EXCEPTION 'Selecciona los establecimientos'; END IF;
 PERFORM pg_advisory_xact_lock(71934211);
 v_plan:=public.admin_shared_program_plan(p_business,p_locations);
 v_root:=(v_plan->>'root')::uuid;
 IF (v_plan->>'active')::boolean THEN RAISE EXCEPTION 'El programa ya está activo; cambiarlo requiere una migración'; END IF;
 SELECT array_agg(x::uuid ORDER BY x::uuid) INTO v_selected FROM jsonb_array_elements_text(v_plan->'selected') x;
 IF cardinality(v_selected)=1 THEN
  DELETE FROM public.shared_loyalty_program_drafts WHERE program_business_id=v_root;
 ELSE
  IF (v_plan->>'incompatible')::integer>0 OR (v_plan->>'outside_group')::integer>0 THEN
   RAISE EXCEPTION 'Los establecimientos deben estar activos y tener el mismo tipo de programa y moneda';
  END IF;
  INSERT INTO public.shared_loyalty_program_drafts(program_business_id,location_ids,updated_by)
  VALUES(v_root,v_selected,auth.uid()) ON CONFLICT(program_business_id) DO UPDATE
  SET location_ids=excluded.location_ids,updated_by=excluded.updated_by,updated_at=now();
 END IF;
 RETURN public.admin_shared_program_plan(v_root,NULL);
END $$;
CREATE FUNCTION public.admin_activate_shared_program(p_business uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 PERFORM public.activate_shared_loyalty_program(p_business);
 RETURN public.admin_shared_program_plan(p_business,NULL);
END $$;
REVOKE ALL ON FUNCTION public.admin_activate_shared_program(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_activate_shared_program(uuid) TO authenticated;
