-- Extend the existing sync without deleting historical correspondence.
ALTER TABLE public.crm_mail_history DROP CONSTRAINT crm_mail_history_source_check;
ALTER TABLE public.crm_mail_history ADD CONSTRAINT crm_mail_history_source_check CHECK(source IN ('inbox','sent','logs'));
ALTER TABLE public.crm_mail_sync DROP CONSTRAINT crm_mail_sync_source_check;
ALTER TABLE public.crm_mail_sync ADD CONSTRAINT crm_mail_sync_source_check CHECK(source IN ('inbox','sent','archive','logs'));
