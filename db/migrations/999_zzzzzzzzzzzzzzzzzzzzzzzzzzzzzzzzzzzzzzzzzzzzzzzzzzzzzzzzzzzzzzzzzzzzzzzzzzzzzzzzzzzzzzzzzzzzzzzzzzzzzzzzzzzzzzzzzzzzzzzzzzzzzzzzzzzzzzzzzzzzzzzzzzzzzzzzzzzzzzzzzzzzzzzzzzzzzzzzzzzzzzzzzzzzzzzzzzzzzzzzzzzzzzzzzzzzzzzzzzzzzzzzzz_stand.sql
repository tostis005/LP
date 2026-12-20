-- Asociar una sola vez el QR/NFC impreso de demostración a Arturo's.
-- El QR conserva su URL permanente y sigue siendo reasignable desde Administración.
-- La migración se ejecuta después de las que crean y configuran esta tarjeta.
UPDATE public.physical_stands AS s
SET business_id = b.id, updated_at = now()
FROM public.businesses AS b
WHERE s.code = '7K4M2D'
  AND b.slug = 'showcase-arturos'
  AND b.active AND b.public_listing
  AND EXISTS (
    SELECT 1 FROM public.loyalty_programs AS p WHERE p.business_id = b.id
  )
  AND s.business_id IS DISTINCT FROM b.id;
