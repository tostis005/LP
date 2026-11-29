-- Personal cards are never memberships, merchant records, or campaign participants.
CREATE TABLE public.customer_external_card (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 60),
 format text NOT NULL CHECK(format IN ('qrcode','ean13','ean8','upca','code128','code39','upce','itf','codabar','code93','datamatrix','azteccode','pdf417')),
 value text NOT NULL CHECK(octet_length(value) BETWEEN 1 AND 2048),
 color text NOT NULL DEFAULT '#315B50' CHECK(color ~ '^#[0-9A-Fa-f]{6}$'),
 customer_favorite boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_external_card_owner_idx ON public.customer_external_card(customer_id,created_at DESC);
ALTER TABLE public.customer_external_card ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.customer_external_card FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.customer_external_cards(p_action text,p_id uuid,p_name text,p_format text,p_value text,p_color text,p_favorite boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result_id uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_action='create' THEN
  PERFORM pg_advisory_xact_lock(hashtext(uid::text),7801);
  IF (SELECT count(*) FROM public.customer_external_card WHERE customer_id=uid)>=200 THEN RAISE EXCEPTION 'Máximo 200 tarjetas personales'; END IF;
  IF (p_format='ean13' AND p_value !~ '^[0-9]{13}$')
     OR (p_format='upca' AND p_value !~ '^[0-9]{12}$')
     OR (p_format IN ('ean8','upce') AND p_value !~ '^[0-9]{8}$') THEN
    RAISE EXCEPTION 'Código no compatible';
  END IF;
  IF p_format IN ('code128','code39','code93','itf','codabar') AND (length(p_value)>100 OR p_value !~ '^[ -~]+$') THEN RAISE EXCEPTION 'Código no compatible'; END IF;
  IF EXISTS(SELECT 1 FROM public.customer_external_card WHERE customer_id=uid AND format=p_format AND value=p_value AND lower(name)=lower(btrim(p_name))) THEN RAISE EXCEPTION 'Esta tarjeta ya está guardada'; END IF;
  INSERT INTO public.customer_external_card(customer_id,name,format,value,color,customer_favorite) VALUES(uid,btrim(p_name),p_format,p_value,p_color,coalesce(p_favorite,false)) RETURNING id INTO result_id;
 ELSIF p_action='update' THEN
  UPDATE public.customer_external_card SET name=coalesce(btrim(p_name),name),color=coalesce(p_color,color),customer_favorite=coalesce(p_favorite,customer_favorite) WHERE id=p_id AND customer_id=uid RETURNING id INTO result_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 ELSIF p_action='delete' THEN
  DELETE FROM public.customer_external_card WHERE id=p_id AND customer_id=uid RETURNING id INTO result_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no disponible' USING ERRCODE='42501'; END IF;
 ELSIF p_action IS DISTINCT FROM 'list' THEN RAISE EXCEPTION 'Acción no válida'; END IF;
 RETURN jsonb_build_object('id',result_id,'cards',coalesce((SELECT jsonb_agg(to_jsonb(t)-'customer_id' ORDER BY t.created_at DESC) FROM public.customer_external_card t WHERE t.customer_id=uid),'[]'::jsonb));
END $$;
REVOKE ALL ON FUNCTION public.customer_external_cards(text,uuid,text,text,text,text,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.customer_external_cards(text,uuid,text,text,text,text,boolean) TO authenticated;
