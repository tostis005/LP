-- Explicit opt-in planning for a common program. This table stores only a
-- configuration draft, not a live authorization or a second loyalty balance.
CREATE TABLE IF NOT EXISTS public.shared_loyalty_program_drafts(
 program_business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 location_ids uuid[] NOT NULL,
 updated_by uuid NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(cardinality(location_ids) BETWEEN 2 AND 100),
 CHECK(array_position(location_ids,NULL::uuid) IS NULL),
 CHECK(program_business_id=ANY(location_ids))
);
ALTER TABLE public.shared_loyalty_program_drafts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shared_loyalty_program_drafts FROM PUBLIC,anon,authenticated,lp_api;

-- Plan and preflight are intentionally restricted to platform administration.
-- A saved plan is revalidated on every read, including after a location changes
-- group, currency, program, publication or receives its first local card.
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
REVOKE ALL ON FUNCTION public.admin_shared_program_plan(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_shared_program_plan(uuid,uuid[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_save_shared_program_plan(p_business uuid,p_locations uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_plan jsonb; v_root uuid; v_selected uuid[];
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_locations IS NULL THEN RAISE EXCEPTION 'Selecciona los establecimientos'; END IF;
 PERFORM pg_advisory_xact_lock(71934211);
 v_plan:=public.admin_shared_program_plan(p_business,p_locations);
 v_root:=(v_plan->>'root')::uuid;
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
REVOKE ALL ON FUNCTION public.admin_save_shared_program_plan(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_save_shared_program_plan(uuid,uuid[]) TO authenticated;
