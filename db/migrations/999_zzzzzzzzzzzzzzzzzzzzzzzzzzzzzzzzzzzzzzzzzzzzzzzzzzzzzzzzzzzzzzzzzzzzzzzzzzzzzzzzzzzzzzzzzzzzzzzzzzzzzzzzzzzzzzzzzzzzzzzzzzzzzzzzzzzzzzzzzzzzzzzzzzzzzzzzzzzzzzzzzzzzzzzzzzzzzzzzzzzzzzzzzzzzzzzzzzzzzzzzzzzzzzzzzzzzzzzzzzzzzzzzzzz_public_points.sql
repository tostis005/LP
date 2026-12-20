-- Read-only catalogue for the public join page. Match the direct-link
-- visibility rules of public_business_details and public_stamp_milestones.
-- Never expose internal costs, balances, customer data or voucher tokens.
CREATE FUNCTION public.public_point_reward_choices(p_slug text)
RETURNS TABLE(id uuid,label text,points_cost integer,tiered boolean,image_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT o.id,o.label,coalesce(o.points_cost,p.reward_cost),
        public.has_point_reward_tiers(b.id),o.image_url
 FROM public.businesses b
 JOIN public.loyalty_programs p ON p.business_id=b.id AND p.type='points'
 JOIN public.reward_options o ON o.business_id=b.id AND o.active
 WHERE b.slug=p_slug AND b.active AND coalesce(o.points_cost,p.reward_cost)>0
 ORDER BY coalesce(o.points_cost,p.reward_cost),o.position,o.label,o.id
$$;
REVOKE ALL ON FUNCTION public.public_point_reward_choices(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_point_reward_choices(text) TO anon,authenticated;
