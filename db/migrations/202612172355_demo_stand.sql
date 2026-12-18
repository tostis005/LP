-- QR permanente de los soportes físicos. El destino es una referencia mutable
-- al negocio, no una URL libre: se resuelve su slug vigente en cada lectura.
CREATE TABLE IF NOT EXISTS public.physical_stands (
 code text PRIMARY KEY CHECK (code ~ '^[A-Z0-9]{6}$'),
 business_id uuid REFERENCES public.businesses(id) ON DELETE SET NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.physical_stands(code) VALUES ('7K4M2D')
ON CONFLICT (code) DO NOTHING;

ALTER TABLE public.physical_stands ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.physical_stands FROM PUBLIC,anon,authenticated;
GRANT SELECT, UPDATE(business_id,updated_at) ON public.physical_stands TO authenticated;
CREATE POLICY physical_stands_admin_read ON public.physical_stands
 FOR SELECT TO authenticated USING (public.is_platform_admin());
CREATE POLICY physical_stands_admin_update ON public.physical_stands
 FOR UPDATE TO authenticated USING (public.is_platform_admin())
 WITH CHECK (public.is_platform_admin());

-- Solo se devuelve el slug público, nunca el inventario ni datos privados.
CREATE OR REPLACE FUNCTION public.resolve_physical_stand(p_code text)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $$
 SELECT b.slug
 FROM public.physical_stands s
 JOIN public.businesses b ON b.id=s.business_id
 WHERE s.code=p_code AND b.active AND b.public_listing
 AND EXISTS (SELECT 1 FROM public.loyalty_programs p WHERE p.business_id=b.id)
 LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.resolve_physical_stand(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_physical_stand(text) TO anon,authenticated;
