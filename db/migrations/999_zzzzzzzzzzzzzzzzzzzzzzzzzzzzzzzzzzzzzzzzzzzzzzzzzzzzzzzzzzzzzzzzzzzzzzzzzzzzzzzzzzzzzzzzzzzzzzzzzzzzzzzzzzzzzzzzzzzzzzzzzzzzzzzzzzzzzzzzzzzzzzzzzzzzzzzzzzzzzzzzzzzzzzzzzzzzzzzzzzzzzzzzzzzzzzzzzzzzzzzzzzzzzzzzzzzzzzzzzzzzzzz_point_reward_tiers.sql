-- Tiered points rewards; preserve the existing fixed-cost flow for other programs.
ALTER TABLE public.reward_options ADD COLUMN points_cost integer CHECK(points_cost BETWEEN 1 AND 100000000);
ALTER TABLE public.reward_options ADD COLUMN image_url text CHECK(image_url IS NULL OR char_length(image_url)<=2048);
ALTER TABLE public.reward_vouchers ADD COLUMN point_reward_option_id uuid REFERENCES public.reward_options(id) ON DELETE SET NULL;
ALTER TABLE public.reward_vouchers ADD COLUMN point_expires_at timestamptz;

CREATE FUNCTION public.has_point_reward_tiers(p_business uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.loyalty_programs p JOIN public.reward_options o ON o.business_id=p.business_id
 WHERE p.business_id=p_business AND p.type='points' AND o.points_cost IS NOT NULL)
$$;
REVOKE ALL ON FUNCTION public.has_point_reward_tiers(uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.reward_catalog_choices(p_business uuid)
RETURNS TABLE(id uuid,label text,retail_cents integer,points_cost integer,tiered boolean,image_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
 SELECT a.id,a.label,a.retail_cents,CASE WHEN p.type='points' THEN coalesce(o.points_cost,p.reward_cost) END,public.has_point_reward_tiers(p_business),o.image_url
 FROM public.available_rewards(p_business) a JOIN public.reward_options o ON o.id=a.id
 JOIN public.loyalty_programs p ON p.business_id=o.business_id
 ORDER BY CASE WHEN p.type='points' THEN coalesce(o.points_cost,p.reward_cost) END NULLS LAST,o.position,o.label
$$;
REVOKE ALL ON FUNCTION public.reward_catalog_choices(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.reward_catalog_choices(uuid) TO authenticated;

-- A selected reward produces a short-lived, single-use QR without spending points.
CREATE FUNCTION public.customer_select_point_reward(p_membership uuid,p_reward uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE m public.loyalty_memberships%rowtype; o public.reward_options%rowtype; p public.loyalty_programs%rowtype; v public.reward_vouchers%rowtype; required integer;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership AND customer_id=auth.uid() FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible'; END IF;
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=m.business_id;
 IF p.type<>'points' OR NOT public.has_point_reward_tiers(m.business_id) THEN RAISE EXCEPTION 'Catálogo no disponible'; END IF;
 SELECT * INTO o FROM public.reward_options WHERE id=p_reward AND business_id=m.business_id AND active FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Premio no disponible'; END IF;
 required:=coalesce(o.points_cost,p.reward_cost);
 IF m.balance<required THEN RAISE EXCEPTION 'Saldo insuficiente'; END IF;
 UPDATE public.reward_vouchers SET status='cancelled' WHERE membership_id=m.id AND status='issued';
 INSERT INTO public.reward_vouchers(membership_id,business_id,reward_label,point_reward_option_id,point_expires_at)
 VALUES(m.id,m.business_id,o.label,o.id,now()+interval '5 minutes') RETURNING * INTO v;
 RETURN jsonb_build_object('token',v.token,'reward_label',v.reward_label);
END $$;
REVOKE ALL ON FUNCTION public.customer_select_point_reward(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.customer_select_point_reward(uuid,uuid) TO authenticated;

-- Do not automatically issue a generic voucher for a tiered catalogue.
CREATE OR REPLACE FUNCTION public.issue_reward_voucher() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE p public.loyalty_programs%rowtype;
BEGIN
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=NEW.business_id;
 IF NOT FOUND OR p.reward_cost<=0 THEN RETURN NEW; END IF;
 IF public.has_point_reward_tiers(NEW.business_id) THEN
  UPDATE public.reward_vouchers v SET status='cancelled' WHERE v.membership_id=NEW.id AND v.status='issued'
  AND (v.point_reward_option_id IS NULL OR v.point_expires_at<=now() OR NOT EXISTS(
   SELECT 1 FROM public.reward_options o WHERE o.id=v.point_reward_option_id AND o.business_id=NEW.business_id AND o.active AND NEW.balance>=coalesce(o.points_cost,p.reward_cost)));
  RETURN NEW;
 END IF;
 IF NEW.balance<p.reward_cost THEN
  UPDATE public.reward_vouchers SET status='cancelled' WHERE membership_id=NEW.id AND status='issued';
 ELSIF NOT EXISTS(SELECT 1 FROM public.reward_vouchers WHERE membership_id=NEW.id AND status='issued') THEN
  INSERT INTO public.reward_vouchers(membership_id,business_id,reward_label) VALUES(NEW.id,NEW.business_id,p.reward_label);
 END IF;
 RETURN NEW;
END $$;

-- Existing RPCs remain compatible. Their old implementations are internal only.
ALTER FUNCTION public.staff_redeem_voucher(uuid) RENAME TO staff_redeem_voucher_fixed;
REVOKE ALL ON FUNCTION public.staff_redeem_voucher_fixed(uuid) FROM PUBLIC,anon,authenticated,lp_api;
ALTER FUNCTION public.staff_redeem_card(uuid,integer) RENAME TO staff_redeem_card_fixed;
ALTER FUNCTION public.staff_redeem_card_choice(uuid,integer,uuid) RENAME TO staff_redeem_card_choice_fixed;
ALTER FUNCTION public.staff_redeem_voucher_choice(uuid,uuid) RENAME TO staff_redeem_voucher_choice_fixed;
REVOKE ALL ON FUNCTION public.staff_redeem_card_fixed(uuid,integer),public.staff_redeem_card_choice_fixed(uuid,integer,uuid),public.staff_redeem_voucher_choice_fixed(uuid,uuid) FROM PUBLIC,anon,authenticated,lp_api;

CREATE FUNCTION public.staff_redeem_card(p_token uuid,p_cashback_cents integer DEFAULT NULL) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE bid uuid;
BEGIN
 SELECT business_id INTO bid FROM public.loyalty_memberships WHERE card_token=p_token;
 IF public.has_point_reward_tiers(bid) THEN RAISE EXCEPTION 'Selecciona un premio del catálogo'; END IF;
 RETURN public.staff_redeem_card_fixed(p_token,p_cashback_cents);
END $$;

CREATE FUNCTION public.staff_redeem_voucher(p_token uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE v public.reward_vouchers%rowtype;
BEGIN
 SELECT * INTO v FROM public.reward_vouchers WHERE token=p_token;
 IF public.has_point_reward_tiers(v.business_id) OR v.point_reward_option_id IS NOT NULL THEN RAISE EXCEPTION 'Selecciona el premio indicado en el QR'; END IF;
 RETURN public.staff_redeem_voucher_fixed(p_token);
END $$;
REVOKE ALL ON FUNCTION public.staff_redeem_voucher(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_redeem_voucher(uuid) TO authenticated;

CREATE FUNCTION public.redeem_point_option(p_membership uuid,p_reward uuid,p_voucher uuid DEFAULT NULL) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE m public.loyalty_memberships%rowtype; o public.reward_options%rowtype; p public.loyalty_programs%rowtype; v public.reward_vouchers%rowtype; required integer; tx uuid;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE id=p_membership FOR UPDATE;
 IF NOT FOUND OR NOT coalesce(public.is_business_staff(m.business_id),false) OR NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=m.business_id AND active) THEN RAISE EXCEPTION 'Tarjeta no disponible'; END IF;
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=m.business_id FOR SHARE;
 IF p.type<>'points' OR NOT public.has_point_reward_tiers(m.business_id) THEN RAISE EXCEPTION 'Catálogo no disponible'; END IF;
 IF p_voucher IS NOT NULL THEN
  SELECT * INTO v FROM public.reward_vouchers WHERE token=p_voucher AND membership_id=m.id FOR UPDATE;
  IF NOT FOUND OR v.status<>'issued' OR v.point_reward_option_id IS NULL OR v.point_expires_at IS NULL OR v.point_expires_at<=now() THEN RAISE EXCEPTION 'QR caducado o ya canjeado'; END IF;
  IF p_reward IS DISTINCT FROM v.point_reward_option_id THEN RAISE EXCEPTION 'El premio no coincide con el QR'; END IF;
 END IF;
 SELECT * INTO o FROM public.reward_options WHERE id=p_reward AND business_id=m.business_id AND active FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Selecciona un premio disponible'; END IF;
 required:=coalesce(o.points_cost,p.reward_cost);
 IF m.balance<required THEN RAISE EXCEPTION 'Saldo insuficiente'; END IF;
 IF p_voucher IS NOT NULL THEN UPDATE public.reward_vouchers SET status='redeemed',redeemed_at=now(),redeemed_by=auth.uid() WHERE id=v.id;
 ELSE UPDATE public.reward_vouchers SET status='cancelled' WHERE membership_id=m.id AND status='issued'; END IF;
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta)
 VALUES(m.business_id,m.id,auth.uid(),'redeem',-required) RETURNING id INTO tx;
 UPDATE public.reward_redemptions SET reward_option_id=o.id,reward_label=o.label,retail_cents=o.retail_cents,cost_cents=o.cost_cents WHERE transaction_id=tx;
 UPDATE public.loyalty_memberships SET balance=balance-required WHERE id=m.id;
 RETURN m.balance-required;
END $$;
REVOKE ALL ON FUNCTION public.redeem_point_option(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,lp_api;

CREATE FUNCTION public.staff_redeem_card_choice(p_token uuid,p_cashback_cents integer,p_reward_option uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE m public.loyalty_memberships%rowtype;
BEGIN
 SELECT * INTO m FROM public.loyalty_memberships WHERE card_token=p_token;
 IF public.has_point_reward_tiers(m.business_id) THEN RETURN public.redeem_point_option(m.id,p_reward_option); END IF;
 RETURN public.staff_redeem_card_choice_fixed(p_token,p_cashback_cents,p_reward_option);
END $$;
CREATE FUNCTION public.staff_redeem_voucher_choice(p_token uuid,p_reward_option uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE v public.reward_vouchers%rowtype;
BEGIN
 SELECT * INTO v FROM public.reward_vouchers WHERE token=p_token;
 IF public.has_point_reward_tiers(v.business_id) OR v.point_reward_option_id IS NOT NULL THEN
  RETURN public.redeem_point_option(v.membership_id,p_reward_option,p_token);
 END IF;
 RETURN public.staff_redeem_voucher_choice_fixed(p_token,p_reward_option);
END $$;
REVOKE ALL ON FUNCTION public.staff_redeem_card(uuid,integer),public.staff_redeem_card_choice(uuid,integer,uuid),public.staff_redeem_voucher_choice(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_redeem_card(uuid,integer),public.staff_redeem_card_choice(uuid,integer,uuid),public.staff_redeem_voucher_choice(uuid,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.staff_lookup_voucher(p_token uuid)
RETURNS TABLE(membership_id uuid,business_id uuid,business_name text,customer_name text,program_type text,balance integer,reward_label text,reward_cost integer,voucher_id uuid)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
BEGIN
 RETURN QUERY SELECT m.id,b.id,b.name,prf.full_name,p.type,m.balance,v.reward_label,coalesce(o.points_cost,p.reward_cost),v.id
 FROM public.reward_vouchers v JOIN public.loyalty_memberships m ON m.id=v.membership_id
 JOIN public.businesses b ON b.id=v.business_id JOIN public.loyalty_programs p ON p.business_id=b.id
 JOIN public.profiles prf ON prf.id=m.customer_id LEFT JOIN public.reward_options o ON o.id=v.point_reward_option_id AND o.business_id=b.id AND o.active
 WHERE v.token=p_token AND v.status='issued' AND m.balance>=coalesce(o.points_cost,p.reward_cost) AND b.active AND public.is_business_staff(v.business_id)
 AND (CASE WHEN public.has_point_reward_tiers(b.id) OR v.point_reward_option_id IS NOT NULL THEN o.id IS NOT NULL AND v.point_expires_at>now() ELSE true END);
END $$;

-- Supervised, one-time conversion of the known demonstration merchant only.
-- Preserve membership IDs, manual codes, QR tokens, and ledger consistency.
-- Historical demo stamps are converted at 100 points per stamp (including reversals).
DO $seed$
DECLARE bid uuid;
BEGIN
 SELECT b.id INTO bid FROM public.businesses b WHERE b.slug='showcase-el-pollo-loco' OR EXISTS(SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=b.id AND a.alias='showcase-el-pollo-loco');
 IF bid IS NULL THEN RETURN; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.loyalty_programs WHERE business_id=bid AND type='stamps') THEN RETURN; END IF;
 UPDATE public.stamp_milestone_rules SET active=false WHERE business_id=bid AND active;
 UPDATE public.reward_vouchers SET status='cancelled' WHERE business_id=bid AND status='issued';
 UPDATE public.reward_options SET active=false WHERE business_id=bid AND active;
 ALTER TABLE public.loyalty_programs DISABLE TRIGGER program_type_guard;
 UPDATE public.loyalty_programs SET type='points',points_per_euro=1,reward_cost=300,reward_label='Elige tu premio desde 300 puntos',require_purchase_amount=true WHERE business_id=bid;
 ALTER TABLE public.loyalty_programs ENABLE TRIGGER program_type_guard;
 INSERT INTO public.reward_options(business_id,label,retail_cents,cost_cents,active,position,points_cost)
 SELECT bid,label,retail,NULL,true,pos,pts FROM (VALUES
 ('Agua Ciel natural 600 ml',2500,1,300),('Refresco de fuente',3500,2,300),('Jamaica 600 ml',3500,3,300),
 ('Papas a la francesa',3900,4,600),('Arroz',3900,5,600),('Frijoles charros',3900,6,600),('Ensalada de col',3900,7,600),
 ('Cuarto de Pollo Loco',8900,8,1000),('Burrito',9900,9,1000),
 ('Medio Pollo Loco',14900,10,1800),('Combo individual de 2 piezas',19900,11,1800),
 ('Un Pollo Loco',29900,12,3000),('Combo familiar de 8 piezas',34900,13,3000)
 ) AS rewards(label,retail,pos,pts);
 UPDATE public.reward_options o SET image_url=i.item->>'image_url'
 FROM public.business_menus bm CROSS JOIN LATERAL jsonb_array_elements(bm.document->'categories') c(category)
 CROSS JOIN LATERAL jsonb_array_elements(c.category->'items') i(item)
 WHERE bm.business_id=bid AND o.business_id=bid AND o.active AND o.label=i.item->'translations'->'es'->>'name';
 UPDATE public.loyalty_transactions SET amount_delta=amount_delta*100 WHERE business_id=bid;
 UPDATE public.loyalty_memberships SET balance=balance*100,total_earned=total_earned*100 WHERE business_id=bid;
END $seed$;

-- A read model over existing canonical rewards. No copied balances or duplicated prizes.
CREATE OR REPLACE FUNCTION public.customer_rewards_wallet() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); member_row record; prizes jsonb; games jsonb:='[]'::jsonb; available jsonb;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'Inicia sesión' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.expires_at NULLS LAST,r.issued_at DESC),'[]'::jsonb) INTO prizes FROM (
  SELECT v.token AS id,m.id AS membership,b.name AS business,b.slug,b.logo_url AS logo,'coupon'::text AS kind,
   v.reward_label AS label,'Premio de fidelidad'::text AS title,'voucher'::text AS source,
   CASE WHEN v.status='redeemed' THEN 'redeemed' WHEN v.status='issued' AND v.point_expires_at<=now() THEN 'expired' WHEN v.status='issued' AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs pr WHERE pr.business_id=m.business_id AND ((v.point_reward_option_id IS NULL AND NOT public.has_point_reward_tiers(m.business_id) AND m.balance>=pr.reward_cost) OR EXISTS(SELECT 1 FROM public.reward_options o WHERE o.id=v.point_reward_option_id AND o.business_id=m.business_id AND o.active AND m.balance>=coalesce(o.points_cost,pr.reward_cost)))) THEN 'available' ELSE 'unavailable' END AS status,
   v.issued_at,v.point_expires_at AS expires_at,v.redeemed_at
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

