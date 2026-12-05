-- The program owner is authoritative. Branch managers keep their local
-- administration and reports but cannot edit a shadow loyalty program.
CREATE FUNCTION public.business_shared_config(p_business uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_owner uuid;
BEGIN
 IF NOT public.is_business_manager(p_business) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 v_owner:=public.shared_loyalty_owner(p_business);
 IF v_owner=p_business THEN RETURN NULL; END IF;
 RETURN (SELECT jsonb_build_object('id',b.id,'name',b.name,'program',to_jsonb(p))
 FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id WHERE b.id=v_owner);
END $$;
REVOKE ALL ON FUNCTION public.business_shared_config(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_shared_config(uuid) TO authenticated;

CREATE FUNCTION public.guard_shared_program_edit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 v_id:=CASE WHEN TG_OP='DELETE' THEN OLD.business_id ELSE NEW.business_id END;
 IF public.shared_loyalty_owner(v_id)<>v_id THEN RAISE EXCEPTION 'El programa de fidelización se configura en la empresa matriz'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_shared_program_edit BEFORE INSERT OR UPDATE OR DELETE ON public.loyalty_programs
 FOR EACH ROW EXECUTE FUNCTION public.guard_shared_program_edit();
CREATE TRIGGER guard_shared_reward_edit BEFORE INSERT OR UPDATE OR DELETE ON public.reward_options
 FOR EACH ROW EXECUTE FUNCTION public.guard_shared_program_edit();
CREATE TRIGGER guard_shared_milestone_edit BEFORE INSERT OR UPDATE OR DELETE ON public.milestone_reward_options
 FOR EACH ROW EXECUTE FUNCTION public.guard_shared_program_edit();

CREATE OR REPLACE FUNCTION public.business_dashboard_metrics(p_business uuid,p_days integer)
RETURNS TABLE(metric text,current_value numeric,previous_value numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days NOT BETWEEN 1 AND 365 OR
  NOT(public.is_business_manager(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'No autorizado o periodo inválido'; END IF;
 RETURN QUERY
 WITH periods AS (SELECT 0 AS idx UNION ALL SELECT 1),
 tx AS (
  SELECT t.* FROM public.loyalty_transactions t
   WHERE coalesce(t.operation_business_id,t.business_id)=p_business AND t.kind IN ('earn','redeem')
    AND t.created_at >= now()-make_interval(days=>2*p_days)
    AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
 ),
 tx_period AS (
  SELECT p.idx,
   count(t.id) FILTER(WHERE t.kind='earn')::numeric AS visits,
   coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0)::numeric AS awarded_units,
   count(t.id) FILTER(WHERE t.kind='redeem')::numeric AS redeems,
   count(DISTINCT t.membership_id) FILTER(WHERE t.kind='earn')::numeric AS buyers,
   coalesce(sum(t.purchase_cents) FILTER(WHERE t.kind='earn' AND t.purchase_cents>0),0)::numeric AS sales,
   count(t.id) FILTER(WHERE t.kind='earn' AND t.purchase_cents IS NULL)::numeric AS missing_sales
  FROM periods p LEFT JOIN tx t ON
   t.created_at>=now()-make_interval(days=>(p.idx+1)*p_days)
   AND t.created_at<now()-make_interval(days=>p.idx*p_days)
  GROUP BY p.idx
 ),
 member_period AS (
  SELECT p.idx,count(m.id)::numeric AS new_clients
   FROM periods p LEFT JOIN public.loyalty_memberships m ON
    coalesce(m.signup_business_id,m.business_id)=p_business AND m.created_at>=now()-make_interval(days=>(p.idx+1)*p_days)
    AND m.created_at<now()-make_interval(days=>p.idx*p_days)
   GROUP BY p.idx
 ),
 reward_period AS (
  SELECT p.idx,coalesce(sum(r.cost_cents),0)::numeric AS costs,
   count(r.id) FILTER(WHERE r.cost_cents IS NULL)::numeric AS missing_costs
  FROM periods p LEFT JOIN public.reward_redemptions r
   ON EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.id=r.transaction_id AND coalesce(t.operation_business_id,t.business_id)=p_business)
    AND r.redeemed_at>=now()-make_interval(days=>(p.idx+1)*p_days)
    AND r.redeemed_at<now()-make_interval(days=>p.idx*p_days)
    AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=r.transaction_id)
   GROUP BY p.idx
 ),
 vals AS (
  SELECT p.idx,m.new_clients,t.visits,t.awarded_units,t.redeems,t.buyers,t.sales,t.missing_sales,
   r.costs,r.missing_costs,
   CASE WHEN t.buyers=0 THEN 0 ELSE round(t.visits/t.buyers,2) END AS frequency
  FROM periods p JOIN tx_period t ON t.idx=p.idx
   JOIN member_period m ON m.idx=p.idx JOIN reward_period r ON r.idx=p.idx
 )
 SELECT v.metric,
  max(CASE WHEN p.idx=0 THEN v.value END) AS current_value,
  max(CASE WHEN p.idx=1 THEN v.value END) AS previous_value
 FROM vals p CROSS JOIN LATERAL (VALUES
  ('new_customers',p.new_clients),('visits',p.visits),('awarded_units',p.awarded_units),('redemptions',p.redeems),
  ('active_customers',p.buyers),('frequency',p.frequency),
  ('sales_cents',p.sales),('reward_cost_cents',p.costs),
  ('unpriced_purchases',p.missing_sales),('unpriced_rewards',p.missing_costs)
 ) v(metric,value)
 GROUP BY v.metric ORDER BY v.metric;
END $$;
CREATE OR REPLACE FUNCTION public.business_growth_summary(p_business uuid,p_days integer)
RETURNS TABLE(metric text,current_value numeric,previous_value numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days NOT IN (7,30,90) OR
 NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado o periodo inválido';
 END IF;
 RETURN QUERY
 WITH windows AS (
  SELECT 0 AS idx,now()-make_interval(days=>p_days) AS start_at,now() AS end_at
  UNION ALL
  SELECT 1,now()-make_interval(days=>2*p_days),now()-make_interval(days=>p_days)
 ), memberships AS (
  SELECT w.idx,t.membership_id,
   count(*) FILTER (WHERE t.created_at>=w.start_at)::numeric AS visits_current,
   count(*)::numeric AS visits_90,
   COALESCE(sum(t.amount_delta) FILTER (WHERE t.created_at>=w.start_at),0)::numeric AS units_current
  FROM windows w JOIN public.loyalty_transactions t
   ON coalesce(t.operation_business_id,t.business_id)=p_business AND t.kind='earn'
   AND t.created_at>=w.end_at-interval '90 days' AND t.created_at<w.end_at
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
  GROUP BY w.idx,t.membership_id
 ), totals AS (
  SELECT w.idx,
   count(m.membership_id) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0)::numeric AS habitual,
   COALESCE(sum(m.units_current) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0),0)::numeric AS units_habitual,
   COALESCE(sum(m.visits_current) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0),0)::numeric AS visits_habitual,
   (SELECT count(*)::numeric FROM public.loyalty_memberships lm
     WHERE coalesce(lm.signup_business_id,lm.business_id)=p_business AND lm.created_at>=w.start_at AND lm.created_at<w.end_at) AS signup
  FROM windows w LEFT JOIN memberships m ON m.idx=w.idx
  GROUP BY w.idx,w.start_at,w.end_at
 ), values AS (
  SELECT idx,signup,habitual,
    CASE WHEN habitual=0 THEN 0 ELSE round(units_habitual/habitual,2) END AS avg_units,
    CASE WHEN habitual=0 THEN 0 ELSE round(visits_habitual/habitual,2) END AS avg_visits
  FROM totals
 )
 SELECT v.metric,
  max(v.value) FILTER(WHERE x.idx=0),
  max(v.value) FILTER(WHERE x.idx=1)
 FROM values x CROSS JOIN LATERAL (VALUES
  ('new_customers'::text,x.signup),
  ('habitual_customers'::text,x.habitual),
  ('avg_units_habitual'::text,x.avg_units),
  ('avg_visits_habitual'::text,x.avg_visits)
 ) v(metric,value)
 GROUP BY v.metric ORDER BY v.metric;
END $$;
CREATE OR REPLACE FUNCTION public.business_growth_series(p_business uuid,p_days integer)
RETURNS TABLE(bucket_start date,new_customers bigint,habitual_customers bigint,awarded_units bigint,
 average_units numeric,verified_visits bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_step integer;
BEGIN
 IF p_days NOT IN (7,30,90) OR
  NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado o periodo inválido';
 END IF;
 v_step:=CASE p_days WHEN 7 THEN 1 WHEN 30 THEN 5 ELSE 15 END;
 RETURN QUERY
 WITH periods AS (
  SELECT (CURRENT_DATE-(p_days-1)+g*v_step)::date AS start_at,
    LEAST((CURRENT_DATE-(p_days-1)+(g+1)*v_step)::timestamptz,now()) AS end_at
  FROM generate_series(0,p_days/v_step-1) g
 ), per_customer AS (
  SELECT d.start_at,d.end_at,t.membership_id,
   count(*) FILTER (WHERE t.created_at>=d.start_at)::bigint AS recent_visits,
   COALESCE(sum(t.amount_delta) FILTER (WHERE t.created_at>=d.start_at),0)::bigint AS recent_units,
   count(t.id)::bigint AS visits_90
  FROM periods d
  JOIN public.loyalty_transactions t ON coalesce(t.operation_business_id,t.business_id)=p_business AND t.kind='earn'
   AND t.created_at>=d.end_at-interval '90 days' AND t.created_at<d.end_at
   AND NOT EXISTS (SELECT 1 FROM public.loyalty_transactions reversal WHERE reversal.reversal_of=t.id)
  GROUP BY d.start_at,d.end_at,t.membership_id
 )
 SELECT d.start_at,
  (SELECT count(*)::bigint FROM public.loyalty_memberships m
   WHERE coalesce(m.signup_business_id,m.business_id)=p_business AND m.created_at>=d.start_at AND m.created_at<d.end_at),
  count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0)::bigint,
  COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::bigint,
  COALESCE(round(
    COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::numeric
    /NULLIF(count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0),2),0),
  COALESCE(sum(pc.recent_visits),0)::bigint
 FROM periods d LEFT JOIN per_customer pc ON pc.start_at=d.start_at
 GROUP BY d.start_at,d.end_at ORDER BY d.start_at;
END $$;
CREATE OR REPLACE FUNCTION public.business_heatmap_events(p_business uuid,p_zone text,p_doc jsonb,p_from date,p_to date)
RETURNS TABLE(id uuid,local_at timestamp,captured_at timestamptz,registered_at timestamptz,employee_id uuid,membership_id uuid,units integer,purchase_cents integer,ticket_ref text,outside boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT t.id,local_time.value,coalesce(t.captured_at,t.created_at),t.created_at,t.employee_id,t.membership_id,t.amount_delta::integer,t.purchase_cents::integer,t.ticket_ref::text,
 NOT public.business_hours_open_at(p_doc,local_time.value)
 FROM public.loyalty_transactions t
 CROSS JOIN LATERAL (SELECT coalesce(t.captured_at,t.created_at) AT TIME ZONE p_zone AS value) local_time
 WHERE coalesce(t.operation_business_id,t.business_id)=p_business AND t.kind='earn' AND t.reversal_of IS NULL
 AND coalesce(t.captured_at,t.created_at)>=(p_from::timestamp AT TIME ZONE p_zone)
 AND coalesce(t.captured_at,t.created_at)<(p_to::timestamp AT TIME ZONE p_zone)
 AND coalesce(t.captured_at,t.created_at)<=now()
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)
$$;
CREATE OR REPLACE FUNCTION public.manager_business_heatmap_details(p_business uuid,p_days integer,p_weekday integer,p_hour integer,p_only_outside boolean,p_offset integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN(7,30,90) OR p_weekday IS NULL OR p_weekday NOT BETWEEN 1 AND 7 OR p_hour IS NULL OR p_hour NOT BETWEEN 0 AND 23 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 1000000 OR p_only_outside IS NULL THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone','UTC');last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
 WITH filtered AS MATERIALIZED (
  SELECT e.* FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e
  WHERE extract(isodow FROM e.local_at)=p_weekday AND extract(hour FROM e.local_at)=p_hour AND (NOT p_only_outside OR e.outside IS TRUE)
 ), page AS (
  SELECT e.id,e.captured_at,e.registered_at,e.units,e.purchase_cents,e.ticket_ref,e.outside,
   coalesce(nullif(st.raw_user_meta_data->>'full_name',''),'Empleado sin nombre') AS employee,
   coalesce(nullif(cu.raw_user_meta_data->>'full_name',''),'Cliente sin nombre') AS customer
  FROM (SELECT * FROM filtered ORDER BY captured_at DESC,id LIMIT 50 OFFSET p_offset) e
  LEFT JOIN auth.users st ON st.id=e.employee_id
  JOIN public.loyalty_memberships m ON m.id=e.membership_id
  LEFT JOIN auth.users cu ON cu.id=m.customer_id
 )
 SELECT jsonb_build_object('total',(SELECT count(*) FROM filtered),'rows',coalesce(jsonb_agg(to_jsonb(page) ORDER BY captured_at DESC,id),'[]'::jsonb)) INTO result FROM page;
 RETURN result;
END $$;
