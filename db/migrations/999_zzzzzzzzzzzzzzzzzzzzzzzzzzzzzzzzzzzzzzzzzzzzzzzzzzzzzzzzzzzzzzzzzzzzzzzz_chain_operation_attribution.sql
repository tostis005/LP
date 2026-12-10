-- Separate the card/program owner (business_id) from the establishment at
-- which an operation is performed. Existing data stays untouched and reads
-- fall back to business_id. Until the shared-program authorization flow is
-- implemented, every new transaction must still belong to its own business.
ALTER TABLE public.loyalty_transactions ADD COLUMN IF NOT EXISTS operation_business_id uuid
 REFERENCES public.businesses(id);
CREATE INDEX IF NOT EXISTS loyalty_transactions_operation_date
 ON public.loyalty_transactions((coalesce(operation_business_id,business_id)),created_at DESC);
CREATE OR REPLACE FUNCTION public.set_loyalty_operation_business()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_original uuid;
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.operation_business_id IS DISTINCT FROM OLD.operation_business_id THEN
   RAISE EXCEPTION 'No se puede cambiar el establecimiento de una operación registrada';
  END IF;
  RETURN NEW;
 END IF;
 IF NEW.reversal_of IS NOT NULL THEN
  SELECT coalesce(t.operation_business_id,t.business_id) INTO v_original
  FROM public.loyalty_transactions t WHERE t.id=NEW.reversal_of;
  IF v_original IS NULL THEN RAISE EXCEPTION 'Operación original no encontrada'; END IF;
 ELSE
  v_original:=NEW.business_id;
 END IF;
 IF NEW.operation_business_id IS NOT NULL AND NEW.operation_business_id<>v_original THEN
  RAISE EXCEPTION 'La tarjeta compartida todavía no está habilitada para otras sucursales';
 END IF;
 NEW.operation_business_id:=v_original;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.set_loyalty_operation_business() FROM PUBLIC,anon,authenticated,lp_api;
DROP TRIGGER IF EXISTS set_loyalty_operation_business ON public.loyalty_transactions;
CREATE TRIGGER set_loyalty_operation_business BEFORE INSERT OR UPDATE OF operation_business_id ON public.loyalty_transactions
 FOR EACH ROW EXECUTE FUNCTION public.set_loyalty_operation_business();

-- Shared and independent programs use the same report. Financial amounts are
-- never summed across currencies; reward units are separated by program type.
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
  FROM public.businesses b LEFT JOIN public.loyalty_programs p ON p.business_id=b.id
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
  'customers',(SELECT count(DISTINCT m.customer_id) FROM public.loyalty_memberships m WHERE m.business_id=ANY(v_selected)),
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
REVOKE ALL ON FUNCTION public.business_group_report(uuid,uuid[],integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_report(uuid,uuid[],integer) TO authenticated;
