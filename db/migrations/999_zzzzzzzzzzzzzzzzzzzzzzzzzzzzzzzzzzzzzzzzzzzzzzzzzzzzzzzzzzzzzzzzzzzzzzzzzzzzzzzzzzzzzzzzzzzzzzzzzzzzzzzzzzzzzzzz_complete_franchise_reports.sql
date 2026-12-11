-- Preserve all existing report definitions; apply a common branch selection to the transaction and signup rows.
CREATE OR REPLACE FUNCTION public.business_dashboard_metrics_locations(p_business uuid,p_days integer,p_locations uuid[])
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
   WHERE t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind IN ('earn','redeem')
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
    m.business_id=p_business AND (p_locations IS NULL OR m.signup_location_id=ANY(p_locations)) AND m.created_at>=now()-make_interval(days=>(p.idx+1)*p_days)
    AND m.created_at<now()-make_interval(days=>p.idx*p_days)
   GROUP BY p.idx
 ),
 reward_period AS (
  SELECT p.idx,coalesce(sum(r.cost_cents),0)::numeric AS costs,
   count(r.id) FILTER(WHERE r.cost_cents IS NULL)::numeric AS missing_costs
  FROM periods p LEFT JOIN public.reward_redemptions r
   ON r.business_id=p_business AND (p_locations IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions bt WHERE bt.id=r.transaction_id AND bt.location_id=ANY(p_locations)))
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
REVOKE ALL ON FUNCTION public.business_dashboard_metrics_locations(uuid,integer,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_growth_summary_locations(p_business uuid,p_days integer,p_locations uuid[])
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
   ON t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind='earn'
   AND t.created_at>=w.end_at-interval '90 days' AND t.created_at<w.end_at
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
  GROUP BY w.idx,t.membership_id
 ), totals AS (
  SELECT w.idx,
   count(m.membership_id) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0)::numeric AS habitual,
   COALESCE(sum(m.units_current) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0),0)::numeric AS units_habitual,
   COALESCE(sum(m.visits_current) FILTER (WHERE m.visits_90>=2 AND m.visits_current>0),0)::numeric AS visits_habitual,
   (SELECT count(*)::numeric FROM public.loyalty_memberships lm
     WHERE lm.business_id=p_business AND (p_locations IS NULL OR lm.signup_location_id=ANY(p_locations)) AND lm.created_at>=w.start_at AND lm.created_at<w.end_at) AS signup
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
REVOKE ALL ON FUNCTION public.business_growth_summary_locations(uuid,integer,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_growth_series_locations(p_business uuid,p_days integer,p_locations uuid[])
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
  JOIN public.loyalty_transactions t ON t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind='earn'
   AND t.created_at>=d.end_at-interval '90 days' AND t.created_at<d.end_at
   AND NOT EXISTS (SELECT 1 FROM public.loyalty_transactions reversal WHERE reversal.reversal_of=t.id)
  GROUP BY d.start_at,d.end_at,t.membership_id
 )
 SELECT d.start_at,
  (SELECT count(*)::bigint FROM public.loyalty_memberships m
   WHERE m.business_id=p_business AND (p_locations IS NULL OR m.signup_location_id=ANY(p_locations)) AND m.created_at>=d.start_at AND m.created_at<d.end_at),
  count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0)::bigint,
  COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::bigint,
  COALESCE(round(
    COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::numeric
    /NULLIF(count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0),2),0),
  COALESCE(sum(pc.recent_visits),0)::bigint
 FROM periods d LEFT JOIN per_customer pc ON pc.start_at=d.start_at
 GROUP BY d.start_at,d.end_at ORDER BY d.start_at;
END $$;
REVOKE ALL ON FUNCTION public.business_growth_series_locations(uuid,integer,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_reward_ranking_locations(p_business uuid,p_days integer,p_locations uuid[])
RETURNS TABLE(reward_label text,redemptions bigint,retail_cents bigint,cost_cents bigint,unpriced bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days NOT BETWEEN 1 AND 365 OR
 NOT(public.is_business_manager(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY
 SELECT r.reward_label,count(*)::bigint,
  coalesce(sum(r.retail_cents),0)::bigint,
  coalesce(sum(r.cost_cents),0)::bigint,
  count(*) FILTER(WHERE r.cost_cents IS NULL)::bigint
 FROM public.reward_redemptions r
 WHERE r.business_id=p_business AND (p_locations IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions bt WHERE bt.id=r.transaction_id AND bt.location_id=ANY(p_locations))) AND r.redeemed_at>=now()-make_interval(days=>p_days)
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=r.transaction_id)
 GROUP BY r.reward_label ORDER BY count(*) DESC,r.reward_label LIMIT 30;
END $$;
REVOKE ALL ON FUNCTION public.business_reward_ranking_locations(uuid,integer,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_owner_activity_locations(p_business uuid,p_days integer,p_locations uuid[])
RETURNS TABLE(user_id uuid,employee_name text,operations bigint,awarded_units bigint,redemptions bigint,sales_cents bigint,priced_operations bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS NULL OR p_days NOT IN (7,30,90) OR NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado o periodo inválido';
 END IF;
 RETURN QUERY SELECT t.employee_id,
  coalesce(nullif(u.raw_user_meta_data->>'full_name',''),'Empleado')::text,
  count(*) FILTER(WHERE t.kind='earn')::bigint,
  coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0)::bigint,
  count(*) FILTER(WHERE t.kind='redeem')::bigint,
  coalesce(sum(t.purchase_cents) FILTER(WHERE t.kind='earn'),0)::bigint,
  count(*) FILTER(WHERE t.kind='earn' AND t.purchase_cents IS NOT NULL)::bigint
 FROM public.loyalty_transactions t LEFT JOIN auth.users u ON u.id=t.employee_id
 WHERE t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.employee_id IS NOT NULL AND t.kind IN ('earn','redeem')
 AND t.created_at>=now()-make_interval(days=>p_days) AND t.created_at<=now()
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 GROUP BY t.employee_id,u.raw_user_meta_data->>'full_name' ORDER BY 3 DESC,2;
END $$;
REVOKE ALL ON FUNCTION public.business_owner_activity_locations(uuid,integer,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;

CREATE FUNCTION public.report_location_ids(p_business uuid,p_locations jsonb) RETURNS uuid[]
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE ids uuid[];
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_locations IS NULL THEN RETURN NULL; END IF;
 IF jsonb_typeof(p_locations)<>'array' OR jsonb_array_length(p_locations)>500 THEN RAISE EXCEPTION 'Selección inválida'; END IF;
 SELECT coalesce(array_agg(DISTINCT value::uuid),ARRAY[]::uuid[]) INTO ids FROM jsonb_array_elements_text(p_locations);
 IF EXISTS(SELECT 1 FROM unnest(ids) i WHERE NOT EXISTS(SELECT 1 FROM public.business_locations l WHERE l.id=i AND l.business_id=p_business)) THEN RAISE EXCEPTION 'Ubicación no autorizada'; END IF;
 RETURN ids;
END $fn$;
REVOKE ALL ON FUNCTION public.report_location_ids(uuid,jsonb) FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.business_franchise_dashboard(p_business uuid,p_days integer,p_locations jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE ids uuid[]; registered bigint; repeaters bigint; result jsonb;
BEGIN
 ids:=public.report_location_ids(p_business,p_locations);
 IF p_days IS NULL OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 -- Historical cohort: cards acquired in the selected stores or with purchases there.
 -- A person visiting multiple selected stores is counted only once.
 WITH visits AS (
  SELECT t.membership_id,count(*) AS n FROM public.loyalty_transactions t
  WHERE t.business_id=p_business AND t.kind='earn' AND (ids IS NULL OR t.location_id=ANY(ids))
  AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
  GROUP BY t.membership_id
 )
 SELECT count(*),count(*) FILTER(WHERE v.n>=2) INTO registered,repeaters
 FROM public.loyalty_memberships m LEFT JOIN visits v ON v.membership_id=m.id
 WHERE m.business_id=p_business AND (ids IS NULL OR m.signup_location_id=ANY(ids) OR v.membership_id IS NOT NULL);
 SELECT jsonb_build_object(
 'branch',public.business_location_report(p_business,p_days,p_locations),
 'metrics',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_dashboard_metrics_locations(p_business,p_days,ids) x),'[]'::jsonb),
 'summary',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_growth_summary_locations(p_business,p_days,ids) x),'[]'::jsonb),
 'growth',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.bucket_start) FROM public.business_growth_series_locations(p_business,p_days,ids) x),'[]'::jsonb),
 'ranking',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.redemptions DESC,x.reward_label) FROM public.business_reward_ranking_locations(p_business,p_days,ids) x),'[]'::jsonb),
 'activity',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_owner_activity_locations(p_business,p_days,ids) x),'[]'::jsonb),
 'totalCustomers',registered,'repeatCustomers',repeaters) INTO result;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.business_franchise_dashboard(uuid,integer,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_franchise_dashboard(uuid,integer,jsonb) TO authenticated;
