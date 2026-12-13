-- Atomic notification queue with independent provider acceptance per recipient.
CREATE TABLE public.public_request_notifications(
 kind text NOT NULL CHECK(kind IN ('demo','access','support')),
 request_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 expanded_at timestamptz, PRIMARY KEY(kind,request_id)
);
CREATE TABLE public.public_request_deliveries(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL, request_id uuid NOT NULL,
 recipient text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','queued','unknown','failed')),
 attempts integer NOT NULL DEFAULT 0,next_attempt_at timestamptz NOT NULL DEFAULT now(),
 lease uuid,leased_at timestamptz,queued_at timestamptz,provider_ref text,last_error text,
 FOREIGN KEY(kind,request_id) REFERENCES public.public_request_notifications(kind,request_id) ON DELETE CASCADE,
 UNIQUE(kind,request_id,recipient)
);
ALTER TABLE public.public_request_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_request_deliveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.public_request_notifications,public.public_request_deliveries FROM PUBLIC,anon,authenticated,lp_auth;
CREATE INDEX public_request_delivery_due ON public.public_request_deliveries(next_attempt_at) WHERE status='pending';

CREATE FUNCTION public.enqueue_public_request_notification() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF TG_OP='DELETE' THEN
  IF TG_TABLE_NAME='support_requests' THEN DELETE FROM public.public_request_notifications WHERE kind='support' AND request_id=OLD.id;
  ELSE DELETE FROM public.public_request_notifications WHERE kind IN ('demo','access') AND request_id=OLD.id; END IF;
  RETURN OLD;
 END IF;
 IF TG_TABLE_NAME='support_requests' THEN
  INSERT INTO public.public_request_notifications(kind,request_id) VALUES('support',NEW.id) ON CONFLICT DO NOTHING;
 ELSE
  INSERT INTO public.public_request_notifications(kind,request_id) VALUES(NEW.request_kind,NEW.id) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_public_request_notification() FROM PUBLIC,anon,authenticated,lp_auth;
CREATE TRIGGER public_lead_notification AFTER INSERT OR UPDATE OF request_kind OR DELETE ON public.business_leads FOR EACH ROW EXECUTE FUNCTION public.enqueue_public_request_notification();
CREATE TRIGGER public_support_notification AFTER INSERT OR DELETE ON public.support_requests FOR EACH ROW EXECUTE FUNCTION public.enqueue_public_request_notification();

-- Recover unsent demos, including expired SMTP retries. Do not replay old sent mail.
INSERT INTO public.public_request_notifications(kind,request_id,created_at)
SELECT 'demo',o.lead_id,o.created_at FROM public.demo_notification_outbox o WHERE o.sent_at IS NULL
ON CONFLICT DO NOTHING;

CREATE FUNCTION public.claim_public_request_delivery(p_copies text[])
RETURNS TABLE(delivery_id uuid,lease uuid,recipient text,mailbox text,kind text,request_id uuid,contact_name text,contact_email text,business_name text,category text,city text,country_code text,contact_phone text,topic text,message text,crm_prospect_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE box text; chosen uuid; token uuid:=gen_random_uuid(); job record;
BEGIN
 SELECT lower(btrim(m.email)) INTO box FROM public.crm_mailbox m WHERE m.id=true;
 IF box IS NULL OR box !~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' THEN RETURN; END IF;
 UPDATE public.public_request_deliveries d SET status='unknown',last_error='STALE_LEASE',lease=NULL,leased_at=NULL
 WHERE d.status='pending' AND d.lease IS NOT NULL AND d.leased_at<now()-interval '10 minutes';
 FOR job IN SELECT q.kind,q.request_id FROM public.public_request_notifications q WHERE q.expanded_at IS NULL ORDER BY q.created_at FOR UPDATE SKIP LOCKED LIMIT 20 LOOP
  INSERT INTO public.public_request_deliveries(kind,request_id,recipient)
  SELECT job.kind,job.request_id,a.email FROM (SELECT DISTINCT lower(btrim(x)) AS email FROM unnest(array_append(coalesce(p_copies,ARRAY[]::text[]),box)) AS u(x)) a
  WHERE a.email ~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' ON CONFLICT ON CONSTRAINT public_request_deliveries_kind_request_id_recipient_key DO NOTHING;
  UPDATE public.public_request_notifications q SET expanded_at=now() WHERE q.kind=job.kind AND q.request_id=job.request_id;
 END LOOP;
 SELECT d.id INTO chosen FROM public.public_request_deliveries d
 WHERE d.status='pending' AND d.attempts<8 AND d.next_attempt_at<=now() AND d.lease IS NULL ORDER BY d.next_attempt_at,d.id FOR UPDATE SKIP LOCKED LIMIT 1;
 IF chosen IS NULL THEN RETURN; END IF;
 UPDATE public.public_request_deliveries d SET lease=token,leased_at=now(),attempts=d.attempts+1 WHERE d.id=chosen;
 RETURN QUERY SELECT d.id,token,d.recipient,box,d.kind,d.request_id,
 coalesce(l.contact_name,s.name),coalesce(l.contact_email,s.email),l.business_name,l.category,l.city,l.country_code,l.contact_phone,s.topic,coalesce(l.message,s.message),l.crm_prospect_id
 FROM public.public_request_deliveries d
 LEFT JOIN public.business_leads l ON d.kind IN ('demo','access') AND l.id=d.request_id
 LEFT JOIN public.support_requests s ON d.kind='support' AND s.id=d.request_id
 WHERE d.id=chosen AND (l.id IS NOT NULL OR s.id IS NOT NULL);
END $$;

CREATE FUNCTION public.finish_public_request_delivery(p_id uuid,p_lease uuid,p_status text,p_error text,p_ref text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF p_status NOT IN ('queued','retry','unknown','failed') THEN RAISE EXCEPTION 'Invalid delivery state'; END IF;
 UPDATE public.public_request_deliveries d SET
 status=CASE WHEN p_status='retry' AND d.attempts<8 THEN 'pending' WHEN p_status='retry' THEN 'failed' ELSE p_status END,
 queued_at=CASE WHEN p_status='queued' THEN now() ELSE NULL END,
 next_attempt_at=now()+make_interval(mins=>least(60,2^least(d.attempts,5))::integer),
 last_error=CASE WHEN p_status='queued' THEN NULL ELSE left(coalesce(p_error,'UNCONFIRMED'),80) END,
 provider_ref=CASE WHEN p_status='queued' THEN left(p_ref,250) ELSE NULL END,lease=NULL,leased_at=NULL
 WHERE d.id=p_id AND d.lease=p_lease AND d.status='pending';
END $$;
REVOKE ALL ON FUNCTION public.claim_public_request_delivery(text[]),public.finish_public_request_delivery(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_public_request_delivery(text[]),public.finish_public_request_delivery(uuid,uuid,text,text,text) TO lp_auth;
