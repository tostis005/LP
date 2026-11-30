-- Restaurant-owned multilingual menu. One document per business, independent of loyalty balances.
CREATE TABLE public.business_menus(
 business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 document jsonb NOT NULL,
 version integer NOT NULL DEFAULT 1 CHECK(version>0),
 updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 CHECK(octet_length(document::text)<=750000)
);
ALTER TABLE public.business_menus ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.business_menus FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

CREATE FUNCTION public.is_business_menu_owner(p_business uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NOT NULL AND EXISTS(
  SELECT 1 FROM public.business_members m JOIN public.businesses b ON b.id=m.business_id
  WHERE m.business_id=p_business AND m.user_id=auth.uid() AND m.active AND m.role='owner' AND b.active
 )
$$;

CREATE FUNCTION public.validate_menu_translations(p_translations jsonb,p_languages text[],p_default text,p_dish boolean) RETURNS void
LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE tr record;
BEGIN
 IF jsonb_typeof(p_translations) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Traducciones inválidas'; END IF;
 IF nullif(trim(p_translations->p_default->>'name'),'') IS NULL THEN RAISE EXCEPTION 'Completa los nombres en el idioma principal'; END IF;
 FOR tr IN SELECT key,value FROM jsonb_each(p_translations) LOOP
  IF NOT tr.key=ANY(p_languages) OR jsonb_typeof(tr.value) IS DISTINCT FROM 'object'
   OR (tr.value - ARRAY['name','description'])<>'{}'::jsonb
   OR jsonb_typeof(tr.value->'name') IS DISTINCT FROM 'string'
   OR length(tr.value->>'name')>120
   OR (tr.value ? 'description' AND (jsonb_typeof(tr.value->'description') IS DISTINCT FROM 'string' OR length(tr.value->>'description')>1200))
   OR (NOT p_dish AND tr.value ? 'description') THEN RAISE EXCEPTION 'Revisa los textos de la carta'; END IF;
 END LOOP;
END $$;

CREATE FUNCTION public.validate_business_menu(p_business uuid,p_doc jsonb) RETURNS void
LANGUAGE plpgsql STABLE SET search_path=public AS $$
DECLARE langs text[]; base text; cat jsonb; dish jsonb; identifiers text[]:='{}'; n integer:=0; visible_count integer:=0; price numeric; image text;
BEGIN
 IF jsonb_typeof(p_doc) IS DISTINCT FROM 'object' OR (p_doc - ARRAY['languages','default_language','published','categories'])<>'{}'::jsonb
 OR jsonb_typeof(p_doc->'languages') IS DISTINCT FROM 'array' OR jsonb_typeof(p_doc->'published') IS DISTINCT FROM 'boolean'
 OR jsonb_typeof(p_doc->'default_language') IS DISTINCT FROM 'string' OR jsonb_typeof(p_doc->'categories') IS DISTINCT FROM 'array'
 OR octet_length(p_doc::text)>750000 THEN RAISE EXCEPTION 'Carta inválida o demasiado grande'; END IF;
 IF jsonb_array_length(p_doc->'languages') NOT BETWEEN 1 AND 12 OR jsonb_array_length(p_doc->'categories')>40 THEN RAISE EXCEPTION 'Máximo 12 idiomas y 40 categorías'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_doc->'languages') j WHERE jsonb_typeof(j)<>'string') THEN RAISE EXCEPTION 'Idioma inválido'; END IF;
 SELECT array_agg(value) INTO langs FROM jsonb_array_elements_text(p_doc->'languages');
 base:=p_doc->>'default_language';
 IF NOT base=ANY(langs) OR cardinality(langs)<>(SELECT count(DISTINCT l) FROM unnest(langs) l)
 OR EXISTS(SELECT 1 FROM unnest(langs) l WHERE l !~ '^[a-z]{2,3}(-[A-Z]{2})?$') THEN RAISE EXCEPTION 'Revisa los idiomas'; END IF;
 FOR cat IN SELECT value FROM jsonb_array_elements(p_doc->'categories') LOOP
  IF jsonb_typeof(cat) IS DISTINCT FROM 'object' OR (cat - ARRAY['id','translations','items'])<>'{}'::jsonb
   OR coalesce(cat->>'id','') !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
   OR (cat->>'id')=ANY(identifiers) OR jsonb_typeof(cat->'items') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Categoría inválida'; END IF;
  identifiers:=array_append(identifiers,cat->>'id');
  PERFORM public.validate_menu_translations(cat->'translations',langs,base,false);
  FOR dish IN SELECT value FROM jsonb_array_elements(cat->'items') LOOP
   n:=n+1; IF n>300 THEN RAISE EXCEPTION 'Máximo 300 platos por carta'; END IF;
   IF jsonb_typeof(dish) IS DISTINCT FROM 'object' OR (dish - ARRAY['id','translations','price_cents','image_url','available'])<>'{}'::jsonb
    OR coalesce(dish->>'id','') !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
    OR (dish->>'id')=ANY(identifiers) OR jsonb_typeof(dish->'available') IS DISTINCT FROM 'boolean'
    OR NOT (dish ? 'price_cents') OR NOT (dish ? 'image_url') THEN RAISE EXCEPTION 'Plato inválido'; END IF;
   identifiers:=array_append(identifiers,dish->>'id');
   IF dish->'available'='true'::jsonb THEN visible_count:=visible_count+1; END IF;
   PERFORM public.validate_menu_translations(dish->'translations',langs,base,true);
   IF dish->'price_cents'<>'null'::jsonb THEN
    IF jsonb_typeof(dish->'price_cents') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Precio inválido'; END IF;
    price:=(dish->>'price_cents')::numeric;
    IF price<0 OR price>1000000000 OR trunc(price)<>price THEN RAISE EXCEPTION 'Precio inválido'; END IF;
   END IF;
   IF dish->'image_url'<>'null'::jsonb THEN
    image:=dish->>'image_url';
    IF jsonb_typeof(dish->'image_url') IS DISTINCT FROM 'string' OR image !~ ('^/api/assets/business-assets/'||p_business::text||'/menu-[a-f0-9-]{36}\.(png|jpg|webp)$')
      OR NOT EXISTS(SELECT 1 FROM storage.objects s WHERE s.bucket_id='business-assets' AND s.name=substring(image from length('/api/assets/business-assets/')+1))
    THEN RAISE EXCEPTION 'La foto debe pertenecer a este negocio'; END IF;
   END IF;
  END LOOP;
 END LOOP;
 IF p_doc->'published'='true'::jsonb AND visible_count=0 THEN RAISE EXCEPTION 'Añade al menos un plato disponible antes de publicar'; END IF;
END $$;

CREATE FUNCTION public.owner_business_menu(p_business uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.business_menus%rowtype; cur text;
BEGIN
 IF NOT public.is_business_menu_owner(p_business) THEN RAISE EXCEPTION 'Solo el propietario puede editar la carta' USING ERRCODE='42501'; END IF;
 SELECT * INTO m FROM public.business_menus WHERE business_id=p_business;
 SELECT coalesce(b.currency,'MXN') INTO cur FROM public.businesses b WHERE b.id=p_business;
 RETURN jsonb_build_object('version',coalesce(m.version,0),'currency',cur,'document',coalesce(m.document,'{"languages":["es"],"default_language":"es","published":false,"categories":[]}'::jsonb));
END $$;

CREATE FUNCTION public.save_business_menu(p_business uuid,p_version integer,p_document jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE current_version integer; next_version integer;
BEGIN
 IF NOT public.is_business_menu_owner(p_business) THEN RAISE EXCEPTION 'Solo el propietario puede editar la carta' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.businesses WHERE id=p_business FOR UPDATE;
 PERFORM 1 FROM public.business_members WHERE business_id=p_business AND user_id=auth.uid() AND role='owner' AND active FOR SHARE;
 -- Recheck after serializing against concurrent business changes.
 IF NOT public.is_business_menu_owner(p_business) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT version INTO current_version FROM public.business_menus WHERE business_id=p_business FOR UPDATE;
 IF p_version IS DISTINCT FROM coalesce(current_version,0) THEN RAISE EXCEPTION 'La carta cambió en otro dispositivo. Recarga antes de guardar'; END IF;
 PERFORM public.validate_business_menu(p_business,p_document);
 next_version:=coalesce(current_version,0)+1;
 INSERT INTO public.business_menus(business_id,document,version,updated_by) VALUES(p_business,p_document,next_version,auth.uid())
 ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=EXCLUDED.version,updated_at=now(),updated_by=auth.uid();
 RETURN jsonb_build_object('version',next_version,'document',p_document);
END $$;

CREATE FUNCTION public.public_business_menu(p_slug text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('currency',coalesce(b.currency,'MXN'),'default_language',m.document->'default_language',
 'languages',m.document->'languages','categories',visible.categories)
 FROM public.businesses b JOIN public.business_menus m ON m.business_id=b.id
 CROSS JOIN LATERAL (
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',c.value->'id','translations',c.value->'translations','items',d.items) ORDER BY c.ord),'[]'::jsonb) AS categories
  FROM jsonb_array_elements(m.document->'categories') WITH ORDINALITY c(value,ord)
  CROSS JOIN LATERAL (
   SELECT coalesce(jsonb_agg(jsonb_build_object('id',i.value->'id','translations',i.value->'translations','price_cents',i.value->'price_cents','image_url',i.value->'image_url') ORDER BY i.ord),'[]'::jsonb) AS items
   FROM jsonb_array_elements(c.value->'items') WITH ORDINALITY i(value,ord) WHERE i.value->'available'='true'::jsonb
  ) d WHERE jsonb_array_length(d.items)>0
 ) visible
 WHERE b.slug=p_slug AND b.active AND EXISTS(SELECT 1 FROM public.loyalty_programs p WHERE p.business_id=b.id) AND m.document->'published'='true'::jsonb AND jsonb_array_length(visible.categories)>0
 LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.is_business_menu_owner(uuid),public.validate_menu_translations(jsonb,text[],text,boolean),public.validate_business_menu(uuid,jsonb) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
REVOKE ALL ON FUNCTION public.owner_business_menu(uuid),public.save_business_menu(uuid,integer,jsonb),public.public_business_menu(text) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.owner_business_menu(uuid),public.save_business_menu(uuid,integer,jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.public_business_menu(text) TO anon,authenticated;
