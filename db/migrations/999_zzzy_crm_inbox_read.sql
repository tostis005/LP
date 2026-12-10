-- Read state belongs to each administrator; no changes to provider flags.
CREATE TABLE public.crm_mail_read (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 mailbox text NOT NULL, external_id text NOT NULL, correspondent text NOT NULL,
 read_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,mailbox,external_id,correspondent)
);
CREATE TABLE public.crm_reply_attempts (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 attempt_id uuid NOT NULL, mailbox text NOT NULL, external_id text NOT NULL, correspondent text NOT NULL,
 queued_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,attempt_id)
);
ALTER TABLE public.crm_mail_read ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_reply_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY crm_mail_read_own_admin ON public.crm_mail_read FOR ALL TO authenticated
 USING(public.is_platform_admin() AND user_id=auth.uid()) WITH CHECK(public.is_platform_admin() AND user_id=auth.uid());
CREATE POLICY crm_reply_attempts_own_admin ON public.crm_reply_attempts FOR ALL TO authenticated
 USING(public.is_platform_admin() AND user_id=auth.uid()) WITH CHECK(public.is_platform_admin() AND user_id=auth.uid());
REVOKE ALL ON public.crm_mail_read,public.crm_reply_attempts FROM PUBLIC,anon;
GRANT SELECT,INSERT,DELETE ON public.crm_mail_read TO authenticated;
GRANT SELECT,INSERT,UPDATE ON public.crm_reply_attempts TO authenticated;
CREATE INDEX crm_mail_history_inbox_recent_idx ON public.crm_mail_history(mailbox,occurred_at DESC,external_id,correspondent) WHERE source='inbox' AND direction='inbound';
