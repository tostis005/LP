-- Transaction notices depend only on a valid device subscription, not marketing consent.
UPDATE public.web_push_subscriptions SET transaction_opted_in=true WHERE NOT transaction_opted_in;
CREATE OR REPLACE FUNCTION public.customer_transaction_push_preference(p_endpoint text,p_enabled boolean)
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT true FROM public.web_push_subscriptions WHERE customer_id=auth.uid() AND endpoint=p_endpoint AND active
$$;
REVOKE ALL ON FUNCTION public.customer_transaction_push_preference(text,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.customer_transaction_push_preference(text,boolean) TO authenticated;

-- Keep the presenting device as first choice; when a saved card or reward QR is used,
-- select one active device owned by the same customer. Never send to other accounts.
CREATE OR REPLACE FUNCTION public.queue_transaction_push()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_alias text:=current_setting('kreyvi.card_device_qr',true);
BEGIN
 IF NEW.kind NOT IN ('earn','redeem') OR (NEW.kind='earn' AND NEW.amount_delta<=0) THEN RETURN NEW; END IF;
 INSERT INTO public.transaction_push_receipts(transaction_id,membership_id,subscription_id,customer_id,business_name,program_type,currency,amount_delta,balance,reward_cost,reward_label)
 SELECT NEW.id,m.id,s.id,m.customer_id,b.name,p.type,coalesce(b.currency,'MXN'),NEW.amount_delta,m.balance+NEW.amount_delta,p.reward_cost,coalesce(p.reward_label,'Tu recompensa')
 FROM public.loyalty_memberships m
 JOIN public.businesses b ON b.id=m.business_id
 JOIN public.loyalty_programs p ON p.business_id=b.id
 JOIN LATERAL (
  SELECT w.id FROM public.web_push_subscriptions w
  WHERE w.customer_id=m.customer_id AND w.active
  ORDER BY EXISTS(SELECT 1 FROM public.card_device_qrs q WHERE q.token::text=v_alias AND q.membership_id=m.id AND q.customer_id=m.customer_id AND q.subscription_id=w.id) DESC,
   w.updated_at DESC,w.id LIMIT 1
 ) s ON true
 WHERE m.id=NEW.membership_id AND m.business_id=NEW.business_id
 ON CONFLICT(transaction_id) DO NOTHING;
 IF FOUND THEN PERFORM set_config('kreyvi.transaction_push_id',NEW.id::text,true); END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_transaction_push() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

-- Only already queued/confirmed campaigns, never drafts or completed sends.
-- The recent horizon prevents resurrecting historic abandoned sends.
CREATE OR REPLACE FUNCTION public.pending_push_campaigns(p_limit integer DEFAULT 5)
RETURNS TABLE(id uuid,offer_id uuid) LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT p.id,(SELECT o.id FROM public.business_offers o WHERE o.push_campaign_id=p.id AND o.archived_at IS NULL LIMIT 1)
 FROM public.push_campaigns p
 WHERE p.status IN ('queued','sending') AND p.created_at>=now()-interval '24 hours'
 AND EXISTS(SELECT 1 FROM public.push_deliveries d WHERE d.campaign_id=p.id
 AND (d.status='pending' OR (d.status='sending' AND d.reserved_at<now()-interval '10 minutes')))
 ORDER BY p.created_at,p.id LIMIT greatest(1,least(coalesce(p_limit,5),10))
$$;
REVOKE ALL ON FUNCTION public.pending_push_campaigns(integer) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.pending_push_campaigns(integer) TO lp_auth;

-- Serialize the final counters when the browser and worker send simultaneously.
CREATE OR REPLACE FUNCTION public.finish_push_delivery(p_delivery uuid,p_success boolean,p_expired boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_campaign uuid;v_subscription uuid;v_pending bigint;v_sent bigint;v_failed bigint;
BEGIN
 SELECT campaign_id,subscription_id INTO v_campaign,v_subscription
 FROM public.push_deliveries WHERE id=p_delivery AND status='sending' FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.push_deliveries SET status=CASE WHEN p_success THEN 'sent' ELSE 'failed' END,
 reserved_at=NULL,sent_at=CASE WHEN p_success THEN now() ELSE NULL END WHERE id=p_delivery;
 IF p_success THEN
  INSERT INTO public.push_usage_ledger(delivery_id,campaign_id,business_id,price_cents,currency)
  SELECT d.id,d.campaign_id,c.business_id,d.price_cents,d.currency
  FROM public.push_deliveries d JOIN public.push_campaigns c ON c.id=d.campaign_id
  WHERE d.id=p_delivery
  ON CONFLICT(delivery_id) DO NOTHING;
 END IF;
 IF p_expired THEN
  UPDATE public.web_push_subscriptions SET active=false,updated_at=now() WHERE id=v_subscription;
 END IF;
 PERFORM 1 FROM public.push_campaigns WHERE id=v_campaign FOR UPDATE;
 SELECT count(*) FILTER(WHERE status IN('pending','sending')),
 count(*) FILTER(WHERE status='sent'),count(*) FILTER(WHERE status='failed')
 INTO v_pending,v_sent,v_failed FROM public.push_deliveries WHERE campaign_id=v_campaign;
 UPDATE public.push_campaigns SET sent_count=v_sent,failed_count=v_failed,
  status=CASE WHEN v_pending>0 THEN 'sending' WHEN v_failed=0 THEN 'sent'
    WHEN v_sent=0 THEN 'failed' ELSE 'partial' END
 WHERE id=v_campaign;
END $$;
REVOKE ALL ON FUNCTION public.finish_push_delivery(uuid,boolean,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_push_delivery(uuid,boolean,boolean) TO lp_auth;
