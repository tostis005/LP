-- A read model over existing canonical rewards. No copied balances or duplicated prizes.
CREATE FUNCTION public.customer_rewards_wallet() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); member_row record; prizes jsonb; games jsonb:='[]'::jsonb; available jsonb;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Inicia sesión' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.expires_at NULLS LAST,r.issued_at DESC),'[]'::jsonb) INTO prizes FROM (
  SELECT v.token AS id,m.id AS membership,b.name AS business,b.slug,b.logo_url AS logo,'coupon'::text AS kind,
   v.reward_label AS label,'Premio de fidelidad'::text AS title,'voucher'::text AS source,
   CASE WHEN v.status='redeemed' THEN 'redeemed' WHEN v.status='issued' AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs pr WHERE pr.business_id=m.business_id AND pr.reward_cost>0 AND m.balance>=pr.reward_cost) THEN 'available' ELSE 'unavailable' END AS status,
   v.issued_at,NULL::timestamptz AS expires_at,v.redeemed_at
  FROM public.reward_vouchers v JOIN public.loyalty_memberships m ON m.id=v.membership_id JOIN public.businesses b ON b.id=m.business_id
  WHERE m.customer_id=u AND v.status IN ('issued','redeemed')
  UNION ALL
  SELECT e.token,m.id,b.name,b.slug,b.logo_url,c.kind,coalesce(e.prize_label,c.prize),c.title,'growth',
   CASE WHEN e.redeemed_at IS NOT NULL THEN 'redeemed' WHEN e.expires_at<=now() THEN 'expired' WHEN b.active THEN 'available' ELSE 'unavailable' END,
   e.created_at,e.expires_at,e.redeemed_at
  FROM public.growth_entries e JOIN public.loyalty_memberships m ON m.id=e.membership_id JOIN public.businesses b ON b.id=m.business_id
  JOIN public.growth_campaigns c ON c.id=e.campaign_id AND c.business_id=b.id
  WHERE m.customer_id=u AND e.won AND e.bonus_kind='coupon'
  UNION ALL
  SELECT g.id,m.id,b.name,b.slug,b.logo_url,'coupon',g.label,'Premio por sello','milestone',
   CASE WHEN t.id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id) THEN 'redeemed'
    WHEN b.active AND m.total_earned>=g.threshold_total THEN 'available' ELSE 'unavailable' END,
   g.issued_at,NULL::timestamptz,CASE WHEN NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id) THEN t.created_at ELSE NULL END
  FROM public.stamp_milestone_grants g JOIN public.stamp_milestone_rules sr ON sr.id=g.rule_id AND sr.game_campaign_id IS NULL
  JOIN public.loyalty_memberships m ON m.id=g.membership_id JOIN public.businesses b ON b.id=m.business_id
  LEFT JOIN public.loyalty_transactions t ON t.id=g.transaction_id
  WHERE m.customer_id=u
 ) r WHERE r.status<>'unavailable';
 FOR member_row IN SELECT lm.id,b.name,b.slug,b.logo_url FROM public.loyalty_memberships lm JOIN public.businesses b ON b.id=lm.business_id AND b.active WHERE lm.customer_id=u LOOP
  SELECT coalesce(jsonb_agg(j||jsonb_build_object('membership',member_row.id,'business',member_row.name,'slug',member_row.slug,'logo',member_row.logo_url)),'[]'::jsonb) INTO available
   FROM jsonb_array_elements(public.growth_customer(member_row.id,'list',NULL)) j
   WHERE j->'entry'='null'::jsonb AND j->>'eligible'='true' AND j->>'kind' IN ('wheel','scratch','surprise','coupon','birthday','referral','challenge');
  games:=games||available;
 END LOOP;
 RETURN jsonb_build_object('prizes',prizes,'experiences',games);
END $$;
REVOKE ALL ON FUNCTION public.customer_rewards_wallet() FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.customer_rewards_wallet() TO authenticated;

-- Legacy intermediate rewards keep the same existing, audited redemption procedure.
CREATE FUNCTION public.staff_reward_milestone_qr(p_token uuid,p_redeem boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.stamp_milestone_grants%rowtype;m public.loyalty_memberships%rowtype;
BEGIN
 SELECT x.* INTO g FROM public.stamp_milestone_grants x JOIN public.stamp_milestone_rules r ON r.id=x.rule_id AND r.game_campaign_id IS NULL WHERE x.id=p_token;
 IF NOT FOUND THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=g.membership_id;
 IF NOT FOUND OR NOT coalesce(public.is_business_staff(m.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=m.business_id AND b.active) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF m.total_earned<g.threshold_total OR (g.transaction_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=g.transaction_id)) THEN RAISE EXCEPTION 'Premio no disponible o ya canjeado'; END IF;
 IF p_redeem THEN PERFORM public.staff_claim_stamp_milestone(g.id); END IF;
 RETURN jsonb_build_object('title','Premio por sello','prize',g.label,'redeemed',p_redeem);
END $$;
REVOKE ALL ON FUNCTION public.staff_reward_milestone_qr(uuid,boolean) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.staff_reward_milestone_qr(uuid,boolean) TO authenticated;

-- Two disjoint reminder windows. Reserve each coupon/window once, even if a worker crashes.
CREATE INDEX reward_wallet_expiry_due_idx ON public.growth_entries(expires_at,token) WHERE won AND bonus_kind='coupon' AND redeemed_at IS NULL;
CREATE TABLE public.reward_expiry_reminders(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token uuid NOT NULL REFERENCES public.growth_entries(token) ON DELETE CASCADE,
 days integer NOT NULL CHECK(days IN (3,0)),status text NOT NULL DEFAULT 'sending' CHECK(status IN ('sending','sent','unknown','skipped')),
 reserved_at timestamptz NOT NULL DEFAULT now(),channel text NOT NULL CHECK(channel IN ('push','email')),
 UNIQUE(token,days)
);
ALTER TABLE public.reward_expiry_reminders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reward_expiry_reminders FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE FUNCTION public.claim_reward_expiry_reminder(p_push boolean,p_email boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item record; delivery uuid;
BEGIN
 UPDATE public.reward_expiry_reminders SET status='unknown' WHERE status='sending' AND reserved_at<now()-interval '10 minutes';
 SELECT e.token,e.expires_at,coalesce(e.prize_label,c.prize) AS label,b.name AS business_name,m.customer_id,u.email,
  sub.endpoint,sub.p256dh,sub.auth,sub.id AS subscription_id,coalesce(mc.opted_in,false) AND p_email AND u.email_confirmed_at IS NOT NULL AS email_allowed,
  CASE WHEN e.expires_at<=now()+interval '24 hours' THEN 0 ELSE 3 END AS days,
  CASE WHEN p_push AND mc.push_opted_in AND sub.id IS NOT NULL THEN 'push' ELSE 'email' END AS channel
 INTO item
 FROM public.growth_entries e JOIN public.loyalty_memberships m ON m.id=e.membership_id
 JOIN public.growth_campaigns c ON c.id=e.campaign_id AND c.business_id=m.business_id
 JOIN public.businesses b ON b.id=m.business_id AND b.active
 JOIN auth.users u ON u.id=m.customer_id
 JOIN public.marketing_consents mc ON mc.customer_id=m.customer_id AND mc.business_id=m.business_id
 LEFT JOIN LATERAL (SELECT w.id,w.endpoint,w.p256dh,w.auth FROM public.web_push_subscriptions w WHERE w.customer_id=m.customer_id AND w.active ORDER BY w.updated_at DESC,w.id LIMIT 1) sub ON true
 WHERE e.won AND e.bonus_kind='coupon' AND e.redeemed_at IS NULL AND e.expires_at>now() AND e.expires_at<=now()+interval '3 days'
 AND (e.expires_at-e.created_at>interval '3 days' OR (e.expires_at<=now()+interval '24 hours' AND now()>=e.created_at+(e.expires_at-e.created_at)/2))
 AND ((p_push AND mc.push_opted_in AND sub.id IS NOT NULL) OR (p_email AND mc.opted_in AND u.email_confirmed_at IS NOT NULL))
 AND NOT EXISTS(SELECT 1 FROM public.reward_expiry_reminders x WHERE x.token=e.token AND x.days=CASE WHEN e.expires_at<=now()+interval '24 hours' THEN 0 ELSE 3 END)
 ORDER BY e.expires_at,e.token LIMIT 1 FOR UPDATE OF e SKIP LOCKED;
 IF NOT FOUND THEN RETURN NULL; END IF;
 INSERT INTO public.reward_expiry_reminders(token,days,channel) VALUES(item.token,item.days,item.channel) ON CONFLICT DO NOTHING RETURNING id INTO delivery;
 IF delivery IS NULL THEN RETURN NULL; END IF;
 RETURN (to_jsonb(item)-'customer_id')||jsonb_build_object('delivery_id',delivery);
END $$;
-- Recheck the reward and current preferences immediately before either channel is used.
CREATE FUNCTION public.reward_expiry_reminder_allowed(p_id uuid,p_channel text,p_email text,p_endpoint text) RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.reward_expiry_reminders r JOIN public.growth_entries e ON e.token=r.token
 JOIN public.loyalty_memberships m ON m.id=e.membership_id JOIN public.businesses b ON b.id=m.business_id AND b.active
 JOIN auth.users u ON u.id=m.customer_id JOIN public.marketing_consents mc ON mc.customer_id=m.customer_id AND mc.business_id=m.business_id
 WHERE r.id=p_id AND r.status='sending' AND e.won AND e.redeemed_at IS NULL AND e.expires_at>now()
 AND CASE p_channel WHEN 'email' THEN mc.opted_in AND u.email_confirmed_at IS NOT NULL AND u.email=p_email WHEN 'push' THEN mc.push_opted_in AND EXISTS(SELECT 1 FROM public.web_push_subscriptions s WHERE s.customer_id=m.customer_id AND s.active AND s.endpoint=p_endpoint) ELSE false END)
$$;
CREATE FUNCTION public.finish_reward_expiry_reminder(p_id uuid,p_status text,p_channel text) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 UPDATE public.reward_expiry_reminders SET status=p_status,channel=p_channel WHERE id=p_id AND status='sending'
$$;
REVOKE ALL ON FUNCTION public.claim_reward_expiry_reminder(boolean,boolean),public.reward_expiry_reminder_allowed(uuid,text,text,text),public.finish_reward_expiry_reminder(uuid,text,text) FROM PUBLIC,anon,authenticated,lp_api;
GRANT EXECUTE ON FUNCTION public.claim_reward_expiry_reminder(boolean,boolean),public.reward_expiry_reminder_allowed(uuid,text,text,text),public.finish_reward_expiry_reminder(uuid,text,text) TO lp_auth;
