-- Non-commercial notices for prizes issued and redeemed outside ordinary purchases.
CREATE TABLE IF NOT EXISTS public.reward_push_events(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 source text NOT NULL CHECK(source IN ('milestone','growth')),
 source_id uuid NOT NULL,
 event_kind text NOT NULL CHECK(event_kind IN ('won','redeemed')),
 membership_id uuid NOT NULL REFERENCES public.loyalty_memberships(id) ON DELETE CASCADE,
 subscription_id uuid NOT NULL REFERENCES public.web_push_subscriptions(id) ON DELETE CASCADE,
 customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 business_name text NOT NULL,title text NOT NULL,body_text text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','failed')),
 attempts integer NOT NULL DEFAULT 0,next_attempt_at timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now(),reserved_at timestamptz,sent_at timestamptz,
 UNIQUE(source,source_id,event_kind)
);
ALTER TABLE public.reward_push_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reward_push_events FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE INDEX IF NOT EXISTS reward_push_due ON public.reward_push_events(next_attempt_at) WHERE status IN ('pending','sending');

CREATE OR REPLACE FUNCTION public.queue_reward_push(p_source text,p_source_id uuid,p_kind text,p_membership uuid,p_label text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 INSERT INTO public.reward_push_events(source,source_id,event_kind,membership_id,subscription_id,customer_id,business_name,title,body_text)
 SELECT p_source,p_source_id,p_kind,m.id,s.id,m.customer_id,b.name,
 CASE WHEN p_kind='won' THEN '¡Premio conseguido!' ELSE 'Premio canjeado' END,
 CASE WHEN p_kind='won' THEN 'Has conseguido: ' ELSE 'Has canjeado: ' END||left(coalesce(nullif(p_label,''),'tu recompensa'),180)||'.'
 FROM public.loyalty_memberships m JOIN public.businesses b ON b.id=m.business_id
 JOIN LATERAL (SELECT w.id FROM public.web_push_subscriptions w WHERE w.customer_id=m.customer_id AND w.active
 ORDER BY EXISTS(SELECT 1 FROM public.card_device_qrs q WHERE q.token::text=current_setting('kreyvi.card_device_qr',true) AND q.membership_id=m.id AND q.customer_id=m.customer_id AND q.subscription_id=w.id) DESC,w.updated_at DESC,w.id LIMIT 1) s ON true
 WHERE m.id=p_membership
 ON CONFLICT(source,source_id,event_kind) DO NOTHING
$$;
REVOKE ALL ON FUNCTION public.queue_reward_push(text,uuid,text,uuid,text) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

CREATE OR REPLACE FUNCTION public.queue_milestone_reward_notice()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 -- Communication invitations are marketing, not prizes. Campaign coupons and games
 -- are notified when the corresponding growth entry is actually won.
 IF NOT NEW.communication AND NEW.reward_option_id IS NOT NULL THEN
  PERFORM public.queue_reward_push('milestone',NEW.id,'won',NEW.membership_id,NEW.label);
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_milestone_reward_notice() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
DROP TRIGGER IF EXISTS queue_milestone_reward_notice ON public.stamp_milestone_grants;
CREATE TRIGGER queue_milestone_reward_notice AFTER INSERT ON public.stamp_milestone_grants FOR EACH ROW EXECUTE FUNCTION public.queue_milestone_reward_notice();

CREATE OR REPLACE FUNCTION public.queue_growth_reward_notice()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT NEW.won THEN RETURN NEW; END IF;
 IF TG_OP='INSERT' THEN
  PERFORM public.queue_reward_push('growth',NEW.token,'won',NEW.membership_id,NEW.prize_label);
 ELSIF OLD.redeemed_at IS NULL AND NEW.redeemed_at IS NOT NULL THEN
  PERFORM public.queue_reward_push('growth',NEW.token,'redeemed',NEW.membership_id,NEW.prize_label);
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_growth_reward_notice() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
DROP TRIGGER IF EXISTS queue_growth_reward_notice ON public.growth_entries;
CREATE TRIGGER queue_growth_reward_notice AFTER INSERT OR UPDATE OF redeemed_at ON public.growth_entries FOR EACH ROW EXECUTE FUNCTION public.queue_growth_reward_notice();

CREATE OR REPLACE FUNCTION public.claim_reward_push()
RETURNS TABLE(delivery_id uuid,endpoint text,p256dh text,auth text,membership_id uuid,business_name text,title text,body_text text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 UPDATE public.reward_push_events r SET status='failed',reserved_at=NULL
 WHERE r.status IN('pending','sending') AND (r.created_at<now()-interval '24 hours' OR r.attempts>=5 OR NOT EXISTS(
 SELECT 1 FROM public.web_push_subscriptions s WHERE s.id=r.subscription_id AND s.customer_id=r.customer_id AND s.active));
 SELECT r.id INTO v_id FROM public.reward_push_events r
 JOIN public.web_push_subscriptions s ON s.id=r.subscription_id AND s.customer_id=r.customer_id AND s.active
 WHERE r.next_attempt_at<=now() AND (r.status='pending' OR (r.status='sending' AND r.reserved_at<now()-interval '2 minutes'))
 ORDER BY r.next_attempt_at,r.created_at LIMIT 1 FOR UPDATE OF r SKIP LOCKED;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.reward_push_events SET status='sending',reserved_at=now(),attempts=attempts+1 WHERE id=v_id;
 RETURN QUERY SELECT r.id,s.endpoint,s.p256dh,s.auth,r.membership_id,r.business_name,r.title,r.body_text
 FROM public.reward_push_events r JOIN public.web_push_subscriptions s ON s.id=r.subscription_id
 WHERE r.id=v_id AND s.customer_id=r.customer_id AND s.active;
END $$;
REVOKE ALL ON FUNCTION public.claim_reward_push() FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.claim_reward_push() TO lp_auth;

CREATE OR REPLACE FUNCTION public.finish_reward_push(p_id uuid,p_success boolean,p_expired boolean,p_retry boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.reward_push_events%rowtype;
BEGIN
 SELECT * INTO r FROM public.reward_push_events WHERE id=p_id AND status='sending' FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.reward_push_events SET status=CASE WHEN p_success THEN 'sent' WHEN p_retry AND r.attempts<5 THEN 'pending' ELSE 'failed' END,
 reserved_at=NULL,sent_at=CASE WHEN p_success THEN now() ELSE NULL END,next_attempt_at=now()+make_interval(secs=>60*r.attempts) WHERE id=p_id;
 IF p_expired THEN UPDATE public.web_push_subscriptions SET active=false,updated_at=now() WHERE id=r.subscription_id AND customer_id=r.customer_id; END IF;
END $$;
REVOKE ALL ON FUNCTION public.finish_reward_push(uuid,boolean,boolean,boolean) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.finish_reward_push(uuid,boolean,boolean,boolean) TO lp_auth;
