-- Preserve RLS authorization; evaluate actor-wide checks once per SQL statement.
ALTER POLICY crm_admin_only ON public.crm_prospects USING ((SELECT public.is_platform_admin())) WITH CHECK ((SELECT public.is_platform_admin()));
ALTER POLICY crm_marketing_read ON public.crm_prospects USING (
 CASE WHEN (SELECT public.crm_marketing_active()) THEN public.crm_marketing_visible(country_code,state_code,municipality_code,locality_code,neighborhood) ELSE false END
);
ALTER POLICY crm_mail_history_admin ON public.crm_mail_history USING ((SELECT public.is_platform_admin())) WITH CHECK ((SELECT public.is_platform_admin()));
ALTER POLICY crm_marketing_history_read ON public.crm_mail_history USING (
 CASE WHEN (SELECT public.crm_marketing_active()) THEN EXISTS (SELECT 1 FROM public.crm_prospects p WHERE lower(crm_mail_history.correspondent) IN(lower(p.email),lower(p.public_email))) ELSE false END
);
-- The unfiltered, default alphabetical view must not sort the entire directory.
CREATE INDEX IF NOT EXISTS crm_prospects_open_name_idx ON public.crm_prospects(lower(name),id) WHERE closed_at IS NULL;
CREATE INDEX IF NOT EXISTS crm_prospects_all_name_idx ON public.crm_prospects(lower(name),id);
CREATE INDEX IF NOT EXISTS crm_mail_history_delivered_idx ON public.crm_mail_history(correspondent,occurred_at DESC) WHERE direction='outbound' AND delivery_status='delivered';
ANALYZE public.crm_prospects;
ANALYZE public.crm_mail_history;
