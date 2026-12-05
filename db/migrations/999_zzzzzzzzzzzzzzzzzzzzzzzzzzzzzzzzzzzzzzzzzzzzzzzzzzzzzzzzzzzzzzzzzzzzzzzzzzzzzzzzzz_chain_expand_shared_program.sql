-- Append empty shops to a running shared program. Existing locations, cards,
-- employee permissions, and financial contracts are never detached or merged.
CREATE OR REPLACE FUNCTION public.admin_shared_program_plan(p_business uuid,p_locations uuid[])
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_saved uuid[]; v_selected uuid[]; v_active uuid[]; v_result jsonb;
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no encontrado'; END IF;
 SELECT d.location_ids INTO v_saved FROM public.shared_loyalty_program_drafts d WHERE d.program_business_id=v_root;
 SELECT ARRAY(SELECT s.location_id FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_root ORDER BY s.location_id) INTO v_active;
 IF cardinality(v_active)>0 THEN v_saved:=ARRAY[v_root]||v_active; END IF;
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
   (cardinality(v_active)>0 AND (b.id=v_root OR b.id=ANY(v_active))) AS participating,
   CASE WHEN NOT b.active THEN 'inactivo'
    WHEN p.type IS NULL OR r.type IS NULL THEN 'sin_programa'
    WHEN b.currency IS DISTINCT FROM r.currency THEN 'moneda_distinta'
    WHEN p.type IS DISTINCT FROM r.type AND NOT(b.id=ANY(v_active)) THEN 'tipo_distinto'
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
  'active',cardinality(v_active)>0,
  'active_ids',to_jsonb(CASE WHEN cardinality(v_active)>0 THEN ARRAY[v_root]||v_active ELSE ARRAY[]::uuid[] END),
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
CREATE FUNCTION public.admin_extend_shared_program(p_business uuid,p_locations uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_current uuid[]; v_new uuid[]; v_all uuid[]; v_plan jsonb; v_type text; v_currency text;
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_locations IS NULL OR cardinality(p_locations) NOT BETWEEN 2 AND 100 OR array_position(p_locations,NULL::uuid) IS NOT NULL
 THEN RAISE EXCEPTION 'Selecciona la matriz y los establecimientos'; END IF;
 PERFORM pg_advisory_xact_lock(71934211);
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no encontrado'; END IF;
 SELECT ARRAY(SELECT s.location_id FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_root ORDER BY s.location_id) INTO v_current;
 IF cardinality(v_current)=0 THEN RAISE EXCEPTION 'El programa compartido no está activo'; END IF;
 v_current:=ARRAY[v_root]||v_current;
 SELECT ARRAY(SELECT DISTINCT unnest(p_locations) ORDER BY 1) INTO v_all;
 IF NOT(v_current <@ v_all) THEN RAISE EXCEPTION 'No se pueden retirar locales de un programa activo sin migración'; END IF;
 SELECT ARRAY(SELECT x FROM unnest(v_all) x WHERE NOT(x=ANY(v_current))) INTO v_new;
 IF cardinality(v_new)=0 THEN RETURN public.admin_shared_program_plan(v_root,NULL); END IF;
 -- Serialize with enrollment and lock the configuration being checked.
 LOCK TABLE public.loyalty_memberships IN SHARE ROW EXCLUSIVE MODE;
 PERFORM 1 FROM public.businesses b WHERE b.id=ANY(v_all) ORDER BY b.id FOR UPDATE;
 PERFORM 1 FROM public.loyalty_programs p WHERE p.business_id=ANY(v_all) ORDER BY p.business_id FOR SHARE;
 SELECT p.type,b.currency INTO v_type,v_currency FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id
 WHERE b.id=v_root AND b.active AND b.public_listing AND b.parent_business_id IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'La matriz debe estar activa, publicada y tener un programa'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(v_new) x LEFT JOIN public.businesses b ON b.id=x LEFT JOIN public.loyalty_programs p ON p.business_id=x
 WHERE b.id IS NULL OR b.parent_business_id IS DISTINCT FROM v_root OR NOT b.active OR b.currency IS DISTINCT FROM v_currency OR p.type IS DISTINCT FROM v_type)
 THEN RAISE EXCEPTION 'Los nuevos locales deben estar activos, pertenecer al grupo y tener el mismo tipo de programa y moneda'; END IF;
 IF EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.location_id=ANY(v_new) OR s.program_business_id=ANY(v_new))
 THEN RAISE EXCEPTION 'Uno de los locales pertenece a otro programa compartido'; END IF;
 IF EXISTS(SELECT 1 FROM public.loyalty_memberships m WHERE m.business_id=ANY(v_new))
 THEN RAISE EXCEPTION 'Hay tarjetas locales existentes que requieren migración'; END IF;
 -- Avoid abandoning any local campaign configuration. Historical archived
 -- offers are retained; live or draft offers must be reviewed first.
 IF EXISTS(SELECT 1 FROM public.business_offers o WHERE o.business_id=ANY(v_new) AND o.archived_at IS NULL)
 THEN RAISE EXCEPTION 'Revisa y archiva las campañas locales antes de incorporar el establecimiento'; END IF;
 INSERT INTO public.shared_loyalty_locations(location_id,program_business_id) SELECT x,v_root FROM unnest(v_new) x;
 INSERT INTO public.shared_loyalty_program_drafts(program_business_id,location_ids,updated_by)
 VALUES(v_root,v_all,auth.uid()) ON CONFLICT(program_business_id) DO UPDATE
 SET location_ids=excluded.location_ids,updated_by=excluded.updated_by,updated_at=now();
 RETURN public.admin_shared_program_plan(v_root,NULL);
END $$;
REVOKE ALL ON FUNCTION public.admin_extend_shared_program(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_extend_shared_program(uuid,uuid[]) TO authenticated;
