-- Optional CTA metadata on existing campaign/notice records.
ALTER TABLE public.business_offers ADD COLUMN IF NOT EXISTS action_link jsonb;
ALTER TABLE public.business_offers ADD CONSTRAINT business_offer_action_link_check CHECK(action_link IS NULL OR (kind='notice' AND jsonb_typeof(action_link)='object' AND action_link ? 'platform' AND action_link ? 'label' AND action_link ? 'url' AND action_link->>'url' LIKE 'https://%' AND length(action_link->>'label') BETWEEN 2 AND 60 AND length(action_link->>'url')<=400));
ALTER TABLE public.automation_rules DROP CONSTRAINT IF EXISTS automation_rules_trigger_kind_check;
ALTER TABLE public.automation_rules
 ADD CONSTRAINT automation_rules_trigger_kind_check CHECK(
  trigger_kind IN ('signup','stamps','visits','no_visit','inactivity','first_redeem','stamp_action')
 );
ALTER TABLE public.automation_rules DROP CONSTRAINT IF EXISTS automation_rule_fields;
ALTER TABLE public.automation_rules ADD CONSTRAINT automation_rule_fields CHECK(
 (trigger_kind='signup' AND target_stamps IS NULL AND window_days IS NULL
  AND target_visits IS NULL AND inactivity_days IS NULL AND staff_instruction='')
 OR
 (trigger_kind='stamps' AND target_stamps IS NOT NULL AND window_days IS NOT NULL
  AND target_visits IS NULL AND inactivity_days IS NULL)
 OR
 (trigger_kind='visits' AND target_visits IS NOT NULL AND target_stamps IS NULL
  AND window_days IS NULL AND inactivity_days IS NULL AND staff_instruction='')
 OR
 (trigger_kind IN ('no_visit','inactivity') AND inactivity_days IS NOT NULL
  AND delay_days=0 AND target_stamps IS NULL AND window_days IS NULL
  AND target_visits IS NULL AND staff_instruction='')
 OR
 (trigger_kind='stamp_action' AND target_stamps IS NOT NULL AND window_days IS NULL AND target_visits IS NULL AND inactivity_days IS NULL AND staff_instruction='')
 OR
 (trigger_kind='first_redeem' AND target_stamps IS NULL AND window_days IS NULL
  AND target_visits IS NULL AND inactivity_days IS NULL AND staff_instruction='')
);


CREATE OR REPLACE FUNCTION public.enqueue_stamp_automation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.total_earned<=OLD.total_earned OR NEW.total_earned<=0 THEN RETURN NEW; END IF;
 INSERT INTO public.automation_queue(rule_id,membership_id,due_at)
 SELECT r.id,NEW.id,now()+make_interval(days=>r.delay_days)
 FROM public.automation_rules r
 WHERE r.business_id=NEW.business_id AND r.active AND r.trigger_kind='stamps'
  AND OLD.total_earned<r.target_stamps AND NEW.total_earned>=r.target_stamps
  AND now()<=NEW.created_at+make_interval(days=>r.window_days)
 ON CONFLICT(rule_id,membership_id) DO NOTHING;
 IF NEW.balance>OLD.balance THEN
  INSERT INTO public.automation_queue(rule_id,membership_id,due_at)
  SELECT r.id,NEW.id,now()+make_interval(days=>r.delay_days)
  FROM public.automation_rules r JOIN public.loyalty_programs p ON p.business_id=r.business_id AND p.type='stamps' AND p.reward_cost>0
  WHERE r.business_id=NEW.business_id AND r.active AND r.trigger_kind='stamp_action' AND r.target_stamps<=p.reward_cost
   AND NEW.balance>=r.target_stamps AND floor((NEW.balance-r.target_stamps)::numeric/p.reward_cost)>floor((OLD.balance-r.target_stamps)::numeric/p.reward_cost)
  ON CONFLICT(rule_id,membership_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_stamp_automation() FROM PUBLIC,anon,authenticated;


CREATE OR REPLACE FUNCTION public.dispatch_due_automations(p_limit integer DEFAULT 100)
RETURNS TABLE(delivered integer,skipped integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_delivered integer:=0;v_skipped integer:=0;v_ok boolean;v_job record;
BEGIN
 IF p_limit NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Límite incorrecto'; END IF;
 FOR v_job IN
  SELECT q.id,q.membership_id,r.offer_id,r.active,r.business_id,
   r.trigger_kind,r.target_stamps,r.target_visits,r.inactivity_days,
   m.customer_id,m.total_earned
  FROM public.automation_queue q
  JOIN public.automation_rules r ON r.id=q.rule_id
  JOIN public.loyalty_memberships m ON m.id=q.membership_id
  JOIN public.businesses b ON b.id=r.business_id
  WHERE q.status='pending' AND q.due_at<=now() AND r.active AND b.active
  ORDER BY q.due_at,q.id
  LIMIT p_limit FOR UPDATE OF q SKIP LOCKED
 LOOP
  SELECT (
   EXISTS(SELECT 1 FROM public.marketing_consents c
    WHERE c.business_id=v_job.business_id AND c.customer_id=v_job.customer_id
    AND (c.opted_in OR c.push_opted_in OR c.whatsapp_opted_in))
   AND
   CASE v_job.trigger_kind
    WHEN 'signup' THEN true
    WHEN 'stamps' THEN v_job.total_earned>=v_job.target_stamps
    WHEN 'stamp_action' THEN v_job.total_earned>=v_job.target_stamps
    WHEN 'visits' THEN (SELECT count(*) FROM public.loyalty_transactions t
     WHERE t.membership_id=v_job.membership_id AND t.kind='earn'
      AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id))
       >=v_job.target_visits
    WHEN 'no_visit' THEN NOT EXISTS(SELECT 1 FROM public.loyalty_transactions t
     WHERE t.membership_id=v_job.membership_id AND t.kind='earn'
      AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id))
    WHEN 'inactivity' THEN EXISTS(SELECT 1 FROM public.loyalty_transactions t
     WHERE t.membership_id=v_job.membership_id AND t.kind='earn'
      AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id))
     AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions t
      WHERE t.membership_id=v_job.membership_id AND t.kind='earn'
       AND t.created_at>now()-make_interval(days=>v_job.inactivity_days)
       AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id))
    WHEN 'first_redeem' THEN EXISTS(SELECT 1 FROM public.loyalty_transactions t
     WHERE t.membership_id=v_job.membership_id AND t.kind='redeem'
      AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id))
    ELSE false
   END
  ) INTO v_ok;
  IF v_ok THEN
   INSERT INTO public.offer_receipts(offer_id,customer_id)
   VALUES(v_job.offer_id,v_job.customer_id)
   ON CONFLICT(offer_id,customer_id) DO NOTHING;
   v_delivered:=v_delivered+1;
  ELSE v_skipped:=v_skipped+1;
  END IF;
  UPDATE public.automation_queue
  SET status=CASE WHEN v_ok THEN 'delivered' ELSE 'skipped' END,processed_at=now()
  WHERE id=v_job.id;
 END LOOP;
 RETURN QUERY SELECT v_delivered,v_skipped;
END $$;
REVOKE ALL ON FUNCTION public.dispatch_due_automations(integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.dispatch_due_automations(integer) TO lp_auth;

-- Evitar modificar promociones automáticas ya vistas por usuarios.
-- SECURITY DEFINER puede verificar la existencia de recibos sin dar acceso al negocio
-- a la lista de destinatarios, que sigue siendo privada.
CREATE OR REPLACE FUNCTION public.prevent_delivered_automation_edits()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.automation_rules r WHERE r.offer_id=OLD.id)
    AND EXISTS(SELECT 1 FROM public.offer_receipts x WHERE x.offer_id=OLD.id)
    AND ROW(OLD.title,OLD.preview,OLD.details,OLD.action_link) IS DISTINCT FROM ROW(NEW.title,NEW.preview,NEW.details,NEW.action_link)
 THEN RAISE EXCEPTION 'El mensaje ya fue entregado. Pausa la campaña y crea otra para modificar el contenido.';
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS automation_delivered_offer_immutable ON public.business_offers;
CREATE TRIGGER automation_delivered_offer_immutable BEFORE UPDATE ON public.business_offers
 FOR EACH ROW EXECUTE FUNCTION public.prevent_delivered_automation_edits();
REVOKE ALL ON FUNCTION public.prevent_delivered_automation_edits() FROM PUBLIC,anon,authenticated;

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
   sub.id AS subscription_id,sub.endpoint,sub.p256dh,sub.auth,o.title,o.preview,o.details,o.action_link,b.name AS business_name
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

