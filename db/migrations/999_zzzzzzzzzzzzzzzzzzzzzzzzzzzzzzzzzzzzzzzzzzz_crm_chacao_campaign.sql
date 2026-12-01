-- New owner-requested scope: Chacao municipality. An old barrio-specific
-- authorization cannot carry over into the expanded campaign.
UPDATE public.crm_caracas_campaign SET enabled=false;
ALTER TABLE public.crm_caracas_campaign DROP CONSTRAINT crm_caracas_campaign_approved_check;
ALTER TABLE public.crm_caracas_campaign ADD CONSTRAINT crm_caracas_campaign_approved_check CHECK (jsonb_typeof(approved)='array' AND jsonb_array_length(approved) BETWEEN 1 AND 30);
