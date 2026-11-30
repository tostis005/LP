-- Engagement invitations are notices, not rewards. Return only invitations eligible for the signed-in customer.
CREATE FUNCTION public.customer_engagement_invitations() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH owned AS (
  SELECT m.* FROM public.loyalty_memberships m JOIN public.businesses b ON b.id=m.business_id AND b.active WHERE m.customer_id=auth.uid()
 ), invitations AS (
  SELECT lc.id,m.id AS membership,b.name AS business,b.id AS business_id,lc.kind,lc.title,lc.action_url,lc.action_message,lc.created_at
  FROM owned m JOIN public.businesses b ON b.id=m.business_id JOIN public.growth_campaigns lc ON lc.business_id=m.business_id
  WHERE lc.kind IN ('review','follow') AND (lc.offer_id IS NOT NULL OR lc.stamp_repeat='once') AND public.experience_link_eligible(lc,m)
  AND NOT EXISTS(SELECT 1 FROM public.experience_link_responses lr WHERE lr.campaign_id=lc.id AND lr.membership_id=m.id AND lr.threshold_total=0)
  UNION ALL
  SELECT sg.id,m.id,b.name,b.id,lc.kind,lc.title,lc.action_url,lc.action_message,lc.created_at
  FROM owned m JOIN public.businesses b ON b.id=m.business_id JOIN public.stamp_milestone_grants sg ON sg.membership_id=m.id AND sg.threshold_total<=m.total_earned
  JOIN public.stamp_milestone_rules sr ON sr.id=sg.rule_id AND sr.active JOIN public.growth_campaigns lc ON lc.id=sr.game_campaign_id AND lc.business_id=m.business_id
  WHERE lc.kind IN ('review','follow') AND lc.stamp_repeat='cycle' AND public.experience_link_eligible(lc,m)
  AND NOT EXISTS(SELECT 1 FROM public.experience_link_responses lr WHERE lr.campaign_id=lc.id AND lr.membership_id=m.id AND lr.threshold_total=sg.threshold_total)
 ) SELECT coalesce(jsonb_agg(to_jsonb(i)-'created_at' ORDER BY i.created_at DESC,i.id),'[]'::jsonb)
 FROM (SELECT * FROM invitations ORDER BY created_at DESC,id LIMIT 100) i
$$;
REVOKE ALL ON FUNCTION public.customer_engagement_invitations() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.customer_engagement_invitations() TO authenticated;
