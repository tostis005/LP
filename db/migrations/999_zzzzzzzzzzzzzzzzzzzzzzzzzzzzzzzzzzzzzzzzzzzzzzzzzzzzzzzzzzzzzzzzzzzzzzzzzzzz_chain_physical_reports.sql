-- Existing report interfaces now scope movements to the physical shop.
-- New card registrations remain attributed to the canonical program owner.
create or replace function public.manager_reverse_transaction(p_transaction uuid,p_reason text)
returns integer language plpgsql security definer set search_path=public as $$
declare
 v_orig public.loyalty_transactions%rowtype;
 v_member public.loyalty_memberships%rowtype;
 v_delta integer;
begin
 if auth.uid() is null then raise exception 'No autorizado'; end if;
 if char_length(btrim(coalesce(p_reason,'')))<8 or char_length(p_reason)>300 then
   raise exception 'Indica un motivo de 8 a 300 caracteres';
 end if;
 select * into v_orig from public.loyalty_transactions
 where id=p_transaction and kind in ('earn','redeem','bonus') for update;
 if not found then raise exception 'No se puede revertir esta operación'; end if;
 if not (public.is_business_manager(coalesce(v_orig.operation_business_id,v_orig.business_id)) or public.is_platform_admin()) then
   raise exception 'Solo un responsable puede revertir movimientos';
 end if;
 if not public.is_platform_admin() and v_orig.created_at<now()-interval '72 hours' then
   raise exception 'Han pasado más de 72 horas. Contacta con administración';
 end if;
 if exists(select 1 from public.loyalty_transactions where reversal_of=p_transaction) then
   raise exception 'Esta operación ya se ha revertido';
 end if;
 select * into v_member from public.loyalty_memberships
 where id=v_orig.membership_id for update;
 if not found then raise exception 'Tarjeta no encontrada'; end if;
 v_delta:=-v_orig.amount_delta;
 if v_member.balance+v_delta<0 then
   raise exception 'No se puede revertir: el saldo restante es insuficiente';
 end if;
 insert into public.loyalty_transactions
  (business_id,membership_id,employee_id,kind,amount_delta,reversal_of,reversal_reason)
 values(v_orig.business_id,v_orig.membership_id,auth.uid(),'reversal',v_delta,
        p_transaction,btrim(p_reason));
 update public.loyalty_memberships
 set balance=balance+v_delta,
 total_earned=case when v_orig.kind in ('earn','bonus') then total_earned-v_orig.amount_delta
                    else total_earned end
 where id=v_orig.membership_id;
 return v_member.balance+v_delta;
end; $$;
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
    m.business_id=p_business AND m.created_at>=now()-make_interval(days=>(p.idx+1)*p_days)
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
CREATE OR REPLACE FUNCTION public.business_reward_ranking(p_business uuid,p_days integer)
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
 WHERE EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.id=r.transaction_id AND coalesce(t.operation_business_id,t.business_id)=p_business) AND r.redeemed_at>=now()-make_interval(days=>p_days)
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=r.transaction_id)
 GROUP BY r.reward_label ORDER BY count(*) DESC,r.reward_label LIMIT 30;
END $$;
CREATE OR REPLACE FUNCTION public.business_owner_transactions(
 p_business uuid,p_from text,p_to text,p_employee uuid,p_kind text,p_search text,p_limit integer,p_offset integer
)
RETURNS TABLE(id uuid,kind text,amount_delta integer,purchase_cents integer,ticket_ref text,created_at timestamptz,
 employee_id uuid,employee_name text,customer_name text,reversal_of uuid,reversal_reason text,reversed boolean,reward_label text,reward_cost_cents integer,total_count bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_from timestamptz; v_to timestamptz;
BEGIN
 IF NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_kind IS NOT NULL AND p_kind NOT IN ('earn','redeem','reversal') THEN RAISE EXCEPTION 'Tipo de operación inválido'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 250 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 200000000
  OR length(coalesce(p_search,''))>120 THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 v_from:=nullif(p_from,'')::timestamptz;v_to:=nullif(p_to,'')::timestamptz;
 IF v_from IS NOT NULL AND v_to IS NOT NULL AND v_from>=v_to THEN RAISE EXCEPTION 'Fechas inválidas'; END IF;
 RETURN QUERY
 WITH filtered AS (
 SELECT t.id,t.kind::text AS kind,t.amount_delta::integer,CASE WHEN (p.require_purchase_amount OR p.type<>'stamps') THEN t.purchase_cents::integer END AS purchase_cents,t.ticket_ref::text,t.created_at,
  t.employee_id,coalesce(nullif(e.raw_user_meta_data->>'full_name',''),'Empleado')::text AS employee_name,
  public.owner_customer_display_name(c.raw_user_meta_data->>'full_name') AS customer_name,
  t.reversal_of,t.reversal_reason::text,
  EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id) AS reversed,r.reward_label,CASE WHEN (p.require_purchase_amount OR p.type<>'stamps') THEN r.cost_cents END AS reward_cost_cents
 FROM public.loyalty_transactions t
 JOIN public.loyalty_memberships m ON m.id=t.membership_id AND m.business_id=t.business_id
 JOIN public.loyalty_programs p ON p.business_id=t.business_id
 LEFT JOIN auth.users c ON c.id=m.customer_id LEFT JOIN auth.users e ON e.id=t.employee_id
 LEFT JOIN public.reward_redemptions r ON r.transaction_id=t.id
 WHERE coalesce(t.operation_business_id,t.business_id)=p_business
 AND (v_from IS NULL OR t.created_at>=v_from) AND (v_to IS NULL OR t.created_at<v_to)
 AND (p_employee IS NULL OR t.employee_id=p_employee) AND (p_kind IS NULL OR t.kind::text=p_kind)
 AND (p_search IS NULL OR strpos(lower(coalesce(t.ticket_ref,'')||' '||public.owner_customer_display_name(c.raw_user_meta_data->>'full_name')),lower(p_search))>0)
 )
 SELECT f.*,count(*) OVER() FROM filtered f ORDER BY f.created_at DESC,f.id DESC LIMIT p_limit OFFSET p_offset;
END $$;
CREATE OR REPLACE FUNCTION public.business_owner_activity(p_business uuid,p_days integer)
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
 WHERE coalesce(t.operation_business_id,t.business_id)=p_business AND t.employee_id IS NOT NULL AND t.kind IN ('earn','redeem')
 AND t.created_at>=now()-make_interval(days=>p_days) AND t.created_at<=now()
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 GROUP BY t.employee_id,u.raw_user_meta_data->>'full_name' ORDER BY 3 DESC,2;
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
     WHERE lm.business_id=p_business AND lm.created_at>=w.start_at AND lm.created_at<w.end_at) AS signup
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
   WHERE m.business_id=p_business AND m.created_at>=d.start_at AND m.created_at<d.end_at),
  count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0)::bigint,
  COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::bigint,
  COALESCE(round(
    COALESCE(sum(pc.recent_units) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0)::numeric
    /NULLIF(count(pc.membership_id) FILTER(WHERE pc.visits_90>=2 AND pc.recent_visits>0),0),2),0),
  COALESCE(sum(pc.recent_visits),0)::bigint
 FROM periods d LEFT JOIN per_customer pc ON pc.start_at=d.start_at
 GROUP BY d.start_at,d.end_at ORDER BY d.start_at;
END $$;
