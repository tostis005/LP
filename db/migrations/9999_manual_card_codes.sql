-- Permanent manual lookup code per individual loyalty membership. QR tokens remain unchanged.
ALTER TABLE public.loyalty_memberships ADD COLUMN manual_code text;
ALTER TABLE public.loyalty_memberships ALTER COLUMN manual_code SET DEFAULT upper(left(replace(gen_random_uuid()::text,'-',''),12));
UPDATE public.loyalty_memberships SET manual_code=DEFAULT WHERE manual_code IS NULL;
ALTER TABLE public.loyalty_memberships ALTER COLUMN manual_code SET NOT NULL;
ALTER TABLE public.loyalty_memberships ADD CONSTRAINT loyalty_memberships_manual_code_format CHECK (manual_code ~ '^[A-F0-9]{12}$');
ALTER TABLE public.loyalty_memberships ADD CONSTRAINT loyalty_memberships_manual_code_unique UNIQUE (manual_code);

CREATE FUNCTION public.staff_resolve_manual_card(p_code text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT m.card_token FROM public.loyalty_memberships m
 WHERE auth.uid() IS NOT NULL AND m.manual_code=p_code
 AND public.is_business_staff(m.business_id)
 AND EXISTS (SELECT 1 FROM public.staff_lookup_card(m.card_token))
$$;
REVOKE ALL ON FUNCTION public.staff_resolve_manual_card(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_resolve_manual_card(text) TO authenticated;

CREATE FUNCTION public.business_find_manual_card(p_business uuid,p_code text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT m.customer_id FROM public.loyalty_memberships m
 WHERE auth.uid() IS NOT NULL AND m.business_id=p_business AND m.manual_code=p_code
 AND (public.is_business_manager(p_business) OR public.is_platform_admin())
$$;
REVOKE ALL ON FUNCTION public.business_find_manual_card(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_find_manual_card(uuid,text) TO authenticated;
