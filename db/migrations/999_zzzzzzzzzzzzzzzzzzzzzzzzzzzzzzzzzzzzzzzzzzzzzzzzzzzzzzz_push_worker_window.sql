-- Only already queued/confirmed campaigns, never drafts or completed sends.
-- The recent horizon prevents resurrecting historic abandoned sends.
CREATE OR REPLACE FUNCTION public.pending_push_campaigns(p_limit integer DEFAULT 5)
RETURNS TABLE(id uuid,offer_id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT p.id,(SELECT o.id FROM public.business_offers o WHERE o.push_campaign_id=p.id AND o.archived_at IS NULL LIMIT 1)
 FROM public.push_campaigns p
 WHERE p.status IN ('queued','sending')
 AND (p.created_at>=now()-interval '24 hours' OR EXISTS(SELECT 1 FROM public.business_offers o JOIN public.offer_campaign_charges c ON c.offer_id=o.id AND c.channel='push' WHERE o.push_campaign_id=p.id AND o.archived_at IS NULL AND c.confirmed_at>=now()-interval '24 hours'))
 AND NOT EXISTS(SELECT 1 FROM public.business_offers o WHERE o.push_campaign_id=p.id AND o.archived_at IS NOT NULL)
 AND EXISTS(SELECT 1 FROM public.push_deliveries d WHERE d.campaign_id=p.id
 AND (d.status='pending' OR (d.status='sending' AND d.reserved_at<now()-interval '10 minutes')))
 ORDER BY p.created_at,p.id LIMIT greatest(1,least(coalesce(p_limit,5),10))
$$;
REVOKE ALL ON FUNCTION public.pending_push_campaigns(integer) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.pending_push_campaigns(integer) TO lp_auth;

