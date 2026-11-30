-- Separate approval for Caracas. No recipient data is stored in GitHub.
CREATE TABLE public.crm_caracas_campaign (
 id boolean PRIMARY KEY DEFAULT true CHECK (id),
 authorized_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 fiscal_address text NOT NULL CHECK (length(fiscal_address) BETWEEN 10 AND 500),
 approved jsonb NOT NULL CHECK (jsonb_typeof(approved)='array' AND jsonb_array_length(approved) BETWEEN 1 AND 19),
 enabled boolean NOT NULL DEFAULT false,
 approved_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_caracas_campaign ENABLE ROW LEVEL SECURITY;
CREATE POLICY crm_caracas_campaign_admin ON public.crm_caracas_campaign FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());
REVOKE ALL ON public.crm_caracas_campaign FROM PUBLIC,anon;
GRANT SELECT,INSERT,UPDATE ON public.crm_caracas_campaign TO authenticated;
CREATE FUNCTION public.crm_caracas_campaign_actor() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT authorized_by FROM public.crm_caracas_campaign WHERE id=true AND enabled AND approved_at>now()-interval '48 hours'
$$;
REVOKE ALL ON FUNCTION public.crm_caracas_campaign_actor() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.crm_caracas_campaign_actor() TO lp_auth;
