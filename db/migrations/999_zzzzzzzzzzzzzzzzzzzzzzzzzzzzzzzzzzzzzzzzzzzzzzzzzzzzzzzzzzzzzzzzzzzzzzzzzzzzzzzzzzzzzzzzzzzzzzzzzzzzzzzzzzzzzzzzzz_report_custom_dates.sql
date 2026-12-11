-- Custom calendar ranges. All report dates are inclusive, max 365 days; period comparisons use equal-length prior windows.
CREATE FUNCTION public.report_range_days(p_from date,p_to date) RETURNS integer LANGUAGE plpgsql STABLE SET search_path=pg_catalog AS $$
BEGIN
 IF p_from IS NULL OR p_to IS NULL OR p_from>p_to OR p_to>current_date OR p_to-p_from>=365 THEN RAISE EXCEPTION 'Intervalo de fechas inválido'; END IF;
 RETURN p_to-p_from+1;
END $$;
REVOKE ALL ON FUNCTION public.report_range_days(date,date) FROM PUBLIC,anon;
CREATE OR REPLACE FUNCTION public.business_dashboard_metrics_locations_range(p_business uuid,p_days integer,p_locations uuid[],p_from date,p_to date)
RETURNS TABLE(metric text,current_value numeric,previous_value numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR
  NOT(public.is_business_manager(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'No autorizado o periodo inválido'; END IF;
 RETURN QUERY
 WITH periods AS (SELECT 0 AS idx UNION ALL SELECT 1),
 tx AS (
  SELECT t.* FROM public.loyalty_transactions t
   WHERE t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind IN ('earn','redeem')
    AND t.created_at >= ((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>2*p_days)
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
   t.created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>(p.idx+1)*p_days)
   AND t.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p.idx*p_days)
  GROUP BY p.idx
 ),
 member_period AS (
  SELECT p.idx,count(m.id)::numeric AS new_clients
   FROM periods p LEFT JOIN public.loyalty_memberships m ON
    m.business_id=p_business AND (p_locations IS NULL OR m.signup_location_id=ANY(p_locations)) AND m.created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>(p.idx+1)*p_days)
    AND m.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p.idx*p_days)
   GROUP BY p.idx
 ),
 reward_period AS (
  SELECT p.idx,coalesce(sum(r.cost_cents),0)::numeric AS costs,
   count(r.id) FILTER(WHERE r.cost_cents IS NULL)::numeric AS missing_costs
  FROM periods p LEFT JOIN public.reward_redemptions r
   ON r.business_id=p_business AND (p_locations IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions bt WHERE bt.id=r.transaction_id AND bt.location_id=ANY(p_locations)))
    AND r.redeemed_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>(p.idx+1)*p_days)
    AND r.redeemed_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p.idx*p_days)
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
REVOKE ALL ON FUNCTION public.business_dashboard_metrics_locations_range(uuid,integer,uuid[],date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_growth_summary_locations_range(p_business uuid,p_days integer,p_locations uuid[],p_from date,p_to date)
RETURNS TABLE(metric text,current_value numeric,previous_value numeric)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR
 NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado o periodo inválido';
 END IF;
 RETURN QUERY
 WITH windows AS (
  SELECT 0 AS idx,((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days) AS start_at,((p_to+1)::timestamp AT TIME ZONE 'UTC') AS end_at
  UNION ALL
  SELECT 1,((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>2*p_days),((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days)
 ), memberships AS (
  SELECT w.idx,t.membership_id,
   count(*) FILTER (WHERE t.created_at>=w.start_at)::numeric AS visits_current,
   count(*) FILTER(WHERE t.created_at>=w.end_at-interval '90 days')::numeric AS visits_90,
   COALESCE(sum(t.amount_delta) FILTER (WHERE t.created_at>=w.start_at),0)::numeric AS units_current
  FROM windows w JOIN public.loyalty_transactions t
   ON t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind='earn'
   AND t.created_at>=least(w.start_at,w.end_at-interval '90 days') AND t.created_at<w.end_at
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
REVOKE ALL ON FUNCTION public.business_growth_summary_locations_range(uuid,integer,uuid[],date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_growth_series_locations_range(p_business uuid,p_days integer,p_locations uuid[],p_from date,p_to date)
RETURNS TABLE(bucket_start date,new_customers bigint,habitual_customers bigint,awarded_units bigint,
 average_units numeric,verified_visits bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_step integer;
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR
  NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado o periodo inválido';
 END IF;
 v_step:=greatest(1,ceil(p_days/7.0)::integer);
 RETURN QUERY
 WITH periods AS (
  SELECT (p_to-(p_days-1)+g*v_step)::date AS start_at,
    LEAST(((p_from+(g+1)*v_step)::timestamp AT TIME ZONE 'UTC'),((p_to+1)::timestamp AT TIME ZONE 'UTC')) AS end_at
  FROM generate_series(0,ceil(p_days::numeric/v_step)::int-1) g
 ), per_customer AS (
  SELECT d.start_at,d.end_at,t.membership_id,
   count(*) FILTER (WHERE t.created_at>=d.start_at)::bigint AS recent_visits,
   COALESCE(sum(t.amount_delta) FILTER (WHERE t.created_at>=d.start_at),0)::bigint AS recent_units,
   count(t.id) FILTER(WHERE t.created_at>=d.end_at-interval '90 days')::bigint AS visits_90
  FROM periods d
  JOIN public.loyalty_transactions t ON t.business_id=p_business AND (p_locations IS NULL OR t.location_id=ANY(p_locations)) AND t.kind='earn'
   AND t.created_at>=least(d.start_at::timestamp AT TIME ZONE 'UTC',d.end_at-interval '90 days') AND t.created_at<d.end_at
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
REVOKE ALL ON FUNCTION public.business_growth_series_locations_range(uuid,integer,uuid[],date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_reward_ranking_locations_range(p_business uuid,p_days integer,p_locations uuid[],p_from date,p_to date)
RETURNS TABLE(reward_label text,redemptions bigint,retail_cents bigint,cost_cents bigint,unpriced bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR
 NOT(public.is_business_manager(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY
 SELECT r.reward_label,count(*)::bigint,
  coalesce(sum(r.retail_cents),0)::bigint,
  coalesce(sum(r.cost_cents),0)::bigint,
  count(*) FILTER(WHERE r.cost_cents IS NULL)::bigint
 FROM public.reward_redemptions r
 WHERE r.business_id=p_business AND (p_locations IS NULL OR EXISTS(SELECT 1 FROM public.loyalty_transactions bt WHERE bt.id=r.transaction_id AND bt.location_id=ANY(p_locations))) AND r.redeemed_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days)
 AND r.redeemed_at<((p_to+1)::timestamp AT TIME ZONE 'UTC') AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=r.transaction_id)
 GROUP BY r.reward_label ORDER BY count(*) DESC,r.reward_label LIMIT 30;
END $$;
REVOKE ALL ON FUNCTION public.business_reward_ranking_locations_range(uuid,integer,uuid[],date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_owner_activity_locations_range(p_business uuid,p_days integer,p_locations uuid[],p_from date,p_to date)
RETURNS TABLE(user_id uuid,employee_name text,operations bigint,awarded_units bigint,redemptions bigint,sales_cents bigint,priced_operations bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 365 OR NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN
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
 AND t.created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days) AND t.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 GROUP BY t.employee_id,u.raw_user_meta_data->>'full_name' ORDER BY 3 DESC,2;
END $$;
REVOKE ALL ON FUNCTION public.business_owner_activity_locations_range(uuid,integer,uuid[],date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_location_report_range(p_business uuid,p_days integer,p_locations jsonb,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE ids uuid[]; result jsonb;
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_locations IS NOT NULL THEN
  IF jsonb_typeof(p_locations)<>'array' OR jsonb_array_length(p_locations)>500 THEN RAISE EXCEPTION 'Selección inválida'; END IF;
  SELECT array_agg(value::uuid) INTO ids FROM jsonb_array_elements_text(p_locations);
  ids:=coalesce(ids,ARRAY[]::uuid[]);
  IF EXISTS(SELECT 1 FROM unnest(ids) i WHERE NOT EXISTS(SELECT 1 FROM public.business_locations l WHERE l.id=i AND l.business_id=p_business)) THEN RAISE EXCEPTION 'Ubicación no autorizada'; END IF;
 END IF;
 WITH alltx AS (
 SELECT t.* FROM public.loyalty_transactions t WHERE t.business_id=p_business AND t.kind IN ('earn','redeem') AND t.created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>2*p_days) AND t.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC') AND (ids IS NULL OR t.location_id=ANY(ids)) AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
 ), cur AS (SELECT * FROM alltx WHERE created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days)), prev AS (SELECT * FROM alltx WHERE created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days)),
 totals AS (SELECT count(DISTINCT membership_id) FILTER(WHERE kind='earn') customers,count(*) FILTER(WHERE kind='earn') visits,coalesce(sum(amount_delta) FILTER(WHERE kind='earn'),0) stamps,count(*) FILTER(WHERE kind='redeem') redemptions,coalesce(sum(purchase_cents) FILTER(WHERE kind='earn'),0) sales_cents FROM cur),
 previous AS (SELECT count(DISTINCT membership_id) FILTER(WHERE kind='earn') customers,count(*) FILTER(WHERE kind='earn') visits,coalesce(sum(amount_delta) FILTER(WHERE kind='earn'),0) stamps,count(*) FILTER(WHERE kind='redeem') redemptions,coalesce(sum(purchase_cents) FILTER(WHERE kind='earn'),0) sales_cents FROM prev),
 stores AS (SELECT l.id,l.name,l.city,count(DISTINCT t.membership_id) FILTER(WHERE t.kind='earn') customers,count(t.id) FILTER(WHERE t.kind='earn') visits,coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0) stamps,count(t.id) FILTER(WHERE t.kind='redeem') redemptions,coalesce(sum(t.purchase_cents) FILTER(WHERE t.kind='earn'),0) sales_cents FROM public.business_locations l LEFT JOIN cur t ON t.location_id=l.id WHERE l.business_id=p_business AND (ids IS NULL OR l.id=ANY(ids)) GROUP BY l.id,l.name,l.city),
 daily AS (SELECT d::date AS day,count(t.id) FILTER(WHERE t.kind='earn') visits,coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0) stamps,count(t.id) FILTER(WHERE t.kind='redeem') redemptions FROM generate_series(p_to-p_days+1,p_to,'1 day'::interval) d LEFT JOIN cur t ON t.created_at::date=d::date GROUP BY d),
 ranking AS (SELECT coalesce(r.reward_label,'Recompensa del programa') reward_label,count(*) redemptions FROM cur t LEFT JOIN public.reward_redemptions r ON r.transaction_id=t.id WHERE t.kind='redeem' GROUP BY 1)
 SELECT jsonb_build_object('totals',(SELECT to_jsonb(totals) FROM totals),'previous',(SELECT to_jsonb(previous) FROM previous),'stores',coalesce((SELECT jsonb_agg(to_jsonb(stores) ORDER BY visits DESC,name) FROM stores),'[]'::jsonb),'daily',coalesce((SELECT jsonb_agg(to_jsonb(daily) ORDER BY day) FROM daily),'[]'::jsonb),'ranking',coalesce((SELECT jsonb_agg(to_jsonb(ranking) ORDER BY redemptions DESC) FROM ranking),'[]'::jsonb),'unassigned',(SELECT count(*) FROM cur WHERE location_id IS NULL),'new_customers',(SELECT count(*) FROM public.loyalty_memberships m WHERE m.business_id=p_business AND m.created_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days) AND m.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC') AND (ids IS NULL OR m.signup_location_id=ANY(ids)))) INTO result;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.business_location_report_range(uuid,integer,jsonb,date,date) FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.business_franchise_dashboard_range(p_business uuid,p_days integer,p_locations jsonb,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE ids uuid[]; registered bigint; repeaters bigint; result jsonb;
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 ids:=public.report_location_ids(p_business,p_locations);
 IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 365 THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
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
 'branch',public.business_location_report_range(p_business,p_days,p_locations,p_from,p_to),
 'metrics',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_dashboard_metrics_locations_range(p_business,p_days,ids,p_from,p_to) x),'[]'::jsonb),
 'summary',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_growth_summary_locations_range(p_business,p_days,ids,p_from,p_to) x),'[]'::jsonb),
 'growth',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.bucket_start) FROM public.business_growth_series_locations_range(p_business,p_days,ids,p_from,p_to) x),'[]'::jsonb),
 'ranking',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.redemptions DESC,x.reward_label) FROM public.business_reward_ranking_locations_range(p_business,p_days,ids,p_from,p_to) x),'[]'::jsonb),
 'activity',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM public.business_owner_activity_locations_range(p_business,p_days,ids,p_from,p_to) x),'[]'::jsonb),
 'totalCustomers',registered,'repeatCustomers',repeaters) INTO result;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.business_franchise_dashboard_range(uuid,integer,jsonb,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.business_franchise_dashboard_range(uuid,integer,jsonb,date,date) TO authenticated;
CREATE FUNCTION public.manager_business_heatmap_locations_range(p_business uuid,p_days integer,p_locations jsonb,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb; ids uuid[];
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 365 THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 ids:=public.report_location_ids(p_business,p_locations);
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.business_locations l WHERE l.business_id=p_business AND (ids IS NULL OR l.id=ANY(ids)) AND l.city IN ('Monterrey','Guadalupe','Apodaca','San Nicolás de los Garza','San Pedro Garza García','Santa Catarina','General Escobedo','García','Juárez')) THEN 'America/Monterrey' ELSE 'UTC' END);IF ids IS NOT NULL THEN doc:=NULL; END IF;last_day:=p_to;first_day:=p_from;
 WITH dates AS (
  SELECT first_day+i AS day,extract(isodow FROM first_day+i)::int AS weekday,public.business_hours_for_date(doc,first_day+i) AS ranges
  FROM generate_series(0,p_days-1) i
 ), slots AS (
  SELECT d.weekday,h.hour,
   CASE WHEN doc IS NULL THEN NULL::integer ELSE coalesce((SELECT sum(greatest(0,least((r->>'end')::int,(h.hour+1)*60)-greatest((r->>'start')::int,h.hour*60)))::int FROM jsonb_array_elements(d.ranges) r),0) END AS open_minutes
  FROM dates d CROSS JOIN generate_series(0,23) h(hour)
 ), schedule AS (
  SELECT weekday,hour,CASE WHEN doc IS NULL THEN 'unknown' WHEN min(open_minutes)=60 THEN 'open' WHEN max(open_minutes)=0 THEN 'closed' ELSE 'mixed' END AS schedule,
   count(*) FILTER(WHERE open_minutes<60)::int AS closed_days,count(*)::int AS days
  FROM slots GROUP BY weekday,hour
 ), events AS (
  SELECT extract(isodow FROM e.local_at)::int AS weekday,extract(hour FROM e.local_at)::int AS hour,
   count(*)::int AS purchases,coalesce(sum(e.units),0)::bigint AS units,coalesce(sum(e.purchase_cents),0)::bigint AS sales_cents,
   count(e.purchase_cents)::int AS priced,count(*) FILTER(WHERE e.outside)::int AS outside,
   coalesce(sum(e.units) FILTER(WHERE e.outside),0)::bigint AS outside_units
  FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e JOIN public.loyalty_transactions bt ON bt.id=e.id AND (ids IS NULL OR bt.location_id=ANY(ids)) GROUP BY 1,2
 )
 SELECT jsonb_agg(jsonb_build_object('weekday',s.weekday,'hour',s.hour,'schedule',s.schedule,'closed_days',s.closed_days,'days',s.days,
 'purchases',coalesce(e.purchases,0),'units',coalesce(e.units,0),'sales_cents',coalesce(e.sales_cents,0),'priced',coalesce(e.priced,0),'outside',coalesce(e.outside,0),'outside_units',coalesce(e.outside_units,0)) ORDER BY s.hour,s.weekday)
 INTO result FROM schedule s LEFT JOIN events e USING(weekday,hour);
 RETURN jsonb_build_object('timezone',zone,'configured',doc IS NOT NULL,'from',first_day,'to',last_day,'cells',result);
END $$;
REVOKE ALL ON FUNCTION public.manager_business_heatmap_locations_range(uuid,integer,jsonb,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_business_heatmap_locations_range(uuid,integer,jsonb,date,date) TO authenticated;
CREATE FUNCTION public.manager_business_heatmap_details_locations_range(p_business uuid,p_days integer,p_weekday integer,p_hour integer,p_only_outside boolean,p_offset integer,p_locations jsonb,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb; ids uuid[];
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 365 OR p_weekday IS NULL OR p_weekday NOT BETWEEN 1 AND 7 OR p_hour IS NULL OR p_hour NOT BETWEEN 0 AND 23 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 1000000 OR p_only_outside IS NULL THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 ids:=public.report_location_ids(p_business,p_locations);
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.business_locations l WHERE l.business_id=p_business AND (ids IS NULL OR l.id=ANY(ids)) AND l.city IN ('Monterrey','Guadalupe','Apodaca','San Nicolás de los Garza','San Pedro Garza García','Santa Catarina','General Escobedo','García','Juárez')) THEN 'America/Monterrey' ELSE 'UTC' END);IF ids IS NOT NULL THEN doc:=NULL; END IF;last_day:=p_to;first_day:=p_from;
 WITH filtered AS MATERIALIZED (
  SELECT e.* FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e JOIN public.loyalty_transactions bt ON bt.id=e.id AND (ids IS NULL OR bt.location_id=ANY(ids))
  WHERE extract(isodow FROM e.local_at)=p_weekday AND extract(hour FROM e.local_at)=p_hour AND (NOT p_only_outside OR e.outside IS TRUE)
 ), page AS (
  SELECT e.id,e.captured_at,e.registered_at,e.units,e.purchase_cents,e.ticket_ref,e.outside,
   coalesce(nullif(st.raw_user_meta_data->>'full_name',''),'Empleado sin nombre') AS employee,
   coalesce(nullif(cu.raw_user_meta_data->>'full_name',''),'Cliente sin nombre') AS customer
  FROM (SELECT * FROM filtered ORDER BY captured_at DESC,id LIMIT 50 OFFSET p_offset) e
  LEFT JOIN auth.users st ON st.id=e.employee_id
  JOIN public.loyalty_memberships m ON m.id=e.membership_id AND m.business_id=p_business
  LEFT JOIN auth.users cu ON cu.id=m.customer_id
 )
 SELECT jsonb_build_object('total',(SELECT count(*) FROM filtered),'rows',coalesce(jsonb_agg(to_jsonb(page) ORDER BY captured_at DESC,id),'[]'::jsonb)) INTO result FROM page;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.manager_business_heatmap_details_locations_range(uuid,integer,integer,integer,boolean,integer,jsonb,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_business_heatmap_details_locations_range(uuid,integer,integer,integer,boolean,integer,jsonb,date,date) TO authenticated;
CREATE OR REPLACE FUNCTION public.manager_campaign_performance_range(p_business uuid,p_days integer,p_from date,p_to date)
RETURNS TABLE(id uuid,title text,delivered bigint,seen bigint,returned bigint,purchases bigint,sales_cents bigint,priced bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 365 THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 RETURN QUERY
 SELECT o.id,o.title::text,count(*)::bigint,count(*) FILTER(WHERE r.seen_at IS NOT NULL)::bigint,
 count(*) FILTER(WHERE x.n>0)::bigint,coalesce(sum(x.n),0)::bigint,coalesce(sum(x.sales),0)::bigint,coalesce(sum(x.priced),0)::bigint
 FROM public.business_offers o JOIN public.offer_receipts r ON r.offer_id=o.id
 LEFT JOIN LATERAL (
 SELECT count(*) n,coalesce(sum(t.purchase_cents),0) sales,count(t.purchase_cents) priced
 FROM public.loyalty_memberships m JOIN public.loyalty_transactions t ON t.membership_id=m.id
 WHERE m.business_id=p_business AND m.customer_id=r.customer_id AND t.business_id=p_business AND t.kind='earn'
 AND coalesce(t.captured_at,t.created_at)>r.received_at AND coalesce(t.captured_at,t.created_at)<=least(now(),r.received_at+interval '7 days')
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)
 ) x ON true
 WHERE o.business_id=p_business AND o.archived_at IS NULL AND r.received_at>=((p_to+1)::timestamp AT TIME ZONE 'UTC')-make_interval(days=>p_days) AND r.received_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')
 GROUP BY o.id,o.title ORDER BY max(r.received_at) DESC LIMIT 100;
END $$;
REVOKE ALL ON FUNCTION public.manager_campaign_performance_range(uuid,integer,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.manager_campaign_performance_range(uuid,integer,date,date) TO authenticated;
CREATE OR REPLACE FUNCTION public.profile_stats_range(p_business uuid,p_days integer,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days NOT BETWEEN 1 AND 365 OR p_days IS NULL THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 RETURN jsonb_build_object('totals',coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.hits DESC) FROM (SELECT event,max(label) AS label,sum(hits)::bigint AS hits FROM public.business_profile_daily WHERE business_id=p_business AND day BETWEEN p_from AND p_to GROUP BY event) t),'[]'::jsonb),
 'daily',coalesce((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.day) FROM (SELECT day,coalesce(sum(hits) FILTER(WHERE event='view'),0)::bigint AS views,coalesce(sum(hits) FILTER(WHERE event LIKE 'link:%'),0)::bigint AS clicks FROM public.business_profile_daily WHERE business_id=p_business AND day BETWEEN p_from AND p_to GROUP BY day) d),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.profile_stats_range(uuid,integer,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.profile_stats_range(uuid,integer,date,date) TO authenticated;
CREATE FUNCTION public.growth_report_range(p_business uuid,p_days integer,p_from date,p_to date) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF p_days IS DISTINCT FROM public.report_range_days(p_from,p_to) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 IF NOT coalesce(public.is_business_manager(p_business),false) OR p_days NOT BETWEEN 1 AND 365 THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT c.id,c.title,c.kind,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.created_at>=p_from::timestamp AT TIME ZONE 'UTC' AND g.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')) AS participants,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.won AND g.created_at>=p_from::timestamp AT TIME ZONE 'UTC' AND g.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')) AS prizes,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.bonus_kind='coupon' AND g.redeemed_at>=p_from::timestamp AT TIME ZONE 'UTC' AND g.redeemed_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')) AS redeemed,
 (SELECT count(*) FROM public.growth_entries g WHERE g.campaign_id=c.id AND g.bonus_transaction_id IS NOT NULL AND g.created_at>=p_from::timestamp AT TIME ZONE 'UTC' AND g.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC') AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=g.bonus_transaction_id)) AS credited,
 (SELECT count(*) FROM public.growth_referrals r WHERE r.campaign_id=c.id AND r.created_at>=p_from::timestamp AT TIME ZONE 'UTC' AND r.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC')) AS referrals,
 (SELECT count(*) FROM public.loyalty_transactions t WHERE t.growth_campaign_id=c.id AND t.kind='earn' AND coalesce(t.captured_at,t.created_at)>=p_from::timestamp AT TIME ZONE 'UTC' AND coalesce(t.captured_at,t.created_at)<((p_to+1)::timestamp AT TIME ZONE 'UTC') AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)) AS boosted
 FROM public.growth_campaigns c WHERE c.business_id=p_business AND c.ends_at>=p_from::timestamp AT TIME ZONE 'UTC' AND c.created_at<((p_to+1)::timestamp AT TIME ZONE 'UTC') ORDER BY c.created_at DESC LIMIT 100) q),'[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.growth_report_range(uuid,integer,date,date) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.growth_report_range(uuid,integer,date,date) TO authenticated;
