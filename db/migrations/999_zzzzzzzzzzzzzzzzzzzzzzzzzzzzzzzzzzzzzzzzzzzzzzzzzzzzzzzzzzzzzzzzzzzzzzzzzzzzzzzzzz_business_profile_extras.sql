-- Public profile links, guest WiFi and anonymous daily interaction totals.
CREATE TABLE IF NOT EXISTS public.business_profile_extras (
 business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 document jsonb NOT NULL,
 version integer NOT NULL DEFAULT 1,
 CHECK(octet_length(document::text)<=60000)
);
CREATE TABLE IF NOT EXISTS public.business_profile_daily (
 business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
 day date NOT NULL, event text NOT NULL, label text NOT NULL, hits bigint NOT NULL DEFAULT 1,
 PRIMARY KEY(business_id,day,event)
);
ALTER TABLE public.business_profile_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profile_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.business_profile_extras,public.business_profile_daily FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

CREATE OR REPLACE FUNCTION public.profile_extras_read(p_business uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE cfg public.business_profile_extras%rowtype;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO cfg FROM public.business_profile_extras WHERE business_id=p_business;
 RETURN jsonb_build_object('document',cfg.document,'version',coalesce(cfg.version,0));
END $$;

CREATE OR REPLACE FUNCTION public.profile_extras_save(p_business uuid,p_version integer,p_doc jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE v integer; item jsonb; w jsonb; ids text[]:=ARRAY[]::text[];
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.businesses WHERE id=p_business FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Negocio inválido'; END IF;
 IF NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT version INTO v FROM public.business_profile_extras WHERE business_id=p_business;
 IF p_version IS DISTINCT FROM coalesce(v,0) THEN RAISE EXCEPTION 'La configuración ha cambiado. Recarga antes de guardar.'; END IF;
 IF jsonb_typeof(p_doc) IS DISTINCT FROM 'object' OR (p_doc-ARRAY['links','wifi'])<>'{}'::jsonb OR jsonb_typeof(p_doc->'links') IS DISTINCT FROM 'array' OR octet_length(p_doc::text)>60000 THEN RAISE EXCEPTION 'Configuración inválida'; END IF;
 IF jsonb_array_length(p_doc->'links')>20 THEN RAISE EXCEPTION 'Máximo 20 enlaces'; END IF;
 FOR item IN SELECT value FROM jsonb_array_elements(p_doc->'links') LOOP
  IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR (item-ARRAY['id','type','label','url','visible'])<>'{}'::jsonb
   OR jsonb_typeof(item->'id') IS DISTINCT FROM 'string' OR coalesce(item->>'id','') !~ '^[a-f0-9-]{36}$' OR (item->>'id')=ANY(ids)
   OR coalesce(item->>'type','') NOT IN ('review','maps','instagram','facebook','tiktok','whatsapp','web','booking','orders','custom')
   OR jsonb_typeof(item->'label') IS DISTINCT FROM 'string' OR length(trim(item->>'label')) NOT BETWEEN 1 AND 100
   OR jsonb_typeof(item->'url') IS DISTINCT FROM 'string' OR length(item->>'url')>2000 OR (item->>'url') !~ '^https?://[^[:space:]]+$'
   OR jsonb_typeof(item->'visible') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'Enlace inválido'; END IF;
  ids:=array_append(ids,item->>'id');
 END LOOP;
 w:=p_doc->'wifi';
 IF jsonb_typeof(w) IS DISTINCT FROM 'object' OR (w-ARRAY['enabled','ssid','password','access'])<>'{}'::jsonb
  OR jsonb_typeof(w->'enabled') IS DISTINCT FROM 'boolean' OR jsonb_typeof(w->'ssid') IS DISTINCT FROM 'string' OR jsonb_typeof(w->'password') IS DISTINCT FROM 'string'
  OR length(w->>'ssid')>32 OR length(w->>'password')>64 OR coalesce(w->>'access','') NOT IN ('public','nearby','member','recent')
  OR ((w->>'enabled')::boolean AND (length(trim(w->>'ssid'))=0 OR length(w->>'password') NOT BETWEEN 8 AND 64)) THEN RAISE EXCEPTION 'Configuración WiFi inválida'; END IF;
 IF (w->>'enabled')::boolean AND w->>'access'='nearby' AND NOT EXISTS(SELECT 1 FROM public.business_locations WHERE business_id=p_business AND visible) THEN RAISE EXCEPTION 'Configura una ubicación visible antes de activar la WiFi por proximidad'; END IF;
 INSERT INTO public.business_profile_extras(business_id,document,version) VALUES(p_business,p_doc,coalesce(v,0)+1)
 ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=EXCLUDED.version;
 RETURN public.profile_extras_read(p_business);
END $$;

CREATE OR REPLACE FUNCTION public.profile_extras_public(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT jsonb_build_object('links',coalesce((SELECT jsonb_agg(x ORDER BY ord) FROM jsonb_array_elements(e.document->'links') WITH ORDINALITY AS j(x,ord) WHERE x->>'visible'='true'),'[]'::jsonb),
 'wifi',CASE WHEN e.document->'wifi'->>'enabled'='true' THEN jsonb_build_object('ssid',e.document->'wifi'->>'ssid','access',e.document->'wifi'->>'access') ELSE NULL END)
 FROM public.business_profile_extras e JOIN public.businesses b ON b.id=e.business_id
 WHERE b.slug=p_slug AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs lp WHERE lp.business_id=b.id)
$$;

CREATE OR REPLACE FUNCTION public.profile_wifi_access(p_slug text,p_lat double precision,p_lng double precision,p_accuracy double precision) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE bid uuid; w jsonb; mode text; allowed boolean:=false;
BEGIN
 SELECT b.id,e.document->'wifi' INTO bid,w FROM public.business_profile_extras e JOIN public.businesses b ON b.id=e.business_id
 WHERE b.slug=p_slug AND b.active AND e.document->'wifi'->>'enabled'='true' AND EXISTS(SELECT 1 FROM public.loyalty_programs lp WHERE lp.business_id=b.id);
 IF bid IS NULL THEN RETURN NULL; END IF;
 mode:=w->>'access';
 IF mode='public' THEN allowed:=true;
 ELSIF mode='nearby' THEN
  -- Browser coordinates are user-provided, not proof of presence.
  IF p_lat BETWEEN -90 AND 90 AND p_lng BETWEEN -180 AND 180 AND p_accuracy BETWEEN 0 AND 50 THEN
   SELECT EXISTS(SELECT 1 FROM public.business_locations l WHERE l.business_id=bid AND l.visible
    AND 6371000*2*asin(sqrt(least(1.0,power(sin(radians(l.lat-p_lat)/2),2)+cos(radians(p_lat))*cos(radians(l.lat))*power(sin(radians(l.lng-p_lng)/2),2))))<=50) INTO allowed;
  END IF;
 ELSIF mode IN ('member','recent') AND auth.uid() IS NOT NULL THEN
  SELECT EXISTS(SELECT 1 FROM public.loyalty_memberships m WHERE m.business_id=bid AND m.customer_id=auth.uid() AND NOT coalesce(m.customer_hidden,false)
   AND (mode='member' OR EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.membership_id=m.id AND t.business_id=bid AND t.kind='earn' AND t.amount_delta>0 AND t.employee_id IS NOT NULL AND t.reversal_of IS NULL
    AND coalesce(t.captured_at,t.created_at) BETWEEN now()-interval '4 hours' AND now() AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)))) INTO allowed;
 END IF;
 IF NOT allowed THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('ssid',w->>'ssid','password',w->>'password');
END $$;

CREATE OR REPLACE FUNCTION public.profile_track(p_slug text,p_event text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE bid uuid; label_value text; doc jsonb;
BEGIN
 SELECT b.id,e.document INTO bid,doc FROM public.businesses b LEFT JOIN public.business_profile_extras e ON e.business_id=b.id WHERE b.slug=p_slug AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs lp WHERE lp.business_id=b.id);
 IF bid IS NULL THEN RETURN; END IF;
 label_value:=CASE p_event WHEN 'view' THEN 'Visitas a la ficha' WHEN 'menu' THEN 'Carta y menú' WHEN 'hours' THEN 'Horario' WHEN 'location' THEN 'Ubicación' WHEN 'wifi' THEN 'Consultas WiFi' WHEN 'wifi_copy' THEN 'Copias de contraseña' ELSE NULL END;
 IF p_event LIKE 'link:%' THEN SELECT x->>'label' INTO label_value FROM jsonb_array_elements(doc->'links') x WHERE x->>'visible'='true' AND x->>'id'=substring(p_event from 6); END IF;
 IF label_value IS NULL OR (p_event IN ('wifi','wifi_copy') AND coalesce(doc->'wifi'->>'enabled','false')<>'true') THEN RETURN; END IF;
 INSERT INTO public.business_profile_daily(business_id,day,event,label,hits) VALUES(bid,(now() AT TIME ZONE 'UTC')::date,p_event,label_value,1)
 ON CONFLICT(business_id,day,event) DO UPDATE SET hits=business_profile_daily.hits+1,label=EXCLUDED.label;
END $$;

CREATE OR REPLACE FUNCTION public.profile_stats(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days NOT IN (7,30,90) OR p_days IS NULL THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 RETURN jsonb_build_object('totals',coalesce((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.hits DESC) FROM (SELECT event,max(label) AS label,sum(hits)::bigint AS hits FROM public.business_profile_daily WHERE business_id=p_business AND day>=(now() AT TIME ZONE 'UTC')::date-p_days+1 GROUP BY event) t),'[]'::jsonb),
 'daily',coalesce((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.day) FROM (SELECT day,coalesce(sum(hits) FILTER(WHERE event='view'),0)::bigint AS views,coalesce(sum(hits) FILTER(WHERE event LIKE 'link:%'),0)::bigint AS clicks FROM public.business_profile_daily WHERE business_id=p_business AND day>=(now() AT TIME ZONE 'UTC')::date-p_days+1 GROUP BY day) d),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.profile_extras_read(uuid),public.profile_extras_save(uuid,integer,jsonb),public.profile_extras_public(text),public.profile_wifi_access(text,double precision,double precision,double precision),public.profile_track(text,text),public.profile_stats(uuid,integer) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.profile_extras_read(uuid),public.profile_extras_save(uuid,integer,jsonb),public.profile_stats(uuid,integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.profile_extras_public(text),public.profile_wifi_access(text,double precision,double precision,double precision),public.profile_track(text,text) TO anon,authenticated;
