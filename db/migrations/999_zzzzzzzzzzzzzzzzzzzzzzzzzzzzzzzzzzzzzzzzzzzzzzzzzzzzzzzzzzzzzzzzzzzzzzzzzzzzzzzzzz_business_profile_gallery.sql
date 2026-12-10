-- Gallery metadata uses the existing versioned, permission-checked profile document.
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
 IF jsonb_typeof(p_doc) IS DISTINCT FROM 'object' OR (p_doc-ARRAY['links','wifi','gallery'])<>'{}'::jsonb OR jsonb_typeof(p_doc->'links') IS DISTINCT FROM 'array' OR octet_length(p_doc::text)>60000 THEN RAISE EXCEPTION 'Configuración inválida'; END IF;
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
 IF p_doc ? 'gallery' THEN
  IF jsonb_typeof(p_doc->'gallery') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Galería inválida'; END IF;
  IF jsonb_array_length(p_doc->'gallery')>12 THEN RAISE EXCEPTION 'Máximo 12 fotos'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(p_doc->'gallery') LOOP
   IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR (item-ARRAY['url','alt'])<>'{}'::jsonb
    OR jsonb_typeof(item->'url') IS DISTINCT FROM 'string' OR jsonb_typeof(item->'alt') IS DISTINCT FROM 'string'
    OR length(item->>'alt')>120 OR (item->>'url') !~ ('^/api/assets/business-assets/'||p_business::text||'/gallery-[a-f0-9-]{36}[.](png|jpg|jpeg|webp)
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
 'gallery',coalesce(e.document->'gallery','[]'::jsonb),
 'wifi',CASE WHEN e.document->'wifi'->>'enabled'='true' THEN jsonb_build_object('ssid',e.document->'wifi'->>'ssid','access',e.document->'wifi'->>'access') ELSE NULL END)
 FROM public.business_profile_extras e JOIN public.businesses b ON b.id=e.business_id
 WHERE b.slug=p_slug AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs lp WHERE lp.business_id=b.id)
$$;

)
    THEN RAISE EXCEPTION 'Foto inválida'; END IF;
  END LOOP;
 END IF;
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

