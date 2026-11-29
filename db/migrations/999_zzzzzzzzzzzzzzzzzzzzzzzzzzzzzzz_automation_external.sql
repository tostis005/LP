-- Paid external notifications for automatic campaigns. Internal inbox stays independent.
CREATE TABLE public.automation_external_settings(
 offer_id uuid PRIMARY KEY REFERENCES public.business_offers(id) ON DELETE CASCADE,
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
 channels text[] NOT NULL CHECK(channels <@ ARRAY['email','whatsapp','push']::text[]),
 authorized_rates jsonb NOT NULL, currency text NOT NULL,
 monthly_budget_cents bigint NOT NULL CHECK(monthly_budget_cents BETWEEN 0 AND 100000000),
 enabled boolean NOT NULL DEFAULT false, effective_at timestamptz NOT NULL DEFAULT now(),
 authorized_by uuid REFERENCES auth.users(id) ON DELETE SET NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.automation_external_invoices(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),offer_id uuid NOT NULL REFERENCES public.business_offers(id) ON DELETE RESTRICT,
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
 period date NOT NULL,currency text NOT NULL,invoiced_at timestamptz,invoice_reference text,
 UNIQUE(offer_id,period,currency)
);
CREATE TABLE public.automation_external_deliveries(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),offer_id uuid NOT NULL REFERENCES public.business_offers(id) ON DELETE RESTRICT,
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE RESTRICT,
 customer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,channel text NOT NULL CHECK(channel IN ('email','whatsapp','push')),
 subscription_id uuid REFERENCES public.web_push_subscriptions(id) ON DELETE SET NULL,
 unsubscribe_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
 price_cents integer NOT NULL CHECK(price_cents>=0),currency text NOT NULL,
 status text NOT NULL CHECK(status IN ('sending','sent','unknown')),
 reserved_at timestamptz NOT NULL DEFAULT now(),accepted_at timestamptz,
 invoice_id uuid REFERENCES public.automation_external_invoices(id),
 UNIQUE(offer_id,customer_id,channel)
);
CREATE INDEX automation_external_budget_idx ON public.automation_external_deliveries(offer_id,reserved_at);
CREATE INDEX automation_external_invoice_idx ON public.automation_external_deliveries(invoice_id) WHERE status='sent';
ALTER TABLE public.automation_external_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_external_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_external_invoices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.automation_external_settings,public.automation_external_deliveries,public.automation_external_invoices FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE FUNCTION public.automation_external_active(p_offer uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.business_offers o JOIN public.businesses b ON b.id=o.business_id AND b.active
 WHERE o.id=p_offer AND o.archived_at IS NULL
 AND (EXISTS(SELECT 1 FROM public.automation_rules a WHERE a.offer_id=o.id AND a.active)
 OR EXISTS(SELECT 1 FROM public.growth_campaigns g WHERE g.offer_id=o.id AND NOT g.receipt_required
 AND g.kind IN ('birthday','referral','challenge') AND g.disabled_at IS NULL AND now()>=g.starts_at AND now()<g.ends_at)))
$$;
CREATE FUNCTION public.automation_external_manage(p_business uuid,p_offer uuid,p_input jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.automation_external_settings%rowtype;rates jsonb;cur text;channels text[];budget bigint;used bigint;action text:=p_input->>'action';
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) OR NOT EXISTS(
 SELECT 1 FROM public.business_offers o WHERE o.id=p_offer AND o.business_id=p_business
 AND (EXISTS(SELECT 1 FROM public.automation_rules a WHERE a.offer_id=o.id)
 OR EXISTS(SELECT 1 FROM public.growth_campaigns g WHERE g.offer_id=o.id AND NOT g.receipt_required AND g.kind IN ('birthday','referral','challenge'))))
 THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO s FROM public.automation_external_settings WHERE offer_id=p_offer FOR UPDATE;
 SELECT jsonb_build_object('email',r.price_cents,'whatsapp',r.whatsapp_price_cents,'push',r.push_price_cents),r.currency INTO rates,cur
 FROM public.business_marketing_rates r WHERE r.business_id=p_business FOR SHARE;
 IF action='save' THEN
  IF cur IS NULL OR p_input->>'currency' IS DISTINCT FROM cur THEN RAISE EXCEPTION 'Actualiza la tarifa antes de autorizar'; END IF;
  channels:=ARRAY(SELECT DISTINCT jsonb_array_elements_text(p_input->'channels'));
  budget:=(p_input->>'budget_cents')::bigint;
  IF cardinality(channels)=0 OR NOT channels <@ ARRAY['email','whatsapp','push']::text[] OR budget IS NULL OR budget<1 OR budget>100000000 THEN RAISE EXCEPTION 'Revisa los canales y el límite mensual'; END IF;
  IF EXISTS(SELECT 1 FROM unnest(channels) ch WHERE rates->>ch IS NULL OR (p_input->'rates'->>ch) IS DISTINCT FROM (rates->>ch)) THEN RAISE EXCEPTION 'La tarifa ha cambiado. Actualiza y confirma de nuevo'; END IF;
  IF s.offer_id IS NOT NULL AND s.currency<>cur AND EXISTS(SELECT 1 FROM public.automation_external_deliveries d WHERE d.offer_id=p_offer AND d.reserved_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') THEN RAISE EXCEPTION 'Espera al siguiente mes para cambiar la moneda autorizada'; END IF;
  INSERT INTO public.automation_external_settings(offer_id,business_id,channels,authorized_rates,currency,monthly_budget_cents,enabled,effective_at,authorized_by)
  VALUES(p_offer,p_business,channels,rates,cur,budget,true,now(),auth.uid())
  ON CONFLICT(offer_id) DO UPDATE SET channels=EXCLUDED.channels,authorized_rates=EXCLUDED.authorized_rates,currency=EXCLUDED.currency,monthly_budget_cents=EXCLUDED.monthly_budget_cents,enabled=true,effective_at=now(),authorized_by=auth.uid(),updated_at=now();
 ELSIF action='pause' THEN UPDATE public.automation_external_settings SET enabled=false,updated_at=now() WHERE offer_id=p_offer;
 ELSIF action IS DISTINCT FROM 'get' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 SELECT * INTO s FROM public.automation_external_settings WHERE offer_id=p_offer;
 SELECT coalesce(sum(d.price_cents),0) INTO used FROM public.automation_external_deliveries d
 WHERE d.offer_id=p_offer AND d.reserved_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
 RETURN jsonb_build_object('rates',rates,'currency',cur,'settings',CASE WHEN s.offer_id IS NOT NULL THEN to_jsonb(s)-'authorized_by' ELSE NULL END,'reserved_cents',used);
END $$;
-- Claim at most one recipient. All reservations count against the limit, including unknown provider outcomes.
-- No automatic resend of an ambiguous outcome; no charge unless the provider confirms acceptance.
CREATE FUNCTION public.automation_external_claim(p_channels text[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.automation_external_settings%rowtype;item record;d public.automation_external_deliveries%rowtype;used bigint;v_period timestamptz:=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 UPDATE public.automation_external_deliveries SET status='unknown' WHERE status='sending' AND reserved_at<now()-interval '10 minutes';
 FOR s IN SELECT cfg.* FROM public.automation_external_settings cfg
 WHERE cfg.enabled AND cfg.channels && p_channels AND public.automation_external_active(cfg.offer_id)
 ORDER BY cfg.updated_at,cfg.offer_id FOR UPDATE OF cfg SKIP LOCKED
 LOOP
  SELECT coalesce(sum(x.price_cents),0) INTO used FROM public.automation_external_deliveries x WHERE x.offer_id=s.offer_id AND x.reserved_at>=v_period;
  IF used>=s.monthly_budget_cents THEN CONTINUE; END IF;
  SELECT r.customer_id,ch.channel,rate.unit_price,u.email,u.raw_user_meta_data->>'whatsapp' AS phone,
   sub.id AS subscription_id,sub.endpoint,sub.p256dh,sub.auth,o.title,o.preview,o.details,b.name AS business_name
  INTO item
  FROM public.offer_receipts r JOIN public.business_offers o ON o.id=r.offer_id
  JOIN public.businesses b ON b.id=o.business_id AND b.active
  JOIN public.loyalty_memberships m ON m.business_id=o.business_id AND m.customer_id=r.customer_id
  JOIN public.marketing_consents c ON c.business_id=o.business_id AND c.customer_id=r.customer_id
  JOIN auth.users u ON u.id=r.customer_id AND u.email_confirmed_at IS NOT NULL
  JOIN public.business_marketing_rates mr ON mr.business_id=o.business_id AND mr.currency=s.currency
  CROSS JOIN unnest(s.channels) AS ch(channel)
  CROSS JOIN LATERAL (SELECT CASE ch.channel WHEN 'email' THEN mr.price_cents WHEN 'whatsapp' THEN mr.whatsapp_price_cents ELSE mr.push_price_cents END AS unit_price) rate
  LEFT JOIN LATERAL (SELECT w.id,w.endpoint,w.p256dh,w.auth FROM public.web_push_subscriptions w WHERE w.customer_id=r.customer_id AND w.active ORDER BY w.updated_at DESC,w.id LIMIT 1) sub ON ch.channel='push'
  WHERE r.offer_id=s.offer_id AND r.received_at>=s.effective_at AND r.received_at>=now()-interval '24 hours'
   AND ch.channel=ANY(p_channels) AND rate.unit_price IS NOT NULL AND rate.unit_price=(s.authorized_rates->>ch.channel)::int
   AND used+rate.unit_price<=s.monthly_budget_cents
   AND CASE ch.channel WHEN 'email' THEN c.opted_in AND u.email IS NOT NULL
    WHEN 'whatsapp' THEN c.whatsapp_opted_in AND (u.raw_user_meta_data->>'whatsapp') ~ '^\+[1-9][0-9]{7,14}$'
    ELSE c.push_opted_in AND sub.id IS NOT NULL END
   AND NOT EXISTS(SELECT 1 FROM public.automation_external_deliveries x WHERE x.offer_id=r.offer_id AND x.customer_id=r.customer_id AND x.channel=ch.channel)
  ORDER BY r.received_at,r.customer_id,ch.channel LIMIT 1
  FOR SHARE OF c,m,mr;
  IF NOT FOUND THEN CONTINUE; END IF;
  INSERT INTO public.automation_external_deliveries(offer_id,business_id,customer_id,channel,subscription_id,price_cents,currency,status)
  VALUES(s.offer_id,s.business_id,item.customer_id,item.channel,item.subscription_id,item.unit_price,s.currency,'sending') ON CONFLICT DO NOTHING RETURNING * INTO d;
  IF FOUND THEN UPDATE public.automation_external_settings SET updated_at=now() WHERE offer_id=s.offer_id;RETURN (to_jsonb(item)-'customer_id')||jsonb_build_object('delivery_id',d.id,'offer_id',d.offer_id,'unsubscribe_token',d.unsubscribe_token); END IF;
 END LOOP;
 RETURN NULL;
END $$;
CREATE FUNCTION public.automation_external_finish(p_id uuid,p_accepted boolean,p_expired boolean DEFAULT false) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.automation_external_deliveries%rowtype;inv uuid;v_period date:=(date_trunc('month',now() AT TIME ZONE 'UTC'))::date;
BEGIN
 SELECT * INTO d FROM public.automation_external_deliveries WHERE id=p_id AND status IN ('sending','unknown') FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 IF p_accepted THEN
  INSERT INTO public.automation_external_invoices(offer_id,business_id,period,currency) VALUES(d.offer_id,d.business_id,v_period,d.currency)
  ON CONFLICT(offer_id,period,currency) DO UPDATE SET currency=EXCLUDED.currency RETURNING id INTO inv;
  UPDATE public.automation_external_deliveries SET status='sent',accepted_at=now(),invoice_id=inv WHERE id=p_id;
 ELSE
  UPDATE public.automation_external_deliveries SET status='unknown' WHERE id=p_id;
  IF p_expired AND d.channel='push' THEN UPDATE public.web_push_subscriptions SET active=false,updated_at=now() WHERE id=d.subscription_id; END IF;
 END IF;
END $$;
CREATE FUNCTION public.automation_external_unsubscribe(p_token uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.automation_external_deliveries%rowtype;
BEGIN
 SELECT * INTO d FROM public.automation_external_deliveries WHERE unsubscribe_token=p_token;
 IF NOT FOUND THEN RETURN false; END IF;
 UPDATE public.marketing_consents SET opted_in=false,push_opted_in=false,whatsapp_opted_in=false,updated_at=now() WHERE business_id=d.business_id AND customer_id=d.customer_id;
 RETURN true;
END $$;
CREATE FUNCTION public.automation_external_report(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT o.title,d.channel,d.currency,count(*) FILTER(WHERE d.status='sent')::int AS accepted,count(*) FILTER(WHERE d.status<>'sent')::int AS unconfirmed,
 coalesce(sum(d.price_cents) FILTER(WHERE d.status='sent'),0)::bigint AS amount_cents
 FROM public.automation_external_deliveries d JOIN public.business_offers o ON o.id=d.offer_id WHERE d.business_id=p_business AND d.reserved_at>=now()-make_interval(days=>p_days)
 GROUP BY o.id,o.title,d.channel,d.currency ORDER BY o.title,d.channel) q),'[]'::jsonb);
END $$;
CREATE FUNCTION public.automation_external_invoice_lines(p_all boolean)
RETURNS TABLE(offer_id uuid,business_id uuid,business_name text,offer_title text,channel text,recipients bigint,unit_price_cents integer,amount_cents bigint,currency text,confirmed_at timestamptz,invoiced_at timestamptz,invoice_reference text,automatic boolean,can_invoice boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT i.id,i.business_id,b.name::text,(o.title||' · Automática · '||to_char(i.period,'YYYY-MM'))::text,d.channel,count(*)::bigint,d.price_cents,sum(d.price_cents)::bigint,i.currency,min(d.accepted_at),i.invoiced_at,i.invoice_reference,true,i.period<(date_trunc('month',now() AT TIME ZONE 'UTC'))::date
 FROM public.automation_external_invoices i JOIN public.automation_external_deliveries d ON d.invoice_id=i.id AND d.status='sent'
 JOIN public.businesses b ON b.id=i.business_id JOIN public.business_offers o ON o.id=i.offer_id
 WHERE p_all OR i.invoiced_at IS NULL
 GROUP BY i.id,b.name,o.title,d.channel,d.price_cents;
END $$;
CREATE FUNCTION public.automation_external_invoice_mark(p_id uuid,p_reference text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT coalesce(public.is_platform_admin(),false) OR length(btrim(coalesce(p_reference,''))) NOT BETWEEN 3 AND 100 THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 UPDATE public.automation_external_invoices SET invoiced_at=now(),invoice_reference=btrim(p_reference) WHERE id=p_id AND invoiced_at IS NULL AND period<(date_trunc('month',now() AT TIME ZONE 'UTC'))::date;
 IF NOT FOUND THEN RAISE EXCEPTION 'Periodo abierto o cargo ya facturado'; END IF;
 RETURN 1;
END $$;
REVOKE ALL ON FUNCTION public.automation_external_active(uuid),public.automation_external_manage(uuid,uuid,jsonb),public.automation_external_claim(text[]),public.automation_external_finish(uuid,boolean,boolean),public.automation_external_unsubscribe(uuid),public.automation_external_report(uuid,integer),public.automation_external_invoice_lines(boolean),public.automation_external_invoice_mark(uuid,text) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.automation_external_manage(uuid,uuid,jsonb),public.automation_external_report(uuid,integer),public.automation_external_invoice_lines(boolean),public.automation_external_invoice_mark(uuid,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.automation_external_claim(text[]),public.automation_external_finish(uuid,boolean,boolean),public.automation_external_unsubscribe(uuid) TO lp_auth;

CREATE OR REPLACE FUNCTION public.business_marketing_usage(p_business uuid)
RETURNS TABLE(channel text,messages bigint,amount_cents bigint,currency text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT (public.is_business_manager(p_business) OR public.is_platform_admin())
 THEN RAISE EXCEPTION 'No autorizado'; END IF;
 RETURN QUERY
 SELECT q.channel::text,sum(q.messages)::bigint,sum(q.amount_cents)::bigint,q.currency::text FROM (
  SELECT c.channel::text AS channel,count(*)::bigint AS messages,
   coalesce(sum(l.price_cents),0)::bigint AS amount_cents,l.currency::text AS currency
  FROM public.marketing_usage_ledger l JOIN public.marketing_campaigns c ON c.id=l.campaign_id
  WHERE l.business_id=p_business
   AND NOT EXISTS(SELECT 1 FROM public.offer_campaign_charges oc
    WHERE oc.channel=c.channel AND oc.campaign_id=c.id)
  GROUP BY c.channel,l.currency
  UNION ALL
  SELECT 'push'::text,count(*)::bigint,coalesce(sum(l.price_cents),0)::bigint,l.currency::text
  FROM public.push_usage_ledger l JOIN public.push_campaigns p ON p.id=l.campaign_id
  WHERE l.business_id=p_business
   AND NOT EXISTS(SELECT 1 FROM public.offer_campaign_charges oc
    WHERE oc.channel='push' AND oc.campaign_id=p.id)
  GROUP BY l.currency
  UNION ALL
  SELECT oc.channel::text,sum(oc.recipients)::bigint,sum(oc.amount_cents)::bigint,oc.currency::text
  FROM public.offer_campaign_charges oc WHERE oc.business_id=p_business
  GROUP BY oc.channel,oc.currency
  UNION ALL
  SELECT d.channel,count(*)::bigint,sum(d.price_cents)::bigint,d.currency FROM public.automation_external_deliveries d WHERE d.business_id=p_business AND d.status='sent' GROUP BY d.channel,d.currency
 ) q GROUP BY q.channel,q.currency ORDER BY q.channel,q.currency;
END $$;
REVOKE ALL ON FUNCTION public.business_marketing_usage(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_marketing_usage(uuid) TO authenticated;

