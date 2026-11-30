-- Audience rules and immutable recipient snapshot; no contact details returned.
CREATE TABLE public.offer_audience_settings(
 offer_id uuid PRIMARY KEY REFERENCES public.business_offers(id) ON DELETE CASCADE,
 config jsonb NOT NULL, confirmed_at timestamptz,confirmed_hash text
);
CREATE TABLE public.offer_audience_members(
 offer_id uuid NOT NULL REFERENCES public.offer_audience_settings(offer_id) ON DELETE CASCADE,
 customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 email_ok boolean NOT NULL,whatsapp_ok boolean NOT NULL,push_ok boolean NOT NULL,
 PRIMARY KEY(offer_id,customer_id)
);
ALTER TABLE public.offer_audience_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offer_audience_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.offer_audience_settings,public.offer_audience_members FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

CREATE FUNCTION public.campaign_audience_validate(p_config jsonb) RETURNS void
LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE rule jsonb; ranking jsonb; val numeric;
BEGIN
 IF jsonb_typeof(p_config) IS DISTINCT FROM 'object' OR coalesce(p_config->>'match','') NOT IN ('all','any') OR jsonb_typeof(p_config->'rules') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Configura las reglas de audiencia'; END IF;
 IF jsonb_array_length(p_config->'rules')>12 THEN RAISE EXCEPTION 'Máximo de 12 reglas'; END IF;
 FOR rule IN SELECT value FROM jsonb_array_elements(p_config->'rules') LOOP
  IF jsonb_typeof(rule) IS DISTINCT FROM 'object' OR coalesce(rule->>'metric','') NOT IN ('earned','balance','visits','inactive_days','member_days','spend','remaining') OR coalesce(rule->>'op','') NOT IN ('gte','lte','eq','gt','lt') OR jsonb_typeof(rule->'value') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Regla de audiencia inválida'; END IF;
  val:=(rule->>'value')::numeric;
  IF val<0 OR val>1000000000 OR (rule->>'metric'<>'spend' AND trunc(val)<>val) THEN RAISE EXCEPTION 'Valor de regla inválido'; END IF;
 END LOOP;
 ranking:=p_config->'rank';
 IF ranking IS NOT NULL AND ranking<>'null'::jsonb THEN
  IF jsonb_typeof(ranking) IS DISTINCT FROM 'object' OR coalesce(ranking->>'metric','') NOT IN ('earned','balance','visits','inactive_days','member_days','spend','remaining') OR coalesce(ranking->>'direction','') NOT IN ('desc','asc') OR coalesce(ranking->>'mode','') NOT IN ('percent','count') OR jsonb_typeof(ranking->'value') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Ranking inválido'; END IF;
  val:=(ranking->>'value')::numeric;
  IF val<1 OR trunc(val)<>val OR val>(CASE WHEN ranking->>'mode'='percent' THEN 100 ELSE 1000000 END) THEN RAISE EXCEPTION 'Tamaño del ranking inválido'; END IF;
 END IF;
 IF p_config->>'budget_cents' IS NOT NULL THEN
  IF jsonb_typeof(p_config->'budget_cents') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Presupuesto inválido'; END IF;
  val:=(p_config->>'budget_cents')::numeric;
  IF val<0 OR val>100000000000 OR trunc(val)<>val THEN RAISE EXCEPTION 'Presupuesto inválido'; END IF;
 END IF;
END $$;

CREATE FUNCTION public.campaign_audience_rule(p_metrics jsonb,p_rule jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT coalesce(CASE p_rule->>'op'
 WHEN 'gte' THEN (p_metrics->>(p_rule->>'metric'))::numeric >= (p_rule->>'value')::numeric
 WHEN 'lte' THEN (p_metrics->>(p_rule->>'metric'))::numeric <= (p_rule->>'value')::numeric
 WHEN 'gt' THEN (p_metrics->>(p_rule->>'metric'))::numeric > (p_rule->>'value')::numeric
 WHEN 'lt' THEN (p_metrics->>(p_rule->>'metric'))::numeric < (p_rule->>'value')::numeric
 WHEN 'eq' THEN (p_metrics->>(p_rule->>'metric'))::numeric = (p_rule->>'value')::numeric END,false)
$$;

CREATE FUNCTION public.campaign_audience_targets(p_business uuid,p_config jsonb)
RETURNS TABLE(customer_id uuid,email_ok boolean,whatsapp_ok boolean,push_ok boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM public.campaign_audience_validate(p_config);
 RETURN QUERY
 WITH purchase_stats AS (
  SELECT t.membership_id,count(*)::bigint AS visits,max(coalesce(t.captured_at,t.created_at)) AS last_visit,
   sum(t.purchase_cents)::numeric/100 AS spend
  FROM public.loyalty_transactions t
  WHERE t.business_id=p_business AND t.kind='earn' AND t.reversal_of IS NULL
   AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
  GROUP BY t.membership_id
 ), metrics AS (
  SELECT m.customer_id AS uid,jsonb_build_object('earned',m.total_earned,'balance',m.balance,'visits',coalesce(s.visits,0),
   'inactive_days',CASE WHEN s.last_visit IS NOT NULL THEN greatest(0,floor(extract(epoch FROM (now()-s.last_visit))/86400)) END,
   'member_days',greatest(0,floor(extract(epoch FROM (now()-m.created_at))/86400)),
   'spend',s.spend,'remaining',CASE WHEN p.type<>'cashback' AND p.reward_cost>0 THEN greatest(0,p.reward_cost-m.balance) END) AS data
  FROM public.loyalty_memberships m LEFT JOIN purchase_stats s ON s.membership_id=m.id
  LEFT JOIN public.loyalty_programs p ON p.business_id=m.business_id WHERE m.business_id=p_business
 ), filtered AS (
  SELECT x.uid,(x.data->>(p_config#>>'{rank,metric}'))::numeric AS score FROM metrics x
  WHERE (jsonb_array_length(p_config->'rules')=0 OR CASE WHEN p_config->>'match'='any'
   THEN EXISTS(SELECT 1 FROM jsonb_array_elements(p_config->'rules') j WHERE public.campaign_audience_rule(x.data,j))
   ELSE NOT EXISTS(SELECT 1 FROM jsonb_array_elements(p_config->'rules') j WHERE NOT public.campaign_audience_rule(x.data,j)) END)
  AND (p_config->>'rank' IS NULL OR x.data->>(p_config#>>'{rank,metric}') IS NOT NULL)
 ), ranked AS (
  SELECT f.uid,row_number() OVER(ORDER BY
   CASE WHEN p_config#>>'{rank,direction}'='desc' THEN f.score END DESC NULLS LAST,
   CASE WHEN p_config#>>'{rank,direction}'='asc' THEN f.score END ASC NULLS LAST,f.uid) AS position,
   count(*) OVER() AS total FROM filtered f
 ), chosen AS (
  SELECT z.uid FROM ranked z WHERE p_config->>'rank' IS NULL
    OR z.position<=CASE WHEN p_config#>>'{rank,mode}'='percent' THEN ceil(z.total*(p_config#>>'{rank,value}')::numeric/100) ELSE (p_config#>>'{rank,value}')::numeric END
 )
 SELECT z.uid,
  coalesce(c.opted_in,false) AND u.email_confirmed_at IS NOT NULL,
  coalesce(c.whatsapp_opted_in,false) AND u.email_confirmed_at IS NOT NULL AND coalesce(u.raw_user_meta_data->>'whatsapp','') ~ '^\+[1-9][0-9]{7,14}$',
  coalesce(c.push_opted_in,false) AND EXISTS(SELECT 1 FROM public.web_push_subscriptions w WHERE w.customer_id=z.uid AND w.active)
 FROM chosen z JOIN auth.users u ON u.id=z.uid
 LEFT JOIN public.marketing_consents c ON c.customer_id=z.uid AND c.business_id=p_business;
END $$;

CREATE FUNCTION public.campaign_audience_quote_internal(p_business uuid,p_config jsonb,p_snapshot uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH targets AS MATERIALIZED (
  SELECT t.customer_id,t.email_ok,t.whatsapp_ok,t.push_ok FROM public.campaign_audience_targets(p_business,p_config) t WHERE p_snapshot IS NULL
  UNION ALL SELECT s.customer_id,s.email_ok,s.whatsapp_ok,s.push_ok FROM public.offer_audience_members s WHERE s.offer_id=p_snapshot
 ), summary AS (
  SELECT count(*)::bigint AS audience,count(*) FILTER(WHERE email_ok)::bigint AS emails,count(*) FILTER(WHERE whatsapp_ok)::bigint AS whatsapp,count(*) FILTER(WHERE push_ok)::bigint AS pushes,
  md5(coalesce(string_agg(customer_id::text||':'||email_ok::int||whatsapp_ok::int||push_ok::int,',' ORDER BY customer_id),'')) AS members_hash FROM targets
 ), masks AS (
  SELECT coalesce(jsonb_object_agg(mask,n),'{}'::jsonb) AS value FROM (SELECT (email_ok::int+2*whatsapp_ok::int+4*push_ok::int)::text AS mask,count(*) AS n FROM targets GROUP BY 1) m
 ), rates AS (
  SELECT coalesce(r.price_cents,1) AS email,r.whatsapp_price_cents AS whatsapp,r.push_price_cents AS push,coalesce(r.currency,'MXN') AS currency FROM (SELECT 1) x LEFT JOIN public.business_marketing_rates r ON r.business_id=p_business
 )
 SELECT jsonb_build_object('audience',s.audience,'masks',m.value,'currency',r.currency,'hash',md5(s.members_hash||'|'||r.currency||'|'||r.email||'|'||coalesce(r.whatsapp::text,'-')||'|'||coalesce(r.push::text,'-')),
 'channels',jsonb_build_object(
 'email',jsonb_build_object('recipients',s.emails,'unit_price_cents',r.email,'total_cents',s.emails*r.email,'currency',r.currency),
 'whatsapp',jsonb_build_object('recipients',s.whatsapp,'unit_price_cents',r.whatsapp,'total_cents',s.whatsapp*r.whatsapp,'currency',r.currency),
 'push',jsonb_build_object('recipients',s.pushes,'unit_price_cents',r.push,'total_cents',s.pushes*r.push,'currency',r.currency)))
 FROM summary s CROSS JOIN rates r CROSS JOIN masks m
$$;
CREATE FUNCTION public.campaign_audience_preview(p_business uuid,p_config jsonb,p_offer uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE cfg jsonb:=p_config;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_offer IS NOT NULL THEN
  IF NOT EXISTS(SELECT 1 FROM public.business_offers o WHERE o.id=p_offer AND o.business_id=p_business AND o.archived_at IS NULL) THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
  SELECT s.config INTO cfg FROM public.offer_audience_settings s WHERE s.offer_id=p_offer;
 END IF;
 cfg:=coalesce(cfg,'{"match":"all","rules":[],"rank":null,"budget_cents":null}'::jsonb);
 PERFORM public.campaign_audience_validate(cfg);
 RETURN public.campaign_audience_quote_internal(p_business,cfg,NULL)||jsonb_build_object('config',cfg);
END $$;

CREATE FUNCTION public.save_offer_audience(p_offer uuid,p_config jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.business_offers%rowtype;
BEGIN
 SELECT * INTO o FROM public.business_offers WHERE id=p_offer FOR UPDATE;
 IF NOT FOUND OR NOT coalesce(public.is_business_manager(o.business_id),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF o.archived_at IS NOT NULL OR EXISTS(SELECT 1 FROM public.automation_rules a WHERE a.offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.growth_campaigns g WHERE g.offer_id=p_offer AND NOT g.receipt_required AND g.kind IN ('birthday','referral','challenge')) THEN RAISE EXCEPTION 'Esta campaña automática conserva sus propios criterios'; END IF;
 IF EXISTS(SELECT 1 FROM public.offer_campaign_charges WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.marketing_campaigns WHERE offer_id=p_offer AND status<>'draft')
 OR EXISTS(SELECT 1 FROM public.push_campaigns WHERE id=o.push_campaign_id AND status<>'draft') THEN RAISE EXCEPTION 'No se puede cambiar la audiencia de una campaña iniciada'; END IF;
 PERFORM public.campaign_audience_validate(p_config);
 INSERT INTO public.offer_audience_settings(offer_id,config) VALUES(p_offer,p_config)
 ON CONFLICT(offer_id) DO UPDATE SET config=EXCLUDED.config WHERE offer_audience_settings.confirmed_at IS NULL;
END $$;

-- Legacy existing campaigns get a default audience without overwriting a separately saved configuration.
CREATE FUNCTION public.ensure_offer_audience(p_offer uuid,p_config jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $
DECLARE b uuid;
BEGIN
 SELECT o.business_id INTO b FROM public.business_offers o WHERE o.id=p_offer FOR UPDATE;
 IF NOT FOUND OR NOT coalesce(public.is_business_manager(b),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.offer_audience_settings s WHERE s.offer_id=p_offer) THEN PERFORM public.save_offer_audience(p_offer,p_config); END IF;
END $;
REVOKE ALL ON FUNCTION public.ensure_offer_audience(uuid,jsonb) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.ensure_offer_audience(uuid,jsonb) TO authenticated;

CREATE FUNCTION public.offer_audience_allows(p_offer uuid,p_customer uuid,p_channel text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT NOT EXISTS(SELECT 1 FROM public.offer_audience_settings s WHERE s.offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.offer_audience_members s WHERE s.offer_id=p_offer AND s.customer_id=p_customer AND
 CASE p_channel WHEN 'email' THEN s.email_ok WHEN 'whatsapp' THEN s.whatsapp_ok WHEN 'push' THEN s.push_ok ELSE false END)
$$;
CREATE OR REPLACE FUNCTION public.queue_business_campaign(p_campaign uuid,p_expected_cents bigint)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_campaign public.marketing_campaigns%rowtype;v_price integer;v_currency text;v_count integer;
BEGIN
 SELECT * INTO v_campaign FROM public.marketing_campaigns WHERE id=p_campaign FOR UPDATE;
 IF NOT FOUND OR v_campaign.business_id IS NULL THEN RAISE EXCEPTION 'Campaña no encontrada'; END IF;
 IF NOT (public.is_business_manager(v_campaign.business_id) OR public.is_platform_admin()) THEN
  RAISE EXCEPTION 'No autorizado'; END IF;
 IF v_campaign.status<>'draft' THEN RAISE EXCEPTION 'Esta campaña ya ha sido procesada'; END IF;
 IF length(trim(v_campaign.subject))<3 OR length(trim(v_campaign.body_text))<3 THEN
  RAISE EXCEPTION 'Completa asunto y mensaje'; END IF;
 IF v_campaign.channel='whatsapp' THEN
  IF coalesce(v_campaign.template_name,'') !~ '^[a-z0-9_]{3,256}$'
     OR coalesce(v_campaign.template_language,'') !~ '^[a-z]{2}(_[A-Z]{2})?$'
  THEN RAISE EXCEPTION 'La plantilla de WhatsApp debe estar aprobada'; END IF;
  SELECT whatsapp_price_cents,currency INTO v_price,v_currency
  FROM public.business_marketing_rates WHERE business_id=v_campaign.business_id;
  IF v_price IS NULL THEN RAISE EXCEPTION 'La plataforma todavía no ha definido la tarifa de WhatsApp'; END IF;
  INSERT INTO public.marketing_deliveries(campaign_id,business_id,customer_id,price_cents,currency)
  SELECT p_campaign,v_campaign.business_id,m.customer_id,v_price,coalesce(v_currency,'MXN')
  FROM public.loyalty_memberships m
  JOIN auth.users u ON u.id=m.customer_id AND u.email_confirmed_at IS NOT NULL
    AND u.raw_user_meta_data->>'whatsapp' ~ '^\+[1-9][0-9]{7,14}$'
  JOIN public.marketing_consents c ON c.business_id=m.business_id
    AND c.customer_id=m.customer_id AND c.whatsapp_opted_in
  WHERE m.business_id=v_campaign.business_id AND public.offer_audience_allows(v_campaign.offer_id,m.customer_id,v_campaign.channel)
  ON CONFLICT(campaign_id,customer_id) DO NOTHING;
 ELSE
  SELECT coalesce(price_cents,1),coalesce(currency,'MXN') INTO v_price,v_currency
   FROM public.business_marketing_rates WHERE business_id=v_campaign.business_id;
  v_price:=coalesce(v_price,1);v_currency:=coalesce(v_currency,'MXN');
  INSERT INTO public.marketing_deliveries(campaign_id,business_id,customer_id,price_cents,currency)
  SELECT p_campaign,v_campaign.business_id,m.customer_id,v_price,v_currency
  FROM public.loyalty_memberships m
  JOIN auth.users u ON u.id=m.customer_id AND u.email_confirmed_at IS NOT NULL
  JOIN public.marketing_consents c ON c.business_id=m.business_id
    AND c.customer_id=m.customer_id AND c.opted_in
  WHERE m.business_id=v_campaign.business_id AND public.offer_audience_allows(v_campaign.offer_id,m.customer_id,v_campaign.channel)
  ON CONFLICT(campaign_id,customer_id) DO NOTHING;
 END IF;
 GET DIAGNOSTICS v_count=ROW_COUNT;
 IF v_count=0 THEN RAISE EXCEPTION 'No hay destinatarios con consentimiento para este canal'; END IF;
 IF p_expected_cents IS NULL OR v_count::bigint*v_price<>p_expected_cents THEN
  RAISE EXCEPTION 'El presupuesto ha cambiado; vuelve a confirmarlo'; END IF;
 UPDATE public.marketing_campaigns SET status='queued',recipient_count=v_count,
 total_cents=v_count::bigint*v_price,currency=coalesce(v_currency,'MXN')
 WHERE id=p_campaign;
 RETURN v_count;
END $$;
CREATE OR REPLACE FUNCTION public.business_queue_push_campaign(p_campaign uuid,p_expected_total_cents bigint)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_c public.push_campaigns%rowtype;v_price integer;v_currency text;v_people integer;
BEGIN
 SELECT * INTO v_c FROM public.push_campaigns WHERE id=p_campaign FOR UPDATE;
 IF NOT FOUND OR NOT public.is_business_manager(v_c.business_id) THEN
  RAISE EXCEPTION 'No autorizado'; END IF;
 IF v_c.status<>'draft' THEN RAISE EXCEPTION 'La campaña ya está en proceso'; END IF;
 SELECT push_price_cents,currency INTO v_price,v_currency
 FROM public.business_marketing_rates WHERE business_id=v_c.business_id FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'La tarifa de notificaciones no está configurada'; END IF;
 INSERT INTO public.push_deliveries(campaign_id,subscription_id,customer_id,price_cents,currency)
 SELECT v_c.id,s.id,s.customer_id,v_price,v_currency
 FROM public.web_push_subscriptions s
 JOIN public.loyalty_memberships m ON m.customer_id=s.customer_id AND m.business_id=v_c.business_id
 JOIN public.marketing_consents c ON c.customer_id=s.customer_id AND c.business_id=v_c.business_id AND c.push_opted_in
 WHERE s.active AND public.offer_audience_allows((SELECT o.id FROM public.business_offers o WHERE o.push_campaign_id=v_c.id),s.customer_id,'push') ON CONFLICT DO NOTHING;
 SELECT count(DISTINCT customer_id)::integer INTO v_people
 FROM public.push_deliveries WHERE campaign_id=v_c.id;
 IF v_people=0 THEN RAISE EXCEPTION 'No hay clientes que hayan autorizado estas notificaciones'; END IF;
 IF p_expected_total_cents IS DISTINCT FROM v_people::bigint*v_price
 THEN RAISE EXCEPTION 'El importe ha cambiado. Revisa el presupuesto antes de enviarla'; END IF;
 UPDATE public.push_campaigns SET status='queued',recipient_count=v_people,
  total_cents=v_people::bigint*v_price,currency=v_currency WHERE id=v_c.id;
 RETURN v_people;
END $$;
ALTER FUNCTION public.confirm_offer_campaign(uuid,bigint) RENAME TO confirm_offer_campaign_legacy;
REVOKE ALL ON FUNCTION public.confirm_offer_campaign_legacy(uuid,bigint) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
CREATE FUNCTION public.confirm_offer_campaign(p_offer uuid,p_expected_total bigint,p_expected_hash text) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.business_offers%rowtype;cfg jsonb;quote jsonb;ch record;rate jsonb;total bigint:=0;amount bigint;n integer;unit integer;currency text;
BEGIN
 SELECT * INTO o FROM public.business_offers WHERE id=p_offer FOR UPDATE;
 IF NOT FOUND OR NOT coalesce(public.is_business_manager(o.business_id),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT config INTO cfg FROM public.offer_audience_settings WHERE offer_id=p_offer;
 IF NOT FOUND THEN RETURN public.confirm_offer_campaign_legacy(p_offer,p_expected_total); END IF;
 IF o.archived_at IS NOT NULL OR o.valid_until<CURRENT_DATE THEN RAISE EXCEPTION 'La campaña no está disponible'; END IF;
 IF EXISTS(SELECT 1 FROM public.offer_campaign_charges WHERE offer_id=p_offer) THEN RAISE EXCEPTION 'El envío ya está confirmado'; END IF;
 IF p_expected_hash IS NULL OR p_expected_hash !~ '^[a-f0-9]{32}$' THEN RAISE EXCEPTION 'Actualiza la audiencia antes de confirmar'; END IF;
 PERFORM 1 FROM public.business_marketing_rates WHERE business_id=o.business_id FOR SHARE;
 DELETE FROM public.offer_audience_members WHERE offer_id=p_offer;
 INSERT INTO public.offer_audience_members(offer_id,customer_id,email_ok,whatsapp_ok,push_ok)
 SELECT p_offer,t.customer_id,t.email_ok,t.whatsapp_ok,t.push_ok FROM public.campaign_audience_targets(o.business_id,cfg) t;
 quote:=public.campaign_audience_quote_internal(o.business_id,cfg,p_offer);
 IF quote->>'hash' IS DISTINCT FROM p_expected_hash THEN RAISE EXCEPTION 'La audiencia, los permisos o las tarifas han cambiado. Actualiza y confirma de nuevo.'; END IF;
 currency:=quote->>'currency';
 FOR ch IN SELECT c.id,c.channel,c.status FROM public.marketing_campaigns c WHERE c.offer_id=p_offer
 UNION ALL SELECT p.id,'push'::text,p.status FROM public.push_campaigns p WHERE p.id=o.push_campaign_id
 LOOP
  IF ch.status<>'draft' THEN RAISE EXCEPTION 'Campaña ya iniciada'; END IF;
  rate:=quote->'channels'->ch.channel;n:=(rate->>'recipients')::int;unit:=(rate->>'unit_price_cents')::int;amount:=(rate->>'total_cents')::bigint;
  IF n IS NULL OR n=0 OR unit IS NULL OR amount IS NULL THEN RAISE EXCEPTION 'No hay destinatarios o tarifa disponible para un canal'; END IF;
  total:=total+amount;
  IF ch.channel='push' THEN PERFORM public.business_queue_push_campaign(ch.id,amount);
  ELSE PERFORM public.queue_business_campaign(ch.id,amount); END IF;
  INSERT INTO public.offer_campaign_charges(offer_id,business_id,channel,campaign_id,recipients,unit_price_cents,amount_cents,currency)
  VALUES(p_offer,o.business_id,ch.channel,ch.id,n,unit,amount,currency);
 END LOOP;
 IF NOT EXISTS(SELECT 1 FROM public.offer_campaign_charges WHERE offer_id=p_offer) THEN RAISE EXCEPTION 'Selecciona al menos un canal'; END IF;
 IF p_expected_total IS DISTINCT FROM total THEN RAISE EXCEPTION 'El precio ha cambiado. Actualiza y confirma de nuevo.'; END IF;
 IF cfg->>'budget_cents' IS NOT NULL AND total>(cfg->>'budget_cents')::bigint THEN RAISE EXCEPTION 'La campaña supera su presupuesto máximo. Ajusta la audiencia.'; END IF;
 UPDATE public.offer_audience_settings SET confirmed_at=now(),confirmed_hash=p_expected_hash WHERE offer_id=p_offer;
 RETURN total;
END $$;
CREATE FUNCTION public.confirm_offer_campaign(p_offer uuid,p_expected_total bigint) RETURNS bigint
LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT public.confirm_offer_campaign(p_offer,p_expected_total,NULL::text)
$$;
REVOKE ALL ON FUNCTION public.campaign_audience_validate(jsonb),public.campaign_audience_rule(jsonb,jsonb),public.campaign_audience_targets(uuid,jsonb),public.campaign_audience_quote_internal(uuid,jsonb,uuid),public.offer_audience_allows(uuid,uuid,text) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
REVOKE ALL ON FUNCTION public.campaign_audience_preview(uuid,jsonb,uuid),public.save_offer_audience(uuid,jsonb),public.confirm_offer_campaign(uuid,bigint,text),public.confirm_offer_campaign(uuid,bigint) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.campaign_audience_preview(uuid,jsonb,uuid),public.save_offer_audience(uuid,jsonb),public.confirm_offer_campaign(uuid,bigint,text),public.confirm_offer_campaign(uuid,bigint) TO authenticated;

CREATE OR REPLACE FUNCTION public.claim_campaign_delivery(p_campaign uuid)
RETURNS TABLE(delivery_id uuid,email text,subject text,body_text text,business_name text,unsubscribe_token uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 LOOP
 SELECT d.id INTO v_id FROM public.marketing_deliveries d
 JOIN public.marketing_campaigns c ON c.id=d.campaign_id
 WHERE d.campaign_id=p_campaign AND c.channel='email' AND c.status IN ('queued','sending')
 AND (d.status='pending' OR (d.status='sending' AND d.reserved_at<now()-interval '10 minutes'))
 ORDER BY d.created_at,d.id LIMIT 1 FOR UPDATE OF d SKIP LOCKED;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.marketing_deliveries SET status='sending',reserved_at=now() WHERE id=v_id;
 UPDATE public.marketing_campaigns SET status='sending' WHERE id=p_campaign AND status='queued';
 IF NOT EXISTS(SELECT 1 FROM public.marketing_deliveries d
 JOIN public.loyalty_memberships m ON m.customer_id=d.customer_id AND m.business_id=d.business_id
 JOIN public.marketing_consents mc ON mc.customer_id=d.customer_id AND mc.business_id=d.business_id
 JOIN public.businesses b ON b.id=d.business_id AND b.active
 JOIN auth.users u ON u.id=d.customer_id AND u.email_confirmed_at IS NOT NULL
 WHERE d.id=v_id AND mc.opted_in AND u.email IS NOT NULL) THEN
  PERFORM public.finish_campaign_delivery(v_id,false); CONTINUE;
 END IF;
 RETURN QUERY SELECT d.id,u.email::text,c.subject,c.body_text,b.name,d.unsubscribe_token
 FROM public.marketing_deliveries d JOIN public.marketing_campaigns c ON c.id=d.campaign_id
 JOIN public.businesses b ON b.id=d.business_id JOIN auth.users u ON u.id=d.customer_id
 WHERE d.id=v_id;
 RETURN;
 END LOOP;
END $;

CREATE OR REPLACE FUNCTION public.claim_whatsapp_delivery(p_campaign uuid)
RETURNS TABLE(delivery_id uuid,phone text,body_text text,template_name text,template_language text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 LOOP
 SELECT d.id INTO v_id FROM public.marketing_deliveries d
 JOIN public.marketing_campaigns c ON c.id=d.campaign_id
 WHERE d.campaign_id=p_campaign AND c.channel='whatsapp' AND c.status IN ('queued','sending')
 AND (d.status='pending' OR (d.status='sending' AND d.reserved_at<now()-interval '10 minutes'))
 ORDER BY d.created_at,d.id LIMIT 1 FOR UPDATE OF d SKIP LOCKED;
 IF NOT FOUND THEN RETURN; END IF;
 UPDATE public.marketing_deliveries SET status='sending',reserved_at=now() WHERE id=v_id;
 UPDATE public.marketing_campaigns SET status='sending' WHERE id=p_campaign AND status='queued';
 IF NOT EXISTS(SELECT 1 FROM public.marketing_deliveries d
 JOIN public.loyalty_memberships m ON m.customer_id=d.customer_id AND m.business_id=d.business_id
 JOIN public.marketing_consents mc ON mc.customer_id=d.customer_id AND mc.business_id=d.business_id
 JOIN public.businesses b ON b.id=d.business_id AND b.active
 JOIN auth.users u ON u.id=d.customer_id AND u.email_confirmed_at IS NOT NULL
 WHERE d.id=v_id AND mc.whatsapp_opted_in AND coalesce(u.raw_user_meta_data->>'whatsapp','') ~ '^\+[1-9][0-9]{7,14},(u.raw_user_meta_data->>'whatsapp')::text,c.body_text,c.template_name,c.template_language
 FROM public.marketing_deliveries d JOIN public.marketing_campaigns c ON c.id=d.campaign_id
 JOIN auth.users u ON u.id=d.customer_id WHERE d.id=v_id;
 RETURN;
 END LOOP;
END $;) THEN
  PERFORM public.finish_campaign_delivery(v_id,false); CONTINUE;
 END IF;
 RETURN QUERY SELECT d.id,(u.raw_user_meta_data->>'whatsapp')::text,c.body_text,c.template_name,c.template_language
 FROM public.marketing_deliveries d JOIN public.marketing_campaigns c ON c.id=d.campaign_id
 JOIN auth.users u ON u.id=d.customer_id WHERE d.id=v_id;
END $$;
