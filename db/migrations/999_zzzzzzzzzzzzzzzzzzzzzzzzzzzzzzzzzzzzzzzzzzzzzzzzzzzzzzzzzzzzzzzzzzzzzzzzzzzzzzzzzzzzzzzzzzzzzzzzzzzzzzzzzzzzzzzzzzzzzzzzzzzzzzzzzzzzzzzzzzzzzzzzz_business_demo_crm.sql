-- Inbound demo requests: preserve the existing lead workflow, link a CRM prospect
-- and queue a real notification atomically. No direct public table privileges.
ALTER TABLE public.business_leads ADD COLUMN IF NOT EXISTS request_kind text NOT NULL DEFAULT 'access' CHECK(request_kind IN ('access','demo'));
ALTER TABLE public.business_leads ADD COLUMN IF NOT EXISTS contact_phone text NOT NULL DEFAULT '';
ALTER TABLE public.business_leads ADD COLUMN IF NOT EXISTS country_code text;
ALTER TABLE public.business_leads ADD COLUMN IF NOT EXISTS crm_prospect_id uuid REFERENCES public.crm_prospects(id) ON DELETE SET NULL;

CREATE TABLE public.demo_notification_outbox(
 lead_id uuid PRIMARY KEY REFERENCES public.business_leads(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 attempts integer NOT NULL DEFAULT 0,
 next_attempt_at timestamptz NOT NULL DEFAULT now(),
 lease uuid,
 leased_at timestamptz,
 sent_at timestamptz,
 last_error text
);
ALTER TABLE public.demo_notification_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.demo_notification_outbox FROM PUBLIC,anon,authenticated,lp_auth;

CREATE FUNCTION public.submit_business_demo(n text,c text,e text,cat text,place text,country text,phone text,msg text,consent boolean) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE lead uuid; prospect uuid; region record; existing public.business_leads%ROWTYPE; sector text; note text;
BEGIN
 n:=btrim(coalesce(n,'')); c:=btrim(coalesce(c,'')); e:=lower(btrim(coalesce(e,'')));
 place:=btrim(coalesce(place,'')); country:=upper(btrim(coalesce(country,''))); phone:=btrim(coalesce(phone,'')); msg:=btrim(coalesce(msg,'')); sector:=coalesce(nullif(btrim(cat),''),'Otros');
 IF length(n) NOT BETWEEN 2 AND 120 OR length(c) NOT BETWEEN 2 AND 120 OR length(place) NOT BETWEEN 2 AND 120 OR length(e)>254 OR e !~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' OR country !~ '^[A-Z]{2}$' OR length(phone)>50 OR length(msg)>1000 OR length(sector)>80 OR consent IS DISTINCT FROM true THEN
  RAISE EXCEPTION 'Revisa los campos del formulario.';
 END IF;
 PERFORM pg_advisory_xact_lock(hashtext(lower(e)));
 SELECT * INTO existing FROM public.business_leads WHERE lower(contact_email)=e AND created_at>now()-interval '24 hours' ORDER BY created_at DESC LIMIT 1;
 IF FOUND THEN
  IF existing.request_kind='demo' OR lower(existing.business_name)<>lower(n) THEN RETURN existing.id; END IF;
  lead:=existing.id;
 ELSE
  -- Global cap is a secondary abuse safeguard, in addition to the existing per-email guard.
  PERFORM pg_advisory_xact_lock(hashtext('kreyvi-demo-hourly-limit'));
  IF (SELECT count(*) FROM public.demo_notification_outbox WHERE created_at>now()-interval '1 hour')>=100 THEN RAISE EXCEPTION 'Hay muchas solicitudes. Inténtalo más tarde.'; END IF;
  INSERT INTO public.business_leads(business_name,contact_name,contact_email,category,city,message,consent_contact,request_kind,contact_phone,country_code)
  VALUES(n,c,e,sector,place,nullif(msg,''),true,'demo',phone,country) RETURNING id INTO lead;
 END IF;
 -- Match only a known address AND business name; never merge unrelated outlets
 -- or overwrite existing contact details, marketing exclusions, or closed status.
 SELECT id INTO prospect FROM public.crm_prospects
 WHERE (lower(email)=e OR lower(public_email)=e) AND lower(btrim(name))=lower(n)
 ORDER BY (lower(city)=lower(place)) DESC,created_at LIMIT 1;
 IF prospect IS NULL THEN
  SELECT state_code,state,municipality_code,municipality,locality_code INTO region FROM public.crm_prospects
  WHERE country_code=country AND lower(btrim(city))=lower(place) AND state_code<>'' LIMIT 1;
  note:='Solicitud de demo web. Contacto: '||c||CASE WHEN msg<>'' THEN E'\n'||msg ELSE '' END;
  INSERT INTO public.crm_prospects(source,source_id,name,country_code,state_code,state,municipality_code,municipality,locality_code,city,activity_code,activity,category,email,phone,notes,origin,status)
  VALUES('WEB','demo-'||lead::text,n,country,coalesce(region.state_code,''),coalesce(region.state,''),coalesce(region.municipality_code,''),coalesce(region.municipality,''),coalesce(region.locality_code,''),place,'',sector,sector,e,phone,note,'Demo web',CASE WHEN EXISTS(SELECT 1 FROM public.crm_email_exclusions WHERE email=e) THEN 'do_not_contact' ELSE 'interested' END)
  RETURNING id INTO prospect;
 END IF;
 UPDATE public.business_leads SET request_kind='demo',contact_phone=phone,country_code=country,crm_prospect_id=prospect,updated_at=now(),
 message=coalesce(nullif(msg,''),message) WHERE id=lead;
 INSERT INTO public.demo_notification_outbox(lead_id) VALUES(lead) ON CONFLICT DO NOTHING;
 RETURN lead;
END $$;
REVOKE ALL ON FUNCTION public.submit_business_demo(text,text,text,text,text,text,text,text,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_business_demo(text,text,text,text,text,text,text,text,boolean) TO lp_auth;

-- Only the private worker can claim notification data. Mailbox is dynamically
-- read from the existing CRM integration, not copied from a credential.
CREATE FUNCTION public.claim_demo_notification() RETURNS TABLE(lead_id uuid,lease uuid,mailbox text,business_name text,contact_name text,contact_email text,contact_phone text,category text,city text,country_code text,message text,crm_prospect_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE box text; chosen uuid; token uuid:=gen_random_uuid();
BEGIN
 SELECT lower(btrim(m.email)) INTO box FROM public.crm_mailbox m WHERE m.id=true;
 IF box IS NULL OR box !~ '^[^[:space:]@,;<>]+@[^[:space:]@,;<>]+[.][^[:space:]@,;<>]+$' THEN RETURN; END IF;
 SELECT o.lead_id INTO chosen FROM public.demo_notification_outbox o WHERE o.sent_at IS NULL AND o.attempts<8 AND o.next_attempt_at<=now() AND (o.lease IS NULL OR o.leased_at<now()-interval '10 minutes') ORDER BY o.created_at FOR UPDATE SKIP LOCKED LIMIT 1;
 IF chosen IS NULL THEN RETURN; END IF;
 UPDATE public.demo_notification_outbox o SET lease=token,leased_at=now(),attempts=o.attempts+1 WHERE o.lead_id=chosen;
 RETURN QUERY SELECT l.id,token,box,l.business_name,l.contact_name,l.contact_email,l.contact_phone,l.category,l.city,l.country_code,l.message,l.crm_prospect_id FROM public.business_leads l WHERE l.id=chosen;
END $$;
CREATE FUNCTION public.finish_demo_notification(p_id uuid,p_lease uuid,p_sent boolean) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 UPDATE public.demo_notification_outbox o SET sent_at=CASE WHEN p_sent THEN now() ELSE NULL END,
 last_error=CASE WHEN p_sent THEN NULL ELSE 'SMTP_NOT_CONFIRMED' END,
 next_attempt_at=now()+make_interval(mins=>least(60,2^least(o.attempts,5))::integer),lease=NULL,leased_at=NULL
 WHERE o.lead_id=p_id AND o.lease=p_lease AND o.sent_at IS NULL
$$;
REVOKE ALL ON FUNCTION public.claim_demo_notification(),public.finish_demo_notification(uuid,uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_demo_notification(),public.finish_demo_notification(uuid,uuid,boolean) TO lp_auth;
