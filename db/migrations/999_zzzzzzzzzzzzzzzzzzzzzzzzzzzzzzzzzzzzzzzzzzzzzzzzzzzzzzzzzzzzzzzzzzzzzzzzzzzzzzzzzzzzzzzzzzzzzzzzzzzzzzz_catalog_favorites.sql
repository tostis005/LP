ALTER TABLE public.customer_catalog_cards ADD COLUMN IF NOT EXISTS customer_favorite boolean NOT NULL DEFAULT false;
GRANT UPDATE (customer_favorite) ON public.customer_catalog_cards TO authenticated;
