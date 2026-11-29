CREATE OR REPLACE FUNCTION public.manager_campaign_performance(p_business uuid,p_days integer)
RETURNS TABLE(id uuid,title text,delivered bigint,seen bigint,returned bigint,purchases bigint,sales_cents bigint,priced bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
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
 WHERE o.business_id=p_business AND o.archived_at IS NULL AND r.received_at>=now()-make_interval(days=>p_days) AND r.received_at<=now()
 GROUP BY o.id,o.title ORDER BY max(r.received_at) DESC LIMIT 100;
END $$;
REVOKE ALL ON FUNCTION public.manager_campaign_performance(uuid,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_campaign_performance(uuid,integer) TO authenticated;
