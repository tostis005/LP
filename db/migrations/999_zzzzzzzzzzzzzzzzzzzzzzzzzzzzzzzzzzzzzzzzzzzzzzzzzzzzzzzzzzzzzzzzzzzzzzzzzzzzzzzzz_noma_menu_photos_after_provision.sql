-- Attach original generated photographs to the existing internal Café Noma example.
-- Keep every existing merchant photo, menu item, translation, price and publication setting.
-- Use the ordinary business-owned asset namespace and validation; never loosen upload permissions.
CREATE FUNCTION public.attach_noma_demo_menu_photos() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b record; cat record; dish record; photo_id text; asset_name text; doc jsonb; changed boolean;
BEGIN
 FOR b IN
  SELECT m.business_id,m.document FROM public.business_menus m
  JOIN public.businesses x ON x.id=m.business_id
  WHERE x.active AND (
    x.slug='interno-cafe-noma'
    OR (x.slug IN ('cafe-noma','cafe-norma') AND regexp_replace(translate(lower(x.name),'éèêë','eeee'),'[^a-z0-9]','','g') IN ('cafenoma','cafenorma')
        AND EXISTS(SELECT 1 FROM jsonb_array_elements(m.document->'categories') c WHERE c->>'id' IN ('ca9e0000-0000-4000-8000-000000000001','ca9e0001-0000-4000-8000-000000000001')))
  )
  FOR UPDATE OF m
 LOOP
  doc:=b.document; changed:=false;
  FOR cat IN SELECT value,ord FROM jsonb_array_elements(b.document->'categories') WITH ORDINALITY AS c(value,ord) LOOP
   FOR dish IN SELECT value,ord FROM jsonb_array_elements(cat.value->'items') WITH ORDINALITY AS i(value,ord) LOOP
    IF dish.value->>'image_url' IS NOT NULL THEN CONTINUE; END IF;
    SELECT v.photo INTO photo_id FROM (VALUES
    ('espresso', '01'),
    ('americano', '02'),
    ('cappuccino', '03'),
    ('latte de vainilla', '04'),
    ('flat white', '05'),
    ('mocha', '06'),
    ('americano helado', '07'),
    ('cold brew', '08'),
    ('latte helado', '09'),
    ('matcha helado', '10'),
    ('limonada de frutos rojos', '11'),
    ('tostada de aguacate', '12'),
    ('chilaquiles verdes', '13'),
    ('huevos revueltos noma', '14'),
    ('bowl de yogur y granola', '15'),
    ('croissant de jamón y queso', '16'),
    ('sándwich de pollo al pesto', '17'),
    ('ensalada mediterránea', '18'),
    ('croissant de mantequilla', '19'),
    ('galleta de chocolate', '20'),
    ('tarta de queso', '21'),
    ('panqué de limón', '22')
    ) AS v(name,photo) WHERE v.name=lower(trim(dish.value->'translations'->'es'->>'name'));
    IF NOT FOUND THEN CONTINUE; END IF;
    asset_name:='menu-f97ca001-5de0-4b8a-8ca1-0000000000'||photo_id||'.webp';
    INSERT INTO storage.objects(bucket_id,name) VALUES('business-assets',b.business_id::text||'/'||asset_name) ON CONFLICT(bucket_id,name) DO NOTHING;
    doc:=jsonb_set(doc,ARRAY['categories',(cat.ord-1)::text,'items',(dish.ord-1)::text,'image_url'],
     to_jsonb('/api/assets/business-assets/'||b.business_id::text||'/'||asset_name));
    changed:=true;
   END LOOP;
  END LOOP;
  IF changed THEN
   PERFORM public.validate_business_menu(b.business_id,doc);
   UPDATE public.business_menus SET document=doc,version=version+1,updated_at=now() WHERE business_id=b.business_id;
  END IF;
 END LOOP;
END $$;

REVOKE ALL ON FUNCTION public.attach_noma_demo_menu_photos() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
SELECT public.attach_noma_demo_menu_photos();
