-- Shared group structure; no changes to existing card balances or access grants.
CREATE OR REPLACE FUNCTION public.admin_set_business_group(p_business uuid,p_parent uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(71934211);
 IF NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=p_business) THEN RAISE EXCEPTION 'Negocio no encontrado'; END IF;
 IF p_parent IS NOT NULL THEN
  IF p_business=p_parent OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=p_parent AND active AND parent_business_id IS NULL)
    OR EXISTS(SELECT 1 FROM public.businesses WHERE parent_business_id=p_business)
  THEN RAISE EXCEPTION 'Selecciona una empresa matriz activa sin crear una jerarquía anidada'; END IF;
 END IF;
 UPDATE public.businesses SET parent_business_id=p_parent WHERE id=p_business;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_business_group(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_set_business_group(uuid,uuid) TO authenticated;

-- Consolidation is read-only and includes only establishments already authorized for this actor.
-- Distinct customer IDs are counted once, not once per membership. Mixed currencies/programs
-- are deliberately not added; the individual reports retain their existing financial detail.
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
  SELECT t.business_id,t.kind,m.customer_id FROM public.loyalty_transactions t
  JOIN public.loyalty_memberships m ON m.id=t.membership_id
  WHERE t.business_id=ANY(v_selected) AND t.kind IN ('earn','redeem')
   AND t.created_at>=now()-make_interval(days=>p_days) AND t.created_at<=now()
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 ), per_customer AS (
  SELECT customer_id,count(*) AS visits FROM tx WHERE kind='earn' GROUP BY customer_id
 ), per_branch AS (
  SELECT b.id,b.name,
   count(*) FILTER(WHERE t.kind='earn') AS visits,
   count(*) FILTER(WHERE t.kind='redeem') AS redemptions,
   count(DISTINCT t.customer_id) FILTER(WHERE t.kind='earn') AS active_customers
  FROM public.businesses b LEFT JOIN tx t ON t.business_id=b.id
  WHERE b.id=ANY(v_selected) GROUP BY b.id,b.name
 )
 SELECT jsonb_build_object(
  'branches',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',b.id,'name',b.name) ORDER BY b.name,b.id),'[]'::jsonb) FROM public.businesses b WHERE b.id=ANY(v_allowed)),
  'rows',(SELECT coalesce(jsonb_agg(to_jsonb(p) ORDER BY p.name,p.id),'[]'::jsonb) FROM per_branch p),
  'customers',(SELECT count(DISTINCT m.customer_id) FROM public.loyalty_memberships m WHERE m.business_id=ANY(v_selected)),
  'active_customers',(SELECT count(*) FROM per_customer),
  'repeat_customers',(SELECT count(*) FROM per_customer WHERE visits>=2),
  'visits',(SELECT count(*) FROM tx WHERE kind='earn'),
  'redemptions',(SELECT count(*) FROM tx WHERE kind='redeem')
 ) INTO v_result;
 RETURN v_result;
END $$;
REVOKE ALL ON FUNCTION public.business_group_report(uuid,uuid[],integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_report(uuid,uuid[],integer) TO authenticated;
