-- Billing overview only: existing subscriptions and charge ledgers remain
-- authoritative. Group linkage alone never grants a financial permission.
CREATE FUNCTION public.business_group_billing(p_business uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_root uuid; v_scope uuid[];
BEGIN
 IF NOT (coalesce(public.is_business_owner(p_business),false) OR coalesce(public.is_platform_admin(),false))
 THEN RAISE EXCEPTION 'Solo el propietario puede consultar la facturación'; END IF;
 SELECT coalesce(b.parent_business_id,b.id) INTO v_root FROM public.businesses b WHERE b.id=p_business;
 IF v_root IS NULL THEN RAISE EXCEPTION 'Negocio no disponible'; END IF;
 SELECT array_agg(b.id) INTO v_scope FROM public.businesses b
 WHERE (b.id=v_root OR b.parent_business_id=v_root)
 AND (public.is_business_owner(b.id) OR public.is_platform_admin());
 RETURN (
 WITH contracts AS (
  SELECT b.id,b.name,b.currency,b.active,bill.status,bill.agreed_monthly_cents
  FROM public.businesses b LEFT JOIN public.business_billing bill ON bill.business_id=b.id
  WHERE b.id=ANY(v_scope)
 ), monthly AS (
  SELECT c.currency,sum(c.agreed_monthly_cents)::bigint AS monthly_cents,
   count(*) FILTER(WHERE c.agreed_monthly_cents IS NULL)::int AS unspecified
  FROM contracts c WHERE c.active AND coalesce(c.status,'') NOT IN ('canceled','incomplete_expired')
  GROUP BY c.currency
 ), usage AS (
  SELECT u.currency,u.channel,sum(u.amount_cents)::bigint AS amount_cents,sum(u.messages)::bigint AS messages
  FROM unnest(v_scope) b(id) CROSS JOIN LATERAL public.business_marketing_usage(b.id) u
  GROUP BY u.currency,u.channel
 ), pending AS (
  SELECT c.currency,sum(c.amount_cents)::bigint AS amount_cents,count(*)::bigint AS entries
  FROM public.offer_campaign_charges c WHERE c.business_id=ANY(v_scope) AND c.invoiced_at IS NULL
  GROUP BY c.currency
 )
 SELECT jsonb_build_object(
  'locations',coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.name,c.id) FROM contracts c),'[]'::jsonb),
  'monthly',coalesce((SELECT jsonb_agg(to_jsonb(m) ORDER BY m.currency) FROM monthly m),'[]'::jsonb),
  'usage',coalesce((SELECT jsonb_agg(to_jsonb(u) ORDER BY u.currency,u.channel) FROM usage u),'[]'::jsonb),
  'pending',coalesce((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.currency) FROM pending p),'[]'::jsonb)
 ));
END $$;
REVOKE ALL ON FUNCTION public.business_group_billing(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_group_billing(uuid) TO authenticated;
