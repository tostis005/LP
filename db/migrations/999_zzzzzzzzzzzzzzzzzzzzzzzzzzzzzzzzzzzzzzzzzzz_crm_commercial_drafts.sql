-- Campaign content and recipient selections stay in PostgreSQL. Authorization
-- is the existing revocable owner channel, not a new permission per campaign.
CREATE TABLE public.crm_commercial_drafts (
 slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9][a-z0-9-]{0,63}$'),
 owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 selected jsonb NOT NULL CHECK (jsonb_typeof(selected)='array' AND jsonb_array_length(selected)>0),
 subject text NOT NULL CHECK (length(subject) BETWEEN 1 AND 240),
 body text NOT NULL CHECK (length(body) BETWEEN 1 AND 15000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.crm_commercial_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY crm_commercial_drafts_owner ON public.crm_commercial_drafts FOR ALL TO authenticated USING (public.is_platform_admin() AND owner_id=auth.uid()) WITH CHECK (public.is_platform_admin() AND owner_id=auth.uid());
REVOKE ALL ON public.crm_commercial_drafts FROM PUBLIC,anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.crm_commercial_drafts TO authenticated;
