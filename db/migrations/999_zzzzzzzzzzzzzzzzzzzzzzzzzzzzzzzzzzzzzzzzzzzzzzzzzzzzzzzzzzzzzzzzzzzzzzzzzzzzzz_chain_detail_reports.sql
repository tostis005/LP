-- Report filters reuse the existing directory and transaction layout. All
-- queries validate every selected location before reading customer data.
ALTER TABLE public.loyalty_memberships ADD COLUMN IF NOT EXISTS signup_business_id uuid REFERENCES public.businesses(id);
CREATE INDEX IF NOT EXISTS loyalty_memberships_signup_business_idx ON public.loyalty_memberships((coalesce(signup_business_id,business_id)),created_at);
CREATE OR REPLACE FUNCTION public.join_program(p_business uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid; v_location uuid:=p_business;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Identifícate con una cuenta de cliente para unirte'; END IF;
 IF public.is_platform_admin() OR EXISTS(
  SELECT 1 FROM public.business_members bm WHERE bm.user_id=auth.uid() AND bm.active
 ) THEN
  RAISE EXCEPTION 'Para guardar tarjetas necesitas una cuenta de cliente independiente';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.active AND b.public_listing)
 THEN RAISE EXCEPTION 'Este programa aún no está publicado'; END IF;
 -- Serialize activation with customer enrollment; a branch never receives a second card.
 PERFORM pg_advisory_xact_lock_shared(71934211);
 p_business:=public.shared_loyalty_owner(p_business);
 IF NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.active AND b.public_listing)
 THEN RAISE EXCEPTION 'Este programa aún no está publicado'; END IF;
 INSERT INTO public.loyalty_memberships(business_id,customer_id,signup_business_id)
 VALUES(p_business,auth.uid(),v_location) ON CONFLICT(business_id,customer_id) DO NOTHING;
 SELECT id INTO v_id FROM public.loyalty_memberships
 WHERE business_id=p_business AND customer_id=auth.uid();
 RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.business_group_report(p_business uuid,p_selected uuid[],p_days integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_allowed uuid[]; v_selected uuid[]; v_result jsonb;
BEGIN
 IF p_days IS NULL OR p_days NOT IN (7,30,90) OR NOT public.is_business_manager(p_business)
 THEN RAISE EXCEPTION 'No autorizado o periodo inválido'; END IF;
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business AND b.active;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no disponible'; END IF;
 SELECT array_agg(b.id ORDER BY b.name,b.id) INTO v_allowed FROM public.businesses b
 WHERE b.active AND (b.id=v_root OR b.parent_business_id=v_root) AND public.is_business_manager(b.id);
 v_selected:=coalesce(p_selected,v_allowed);
 IF v_selected IS NULL OR cardinality(v_selected)=0 OR cardinality(v_selected)>500
 OR array_position(v_selected,NULL::uuid) IS NOT NULL OR NOT(v_selected <@ v_allowed)
 THEN RAISE EXCEPTION 'Selección de establecimientos no autorizada'; END IF;
 WITH tx AS (
  SELECT coalesce(t.operation_business_id,t.business_id) AS business_id,t.kind,m.customer_id,
   t.amount_delta,t.purchase_cents,r.cost_cents
  FROM public.loyalty_transactions t
  JOIN public.loyalty_memberships m ON m.id=t.membership_id
  LEFT JOIN public.reward_redemptions r ON r.transaction_id=t.id
  WHERE coalesce(t.operation_business_id,t.business_id)=ANY(v_selected) AND t.kind IN ('earn','redeem')
   AND t.created_at>=now()-make_interval(days=>p_days) AND t.created_at<=now()
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 ), per_customer AS (
  SELECT customer_id,count(*) AS visits,count(DISTINCT business_id) AS establishments FROM tx WHERE kind='earn' GROUP BY customer_id
 ), per_branch AS (
  SELECT b.id,b.name,b.currency,p.type AS program_type,
   count(*) FILTER(WHERE t.kind='earn') AS visits,
   count(*) FILTER(WHERE t.kind='redeem') AS redemptions,
   count(DISTINCT t.customer_id) FILTER(WHERE t.kind='earn') AS active_customers,
   coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0) AS awarded_units,
   coalesce(sum(t.purchase_cents) FILTER(WHERE t.kind='earn' AND t.purchase_cents>0),0) AS sales_cents,
   count(*) FILTER(WHERE t.kind='earn' AND coalesce(t.purchase_cents,0)<=0) AS unpriced_purchases,
   coalesce(sum(t.cost_cents) FILTER(WHERE t.kind='redeem'),0) AS reward_cost_cents,
   count(*) FILTER(WHERE t.kind='redeem' AND t.cost_cents IS NULL) AS unpriced_rewards
  FROM public.businesses b LEFT JOIN public.loyalty_programs p ON p.business_id=public.shared_loyalty_owner(b.id)
  LEFT JOIN tx t ON t.business_id=b.id
  WHERE b.id=ANY(v_selected) GROUP BY b.id,b.name,b.currency,p.type
 ), per_currency AS (
  SELECT currency,sum(sales_cents) AS sales_cents,sum(reward_cost_cents) AS reward_cost_cents,
   sum(unpriced_purchases) AS unpriced_purchases,sum(unpriced_rewards) AS unpriced_rewards
  FROM per_branch GROUP BY currency
 ), per_unit AS (
  SELECT program_type,CASE WHEN program_type='cashback' THEN currency ELSE NULL END AS currency,
   sum(awarded_units) AS awarded_units
  FROM per_branch WHERE program_type IS NOT NULL GROUP BY program_type,CASE WHEN program_type='cashback' THEN currency ELSE NULL END
 )
 SELECT jsonb_build_object(
  'branches',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',b.id,'name',b.name) ORDER BY b.name,b.id),'[]'::jsonb) FROM public.businesses b WHERE b.id=ANY(v_allowed)),
  'rows',(SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.name,p.id),'[]'::jsonb) FROM per_branch p),
  'customers',(SELECT count(DISTINCT m.customer_id) FROM public.loyalty_memberships m WHERE coalesce(m.signup_business_id,m.business_id)=ANY(v_selected)),
  'active_customers',(SELECT count(*) FROM per_customer),
  'repeat_customers',(SELECT count(*) FROM per_customer WHERE visits>=2),
  'multi_branch_customers',(SELECT count(*) FROM per_customer WHERE establishments>=2),
  'financials',(SELECT coalesce(jsonb_agg(to_jsonb(c) ORDER BY c.currency),'[]'::jsonb) FROM per_currency c),
  'units',(SELECT coalesce(jsonb_agg(to_jsonb(u) ORDER BY u.program_type,u.currency),'[]'::jsonb) FROM per_unit u),
  'visits',(SELECT count(*) FROM tx WHERE kind='earn'),
  'redemptions',(SELECT count(*) FROM tx WHERE kind='redeem')
 ) INTO v_result;
 RETURN v_result;
END $$;
CREATE FUNCTION public.business_report_scope(p_business uuid,p_selected uuid[])
RETURNS uuid[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_allowed uuid[]; v_scope uuid[];
BEGIN
 IF NOT public.is_business_manager(p_business) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT coalesce(parent_business_id,id) INTO v_root FROM public.businesses WHERE id=p_business;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no disponible'; END IF;
 SELECT array_agg(b.id) INTO v_allowed FROM public.businesses b
 WHERE (b.id=v_root OR b.parent_business_id=v_root) AND public.is_business_manager(b.id);
 v_scope:=coalesce(p_selected,ARRAY[p_business]);
 IF v_allowed IS NULL OR cardinality(v_scope) NOT BETWEEN 1 AND 500 OR array_position(v_scope,NULL::uuid) IS NOT NULL OR NOT(v_scope <@ v_allowed) THEN
  RAISE EXCEPTION 'Selección de establecimientos no autorizada'; END IF;
 RETURN ARRAY(SELECT DISTINCT unnest(v_scope) ORDER BY 1);
END $$;
REVOKE ALL ON FUNCTION public.business_report_scope(uuid,uuid[]) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.business_group_transactions(
 p_business uuid,p_selected uuid[],p_from text,p_to text,p_employee uuid,p_kind text,p_search text,p_limit integer,p_offset integer
)
RETURNS TABLE(id uuid,kind text,amount_delta integer,purchase_cents integer,ticket_ref text,created_at timestamptz,
 employee_id uuid,employee_name text,customer_name text,reversal_of uuid,reversal_reason text,reversed boolean,reward_label text,reward_cost_cents integer,location_name text,program_type text,currency text,total_count bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_from timestamptz; v_to timestamptz; v_scope uuid[];
BEGIN
 v_scope:=public.business_report_scope(p_business,p_selected);
 IF p_kind IS NOT NULL AND p_kind NOT IN ('earn','redeem','reversal','bonus') THEN RAISE EXCEPTION 'Tipo de operación inválido'; END IF;
 IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 250 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 200000000
  OR length(coalesce(p_search,''))>120 THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 v_from:=nullif(p_from,'')::timestamptz;v_to:=nullif(p_to,'')::timestamptz;
 IF v_from IS NOT NULL AND v_to IS NOT NULL AND v_from>=v_to THEN RAISE EXCEPTION 'Fechas inválidas'; END IF;
 RETURN QUERY
 WITH filtered AS (
 SELECT t.id,t.kind::text AS kind,t.amount_delta::integer,CASE WHEN (p.require_purchase_amount OR p.type<>'stamps') THEN t.purchase_cents::integer END AS purchase_cents,t.ticket_ref::text,t.created_at,
  t.employee_id,CASE WHEN t.kind='bonus' THEN 'Kreyvi' ELSE coalesce(nullif(e.raw_user_meta_data->>'full_name',''),'Empleado') END::text AS employee_name,
  public.owner_customer_display_name(c.raw_user_meta_data->>'full_name') AS customer_name,
  t.reversal_of,t.reversal_reason::text,
  EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id) AS reversed,r.reward_label,CASE WHEN (p.require_purchase_amount OR p.type<>'stamps') THEN r.cost_cents END AS reward_cost_cents,b.name AS location_name,p.type AS program_type,b.currency::text AS currency
 FROM public.loyalty_transactions t
 JOIN public.loyalty_memberships m ON m.id=t.membership_id AND m.business_id=t.business_id
 JOIN public.loyalty_programs p ON p.business_id=t.business_id
 JOIN public.businesses b ON b.id=coalesce(t.operation_business_id,t.business_id)
 LEFT JOIN auth.users c ON c.id=m.customer_id LEFT JOIN auth.users e ON e.id=t.employee_id
 LEFT JOIN public.reward_redemptions r ON r.transaction_id=t.id
 WHERE coalesce(t.operation_business_id,t.business_id)=ANY(v_scope)
 AND (v_from IS NULL OR t.created_at>=v_from) AND (v_to IS NULL OR t.created_at<v_to)
 AND (p_employee IS NULL OR t.employee_id=p_employee) AND (p_kind IS NULL OR t.kind::text=p_kind)
 AND (p_search IS NULL OR strpos(lower(coalesce(t.ticket_ref,'')||' '||public.owner_customer_display_name(c.raw_user_meta_data->>'full_name')),lower(p_search))>0)
 )
 SELECT f.*,count(*) OVER() FROM filtered f ORDER BY f.created_at DESC,f.id DESC LIMIT p_limit OFFSET p_offset;
END $$;
REVOKE ALL ON FUNCTION public.business_group_transactions(uuid,uuid[],text,text,uuid,text,text,integer,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_transactions(uuid,uuid[],text,text,uuid,text,text,integer,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.business_owner_transactions(
 p_business uuid,p_from text,p_to text,p_employee uuid,p_kind text,p_search text,p_limit integer,p_offset integer
)
RETURNS TABLE(id uuid,kind text,amount_delta integer,purchase_cents integer,ticket_ref text,created_at timestamptz,
 employee_id uuid,employee_name text,customer_name text,reversal_of uuid,reversal_reason text,reversed boolean,reward_label text,reward_cost_cents integer,total_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT t.id,t.kind,t.amount_delta,t.purchase_cents,t.ticket_ref,t.created_at,t.employee_id,t.employee_name,t.customer_name,t.reversal_of,t.reversal_reason,t.reversed,t.reward_label,t.reward_cost_cents,t.total_count
 FROM public.business_group_transactions(p_business,ARRAY[p_business],p_from,p_to,p_employee,p_kind,p_search,p_limit,p_offset) t
$$;
CREATE FUNCTION public.business_group_staff(p_business uuid,p_selected uuid[])
RETURNS TABLE(user_id uuid,full_name text,email text,active boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_scope uuid[]:=public.business_report_scope(p_business,p_selected);
BEGIN
 RETURN QUERY SELECT s.user_id,max(s.full_name),max(s.email),bool_or(s.active)
 FROM unnest(v_scope) x(id) CROSS JOIN LATERAL public.business_staff_directory(x.id) s
 GROUP BY s.user_id ORDER BY max(s.full_name),s.user_id;
END $$;
REVOKE ALL ON FUNCTION public.business_group_staff(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_staff(uuid,uuid[]) TO authenticated;
CREATE FUNCTION public.business_group_customers(p_business uuid,p_selected uuid[])
RETURNS TABLE(user_id uuid,full_name text,email text,balance integer,total_earned integer,visits bigint,marketing_ok boolean,joined_at timestamptz,last_visit timestamptz,period_visits bigint,balance_details jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_scope uuid[]:=public.business_report_scope(p_business,p_selected);
BEGIN
 RETURN QUERY
 WITH activity AS (
  SELECT t.membership_id,count(*) FILTER(WHERE t.kind='earn') AS visits,
   max(t.created_at) FILTER(WHERE t.kind='earn') AS last_visit,
   count(*) FILTER(WHERE t.kind='earn' AND t.created_at>=now()-interval '30 days') AS recent
  FROM public.loyalty_transactions t WHERE coalesce(t.operation_business_id,t.business_id)=ANY(v_scope)
   AND t.kind IN ('earn','redeem') AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
  GROUP BY t.membership_id
 ), cards AS (
  SELECT m.*,coalesce(a.visits,0) AS local_visits,a.last_visit AS local_last,coalesce(a.recent,0) AS local_recent,
   b.name AS brand_name,b.currency AS brand_currency,p.type AS program_type,coalesce(c.opted_in,false) AS consent
  FROM public.loyalty_memberships m JOIN public.businesses b ON b.id=m.business_id
  JOIN public.loyalty_programs p ON p.business_id=m.business_id
  LEFT JOIN activity a ON a.membership_id=m.id
  LEFT JOIN public.marketing_consents c ON c.customer_id=m.customer_id AND c.business_id=m.business_id
  WHERE coalesce(m.signup_business_id,m.business_id)=ANY(v_scope) OR a.membership_id IS NOT NULL
 )
 SELECT c.customer_id,public.owner_customer_display_name(p.full_name),
  (left(split_part(u.email,'@',1),2)||repeat('X',greatest(3,length(split_part(u.email,'@',1))-2))
  ||'@'||left(split_part(u.email,'@',2),1)||repeat('X',greatest(3,length(split_part(u.email,'@',2))-1)))::text,
  CASE WHEN count(*)=1 THEN max(c.balance) ELSE 0 END,CASE WHEN count(*)=1 THEN max(c.total_earned) ELSE 0 END,
  sum(c.local_visits)::bigint,bool_or(c.consent),min(c.created_at),max(c.local_last),sum(c.local_recent)::bigint,
  jsonb_agg(jsonb_build_object('name',c.brand_name,'type',c.program_type,'currency',c.brand_currency,'balance',c.balance) ORDER BY c.brand_name,c.id)
 FROM cards c JOIN public.profiles p ON p.id=c.customer_id JOIN auth.users u ON u.id=c.customer_id
 GROUP BY c.customer_id,p.full_name,u.email ORDER BY min(c.created_at) DESC,c.customer_id;
END $$;
REVOKE ALL ON FUNCTION public.business_group_customers(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_customers(uuid,uuid[]) TO authenticated;
