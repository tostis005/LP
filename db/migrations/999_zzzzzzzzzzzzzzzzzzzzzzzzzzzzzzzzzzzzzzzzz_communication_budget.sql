-- Monthly cap uses maximum reserved spend, not provider acceptance, so parallel sends cannot exceed it.
CREATE TABLE public.business_communication_limits(
 business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 currency text NOT NULL,limit_cents bigint NOT NULL CHECK(limit_cents BETWEEN 0 AND 100000000000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.communication_budget_reservations(
 source text NOT NULL CHECK(source IN ('marketing','push','automatic')),reference_id uuid NOT NULL,
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,currency text NOT NULL,
 amount_cents bigint NOT NULL CHECK(amount_cents>=0),reserved_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(source,reference_id)
);
CREATE INDEX communication_budget_month_idx ON public.communication_budget_reservations(business_id,reserved_at,currency);
ALTER TABLE public.business_communication_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_budget_reservations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.business_communication_limits,public.communication_budget_reservations FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

-- Existing campaigns reserve their original confirmed total; legacy campaigns use the date of their first queued delivery.
INSERT INTO public.communication_budget_reservations(source,reference_id,business_id,currency,amount_cents,reserved_at)
 SELECT 'marketing',c.id,c.business_id,coalesce(oc.currency,c.currency),coalesce(oc.amount_cents,c.total_cents),
 coalesce(oc.confirmed_at,(SELECT min(d.created_at) FROM public.marketing_deliveries d WHERE d.campaign_id=c.id),c.created_at)
 FROM public.marketing_campaigns c LEFT JOIN public.offer_campaign_charges oc ON oc.campaign_id=c.id AND oc.channel=c.channel
 WHERE c.business_id IS NOT NULL AND c.status<>'draft'
 ON CONFLICT DO NOTHING;
INSERT INTO public.communication_budget_reservations(source,reference_id,business_id,currency,amount_cents,reserved_at)
 SELECT 'push',c.id,c.business_id,coalesce(oc.currency,c.currency),coalesce(oc.amount_cents,c.total_cents),
 coalesce(oc.confirmed_at,(SELECT min(d.created_at) FROM public.push_deliveries d WHERE d.campaign_id=c.id),c.created_at)
 FROM public.push_campaigns c LEFT JOIN public.offer_campaign_charges oc ON oc.campaign_id=c.id AND oc.channel='push'
 WHERE c.business_id IS NOT NULL AND c.status<>'draft'
 ON CONFLICT DO NOTHING;
INSERT INTO public.communication_budget_reservations(source,reference_id,business_id,currency,amount_cents,reserved_at)
 SELECT 'automatic',d.id,d.business_id,d.currency,d.price_cents,d.reserved_at FROM public.automation_external_deliveries d
 ON CONFLICT DO NOTHING;

CREATE FUNCTION public.communication_budget_room(p_business uuid,p_currency text) RETURNS bigint
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE lim public.business_communication_limits%rowtype;used bigint;
BEGIN
 SELECT * INTO lim FROM public.business_communication_limits WHERE business_id=p_business;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF lim.currency<>p_currency THEN RETURN -1; END IF;
 SELECT coalesce(sum(r.amount_cents),0)::bigint INTO used FROM public.communication_budget_reservations r
 WHERE r.business_id=p_business AND r.currency=p_currency AND r.reserved_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
 RETURN greatest(0,lim.limit_cents-used);
END $$;

CREATE FUNCTION public.reserve_communication_budget(p_source text,p_id uuid,p_business uuid,p_currency text,p_amount bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE room bigint;
BEGIN
 IF p_business IS NULL THEN RETURN; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('communication-budget:'||p_business::text,0));
 IF EXISTS(SELECT 1 FROM public.communication_budget_reservations WHERE source=p_source AND reference_id=p_id) THEN RETURN; END IF;
 room:=public.communication_budget_room(p_business,p_currency);
 IF room IS NOT NULL AND p_amount>room THEN RAISE EXCEPTION 'El envío supera el presupuesto mensual del negocio. Ajusta la audiencia o el límite.'; END IF;
 INSERT INTO public.communication_budget_reservations(source,reference_id,business_id,currency,amount_cents)
 VALUES(p_source,p_id,p_business,p_currency,p_amount);
END $$;
CREATE FUNCTION public.reserve_manual_communication_budget() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='queued' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'queued') THEN
  PERFORM public.reserve_communication_budget(CASE WHEN TG_TABLE_NAME='push_campaigns' THEN 'push' ELSE 'marketing' END,NEW.id,NEW.business_id,NEW.currency,NEW.total_cents);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER reserve_email_communication_budget AFTER INSERT OR UPDATE OF status ON public.marketing_campaigns
 FOR EACH ROW EXECUTE FUNCTION public.reserve_manual_communication_budget();
CREATE TRIGGER reserve_push_communication_budget AFTER INSERT OR UPDATE OF status ON public.push_campaigns
 FOR EACH ROW EXECUTE FUNCTION public.reserve_manual_communication_budget();
CREATE FUNCTION public.reserve_automatic_communication_budget() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM public.reserve_communication_budget('automatic',NEW.id,NEW.business_id,NEW.currency,NEW.price_cents);
 RETURN NEW;
END $$;
CREATE TRIGGER reserve_external_communication_budget AFTER INSERT ON public.automation_external_deliveries
 FOR EACH ROW EXECUTE FUNCTION public.reserve_automatic_communication_budget();

CREATE FUNCTION public.manager_communication_budget(p_business uuid,p_action text,p_limit bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE cur text;lim public.business_communication_limits%rowtype;used bigint;start_month timestamptz:=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT coalesce(r.currency,'MXN') INTO cur FROM (SELECT 1) x LEFT JOIN public.business_marketing_rates r ON r.business_id=p_business;
 IF p_action='save' THEN
  IF p_limit IS NOT NULL AND p_limit NOT BETWEEN 0 AND 100000000000 THEN RAISE EXCEPTION 'Presupuesto inválido'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('communication-budget:'||p_business::text,0));
  IF p_limit IS NULL THEN DELETE FROM public.business_communication_limits WHERE business_id=p_business;
  ELSE INSERT INTO public.business_communication_limits(business_id,currency,limit_cents) VALUES(p_business,cur,p_limit)
   ON CONFLICT(business_id) DO UPDATE SET currency=EXCLUDED.currency,limit_cents=EXCLUDED.limit_cents,updated_at=now(); END IF;
 ELSIF p_action<>'get' THEN RAISE EXCEPTION 'Acción inválida'; END IF;
 SELECT * INTO lim FROM public.business_communication_limits WHERE business_id=p_business;
 SELECT coalesce(sum(r.amount_cents),0)::bigint INTO used FROM public.communication_budget_reservations r WHERE r.business_id=p_business AND r.currency=cur AND r.reserved_at>=start_month;
 RETURN jsonb_build_object('currency',cur,'limit_cents',lim.limit_cents,'reserved_cents',used,
 'remaining_cents',CASE WHEN lim.limit_cents IS NULL THEN NULL WHEN lim.currency<>cur THEN 0 ELSE greatest(0,lim.limit_cents-used) END,'currency_changed',coalesce(lim.currency<>cur,false));
END $$;
CREATE OR REPLACE FUNCTION public.automation_external_claim(p_channels text[]) RETURNS jsonb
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
   AND rate.unit_price<=coalesce(public.communication_budget_room(s.business_id,s.currency),9223372036854775807::bigint)
   AND CASE ch.channel WHEN 'email' THEN c.opted_in AND u.email IS NOT NULL
    WHEN 'whatsapp' THEN c.whatsapp_opted_in AND (u.raw_user_meta_data->>'whatsapp') ~ '^\+[1-9][0-9]{7,14}$'
    ELSE c.push_opted_in AND sub.id IS NOT NULL END
   AND NOT EXISTS(SELECT 1 FROM public.automation_external_deliveries x WHERE x.offer_id=r.offer_id AND x.customer_id=r.customer_id AND x.channel=ch.channel)
  ORDER BY r.received_at,r.customer_id,ch.channel LIMIT 1
  FOR SHARE OF c,m,mr;
  IF NOT FOUND THEN CONTINUE; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('communication-budget:'||s.business_id::text,0));
  IF item.unit_price>coalesce(public.communication_budget_room(s.business_id,s.currency),9223372036854775807::bigint) THEN CONTINUE; END IF;
  INSERT INTO public.automation_external_deliveries(offer_id,business_id,customer_id,channel,subscription_id,price_cents,currency,status)
  VALUES(s.offer_id,s.business_id,item.customer_id,item.channel,item.subscription_id,item.unit_price,s.currency,'sending') ON CONFLICT DO NOTHING RETURNING * INTO d;
  IF FOUND THEN UPDATE public.automation_external_settings SET updated_at=now() WHERE offer_id=s.offer_id;RETURN (to_jsonb(item)-'customer_id')||jsonb_build_object('delivery_id',d.id,'offer_id',d.offer_id,'unsubscribe_token',d.unsubscribe_token); END IF;
 END LOOP;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.communication_budget_room(uuid,text),public.reserve_communication_budget(text,uuid,uuid,text,bigint),public.reserve_manual_communication_budget(),public.reserve_automatic_communication_budget() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
REVOKE ALL ON FUNCTION public.manager_communication_budget(uuid,text,bigint) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.manager_communication_budget(uuid,text,bigint) TO authenticated;
