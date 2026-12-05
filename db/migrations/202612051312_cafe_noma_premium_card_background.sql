-- Refresh only the internal Café Noma loyalty card background.
-- Keep the existing stamp, logo, colors, balances and all other merchant settings.
UPDATE public.businesses
SET card_background = '/brand/card-photos/cafe-noma-latte.webp'
WHERE slug = 'interno-cafe-noma'
  AND name = 'Café Noma';
