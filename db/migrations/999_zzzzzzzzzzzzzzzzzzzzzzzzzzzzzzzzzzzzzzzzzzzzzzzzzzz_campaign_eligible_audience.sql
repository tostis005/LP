-- Rank only reachable, consenting customers of the selected business. Keep existing queue and snapshot checks.
CREATE OR REPLACE FUNCTION public.campaign_audience_validate(p_config jsonb) RETURNS void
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
 IF p_config ? 'channels' THEN
  IF jsonb_typeof(p_config->'channels') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Canales de audiencia inválidos'; END IF;
  IF jsonb_array_length(p_config->'channels')>3 OR EXISTS(SELECT 1 FROM jsonb_array_elements_text(p_config->'channels') ch(value) WHERE value IS NULL OR value NOT IN ('email','whatsapp','push')) THEN RAISE EXCEPTION 'Canales de audiencia inválidos'; END IF;
 END IF;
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

CREATE OR REPLACE FUNCTION public.campaign_audience_targets(p_business uuid,p_config jsonb)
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
   'spend',coalesce(s.spend,0),'remaining',CASE WHEN p.type<>'cashback' AND p.reward_cost>0 THEN greatest(0,p.reward_cost-m.balance) END) AS data
  FROM public.loyalty_memberships m LEFT JOIN purchase_stats s ON s.membership_id=m.id
  LEFT JOIN public.loyalty_programs p ON p.business_id=m.business_id WHERE m.business_id=p_business
 ), permissions AS (
  SELECT x.uid,x.data,
   coalesce(c.opted_in,false) AND u.email_confirmed_at IS NOT NULL AS email_ok,
   coalesce(c.whatsapp_opted_in,false) AND u.email_confirmed_at IS NOT NULL AND coalesce(u.raw_user_meta_data->>'whatsapp','') ~ '^\+[1-9][0-9]{7,14}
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
 SELECT z.uid,e.email_ok,e.whatsapp_ok,e.push_ok FROM chosen z JOIN eligible e ON e.uid=z.uid;
END $$;

 AS whatsapp_ok,
   coalesce(c.push_opted_in,false) AND EXISTS(SELECT 1 FROM public.web_push_subscriptions w WHERE w.customer_id=x.uid AND w.active) AS push_ok
  FROM metrics x JOIN auth.users u ON u.id=x.uid
  LEFT JOIN public.marketing_consents c ON c.customer_id=x.uid AND c.business_id=p_business
 ), eligible AS (
  SELECT DISTINCT ON (p.uid) p.* FROM permissions p
  WHERE (p.email_ok AND (NOT (p_config ? 'channels') OR jsonb_array_length(p_config->'channels')=0 OR (p_config->'channels') ? 'email'))
     OR (p.whatsapp_ok AND (NOT (p_config ? 'channels') OR jsonb_array_length(p_config->'channels')=0 OR (p_config->'channels') ? 'whatsapp'))
     OR (p.push_ok AND (NOT (p_config ? 'channels') OR jsonb_array_length(p_config->'channels')=0 OR (p_config->'channels') ? 'push'))
  ORDER BY p.uid
 ), filtered AS (
  SELECT x.uid,(x.data->>(p_config#>>'{rank,metric}'))::numeric AS score FROM eligible x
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

CREATE OR REPLACE FUNCTION public.campaign_audience_preview(p_business uuid,p_config jsonb,p_offer uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE cfg jsonb:=p_config; base jsonb; all_channels jsonb;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_offer IS NOT NULL THEN
  IF NOT EXISTS(SELECT 1 FROM public.business_offers o WHERE o.id=p_offer AND o.business_id=p_business AND o.archived_at IS NULL) THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
  SELECT s.config INTO cfg FROM public.offer_audience_settings s WHERE s.offer_id=p_offer;
 END IF;
 cfg:=coalesce(cfg,'{"match":"all","rules":[],"rank":null,"budget_cents":null}'::jsonb);
 PERFORM public.campaign_audience_validate(cfg);
 base:=public.campaign_audience_quote_internal(p_business,cfg||'{"rules":[],"rank":null}'::jsonb,NULL);
 all_channels:=public.campaign_audience_quote_internal(p_business,(cfg-'channels')||'{"rules":[],"rank":null}'::jsonb,NULL);
 RETURN public.campaign_audience_quote_internal(p_business,cfg,NULL)||jsonb_build_object('config',cfg,'eligible_base',base->'audience','base_channels',jsonb_build_object('email',all_channels#>'{channels,email,recipients}','whatsapp',all_channels#>'{channels,whatsapp,recipients}','push',all_channels#>'{channels,push,recipients}'));
END $$;

