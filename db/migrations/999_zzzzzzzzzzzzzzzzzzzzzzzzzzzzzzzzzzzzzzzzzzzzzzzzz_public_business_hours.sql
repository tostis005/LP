-- Only the public-facing schedule, never owner/audit metadata.
CREATE FUNCTION public.public_business_hours(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT jsonb_build_object('timezone',h.document->'timezone','weekly',h.document->'weekly','exceptions',coalesce((
  SELECT jsonb_object_agg(e.key,e.value) FROM jsonb_each(h.document->'exceptions') e
  WHERE e.key >= to_char((now() AT TIME ZONE (h.document->>'timezone'))::date,'YYYY-MM-DD')
    AND e.key <= to_char((now() AT TIME ZONE (h.document->>'timezone'))::date+14,'YYYY-MM-DD')
 ),'{}'::jsonb))
 FROM public.business_opening_hours h JOIN public.businesses b ON b.id=h.business_id
 WHERE b.slug=p_slug AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs lp WHERE lp.business_id=b.id)
$$;
REVOKE ALL ON FUNCTION public.public_business_hours(text) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.public_business_hours(text) TO anon,authenticated;
