-- Short, permanent card identifiers. 32 unambiguous symbols ^ 4 = 1,048,576 codes.
-- Keep the existing QR token and previously printed manual codes working.
CREATE SEQUENCE public.loyalty_manual_code_seq AS bigint MINVALUE 0 MAXVALUE 1048575 START WITH 0 NO CYCLE;
REVOKE ALL ON SEQUENCE public.loyalty_manual_code_seq FROM PUBLIC,anon,authenticated,lp_api;

CREATE FUNCTION public.allocate_short_manual_card_code() RETURNS text
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE
 alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 -- An odd multiplier permutes every value of the 20-bit sequence exactly once.
 n bigint := (nextval('public.loyalty_manual_code_seq'::regclass)*625437+417921)%1048576;
 code text := '';
BEGIN
 FOR i IN 1..4 LOOP
  code := substr(alphabet,(n%32)::integer+1,1)||code;
  n := n/32;
 END LOOP;
 RETURN code;
EXCEPTION WHEN SQLSTATE '2200H' THEN
 RAISE EXCEPTION 'Se han agotado los códigos cortos de tarjeta.';
END $$;
REVOKE ALL ON FUNCTION public.allocate_short_manual_card_code() FROM PUBLIC,anon,authenticated,lp_api;

ALTER TABLE public.loyalty_memberships ADD COLUMN legacy_manual_code text;
ALTER TABLE public.loyalty_memberships ALTER COLUMN manual_code DROP DEFAULT;
ALTER TABLE public.loyalty_memberships DROP CONSTRAINT loyalty_memberships_manual_code_format;
UPDATE public.loyalty_memberships SET legacy_manual_code=manual_code,manual_code=public.allocate_short_manual_card_code();
ALTER TABLE public.loyalty_memberships ADD CONSTRAINT loyalty_memberships_manual_code_format CHECK (manual_code ~ '^[A-HJ-NP-Z2-9]{4}$');
ALTER TABLE public.loyalty_memberships ADD CONSTRAINT loyalty_memberships_legacy_manual_code_format CHECK (legacy_manual_code IS NULL OR legacy_manual_code ~ '^[A-F0-9]{12}$');
ALTER TABLE public.loyalty_memberships ADD CONSTRAINT loyalty_memberships_legacy_manual_code_unique UNIQUE (legacy_manual_code);

CREATE FUNCTION public.assign_short_manual_card_code() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE existing_code text;
BEGIN
 -- Repeated enrollment attempts should not allocate another code.
 SELECT m.manual_code INTO existing_code FROM public.loyalty_memberships m
 WHERE m.business_id=NEW.business_id AND m.customer_id=NEW.customer_id;
 NEW.manual_code:=coalesce(existing_code,public.allocate_short_manual_card_code());
 NEW.legacy_manual_code:=NULL;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.assign_short_manual_card_code() FROM PUBLIC,anon,authenticated,lp_api;
CREATE TRIGGER assign_short_manual_card_code BEFORE INSERT ON public.loyalty_memberships
FOR EACH ROW EXECUTE FUNCTION public.assign_short_manual_card_code();

-- A short code identifies a membership, never authenticates a customer.
-- Limit manual lookup attempts per signed-in operator to discourage automated enumeration.
CREATE TABLE public.manual_card_lookup_limits(
 actor_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 minute_start timestamptz NOT NULL,
 attempts integer NOT NULL
);
REVOKE ALL ON TABLE public.manual_card_lookup_limits FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.allow_manual_card_lookup(p_actor uuid) RETURNS boolean
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE
 bucket timestamptz:=date_trunc('minute',clock_timestamp());
 used integer;
BEGIN
 IF p_actor IS NULL THEN RETURN false; END IF;
 INSERT INTO public.manual_card_lookup_limits AS l(actor_id,minute_start,attempts)
 VALUES(p_actor,bucket,1)
 ON CONFLICT(actor_id) DO UPDATE SET minute_start=bucket,
  attempts=CASE WHEN l.minute_start=bucket THEN l.attempts+1 ELSE 1 END
 WHERE l.minute_start<>bucket OR l.attempts<60
 RETURNING attempts INTO used;
 RETURN used IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.allow_manual_card_lookup(uuid) FROM PUBLIC,anon,authenticated,lp_api;

CREATE OR REPLACE FUNCTION public.staff_resolve_manual_card(p_code text) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE code text:=upper(regexp_replace(coalesce(p_code,''),'[[:space:]-]','','g'));
 resolved uuid;
BEGIN
 IF auth.uid() IS NULL OR code !~ '^([A-HJ-NP-Z2-9]{4}|[A-F0-9]{12})$' THEN RETURN NULL; END IF;
 IF NOT public.allow_manual_card_lookup(auth.uid()) THEN RAISE EXCEPTION 'Demasiadas búsquedas de tarjeta. Espera un minuto.'; END IF;
 SELECT m.card_token INTO resolved FROM public.loyalty_memberships m
 WHERE (m.manual_code=code OR m.legacy_manual_code=code)
 AND public.is_business_staff(m.business_id)
 AND EXISTS (SELECT 1 FROM public.staff_lookup_card(m.card_token));
 RETURN resolved;
END $$;
REVOKE ALL ON FUNCTION public.staff_resolve_manual_card(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_resolve_manual_card(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.business_find_manual_card(p_business uuid,p_code text) RETURNS uuid
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE code text:=upper(regexp_replace(coalesce(p_code,''),'[[:space:]-]','','g'));
 resolved uuid;
BEGIN
 IF auth.uid() IS NULL OR code !~ '^([A-HJ-NP-Z2-9]{4}|[A-F0-9]{12})$'
 OR NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RETURN NULL; END IF;
 IF NOT public.allow_manual_card_lookup(auth.uid()) THEN RAISE EXCEPTION 'Demasiadas búsquedas de tarjeta. Espera un minuto.'; END IF;
 SELECT m.customer_id INTO resolved FROM public.loyalty_memberships m
 WHERE m.business_id=p_business AND (m.manual_code=code OR m.legacy_manual_code=code)
 AND (public.is_business_manager(p_business) OR public.is_platform_admin());
 RETURN resolved;
END $$;
REVOKE ALL ON FUNCTION public.business_find_manual_card(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_find_manual_card(uuid,text) TO authenticated;
