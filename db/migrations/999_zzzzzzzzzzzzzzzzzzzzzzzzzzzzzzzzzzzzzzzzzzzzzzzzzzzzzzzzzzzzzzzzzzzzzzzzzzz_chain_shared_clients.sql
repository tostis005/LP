-- Public mapping only exposes published active storefronts and their common
-- card owner. It contains no customer information.
CREATE FUNCTION public.public_shared_programs()
RETURNS TABLE(location_id uuid,program_business_id uuid,program_slug text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT s.location_id,s.program_business_id,b.slug
 FROM public.shared_loyalty_locations s
 JOIN public.businesses l ON l.id=s.location_id AND l.active AND l.public_listing
 JOIN public.businesses b ON b.id=s.program_business_id AND b.active AND b.public_listing
 WHERE public.loyalty_location_matches(s.program_business_id,s.location_id)
$$;
REVOKE ALL ON FUNCTION public.public_shared_programs() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_shared_programs() TO anon,authenticated;

-- One cache entry per employee's real location; rules are from the canonical
-- program. The existing offline authorization revision remains local.
CREATE FUNCTION public.staff_checkout_programs()
RETURNS SETOF public.loyalty_programs LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT (jsonb_populate_record(NULL::public.loyalty_programs,to_jsonb(p)||jsonb_build_object('business_id',m.business_id))).*
 FROM public.business_members m JOIN public.businesses b ON b.id=m.business_id AND b.active
 JOIN public.loyalty_programs p ON p.business_id=public.shared_loyalty_owner(m.business_id)
 WHERE m.user_id=auth.uid() AND m.active AND m.role='employee'
 AND public.loyalty_location_matches(p.business_id,m.business_id)
$$;
REVOKE ALL ON FUNCTION public.staff_checkout_programs() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_checkout_programs() TO authenticated;
