-- Saved catalogue cards belong to the customer, independently of merchant-operated loyalty memberships.
-- No spendable balances, vouchers or redemption QR codes are created here.
CREATE TABLE IF NOT EXISTS public.customer_catalog_cards (
 customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 catalog_id text NOT NULL CHECK (catalog_id ~ '^showcase-(tijuana|caracas)-[a-z0-9][a-z0-9-]{0,150}$'),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(customer_id,catalog_id)
);
ALTER TABLE public.customer_catalog_cards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS catalog_cards_owner ON public.customer_catalog_cards;
CREATE POLICY catalog_cards_owner ON public.customer_catalog_cards FOR ALL TO authenticated
 USING (customer_id=auth.uid()) WITH CHECK (customer_id=auth.uid());
REVOKE ALL ON public.customer_catalog_cards FROM PUBLIC,anon;
GRANT SELECT,INSERT,DELETE ON public.customer_catalog_cards TO authenticated;
