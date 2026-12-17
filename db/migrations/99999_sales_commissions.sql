-- Sales commissions: isolated from customer rewards and campaign billing.
CREATE TABLE public.sales_plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL CHECK(length(name) BETWEEN 2 AND 120),
 rules jsonb NOT NULL CHECK(jsonb_typeof(rules)='array' AND jsonb_array_length(rules)>0),
 active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.sales_people (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
 name text NOT NULL, email text NOT NULL, default_plan_id uuid REFERENCES public.sales_plans(id),
 active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.sales_assignments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL UNIQUE REFERENCES public.businesses(id) ON DELETE RESTRICT,
 seller_id uuid NOT NULL REFERENCES public.sales_people(user_id) ON DELETE RESTRICT,
 plan_name text NOT NULL, rules jsonb NOT NULL CHECK(jsonb_typeof(rules)='array'),
 start_month date NOT NULL CHECK(extract(day from start_month)=1),
 end_month date CHECK(end_month>=start_month AND extract(day from end_month)=1),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sales_assignments_seller_idx ON public.sales_assignments(seller_id);
CREATE TABLE public.sales_payouts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seller_id uuid NOT NULL REFERENCES public.sales_people(user_id),
 currency text NOT NULL CHECK(currency IN ('EUR','MXN','USD')), amount_cents bigint NOT NULL CHECK(amount_cents>0),
 paid_at date NOT NULL, reference text NOT NULL CHECK(length(reference)>0),
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(seller_id,currency,reference)
);
CREATE TABLE public.sales_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), assignment_id uuid NOT NULL REFERENCES public.sales_assignments(id),
 period date NOT NULL CHECK(extract(day from period)=1),
 currency text NOT NULL CHECK(currency IN ('EUR','MXN','USD')),
 received_cents bigint NOT NULL CHECK(received_cents>0),
 rate_bps integer NOT NULL CHECK(rate_bps BETWEEN 0 AND 10000),
 commission_cents bigint GENERATED ALWAYS AS (round(received_cents::numeric*rate_bps/10000)::bigint) STORED,
 received_at date NOT NULL, reference text NOT NULL CHECK(length(reference)>0),
 payout_id uuid REFERENCES public.sales_payouts(id), created_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(assignment_id,period)
);
CREATE INDEX sales_receipts_pending_idx ON public.sales_receipts(assignment_id,received_at) WHERE payout_id IS NULL;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['sales_plans','sales_people','sales_assignments','sales_receipts','sales_payouts'] LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('CREATE POLICY sales_admin ON public.%I FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin())',t);
  EXECUTE format('GRANT SELECT,INSERT,UPDATE ON public.%I TO authenticated',t);
 END LOOP;
END $$;
-- Provision or attach to the existing account, without resetting its password.
CREATE FUNCTION public.sales_provision(p_email text,p_name text,p_hash text,p_plan uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE uid uuid;
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT id INTO uid FROM auth.users WHERE lower(email)=p_email;
 IF uid IS NULL THEN
  INSERT INTO auth.users(email,password_hash,raw_user_meta_data)
   VALUES(p_email,p_hash,jsonb_build_object('full_name',p_name)) RETURNING id INTO uid;
 END IF;
 INSERT INTO public.sales_people(user_id,name,email,default_plan_id) VALUES(uid,p_name,p_email,p_plan);
 RETURN uid;
END $$;
-- Separate narrowly scoped read endpoints; sellers never get access to the admin tables.
CREATE FUNCTION public.sales_self() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
 SELECT coalesce((SELECT jsonb_build_object('seller',true,'active',s.active) FROM public.sales_people s WHERE s.user_id=auth.uid()),'{"seller":false,"active":false}'::jsonb)
$$;
CREATE FUNCTION public.sales_portfolio() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE result jsonb;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.sales_people WHERE user_id=auth.uid() AND active) THEN
  RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501';
 END IF;
 SELECT jsonb_build_object(
  'people', (SELECT jsonb_agg(to_jsonb(s)-'email'-'default_plan_id') FROM public.sales_people s WHERE s.user_id=auth.uid()),
  'assignments', coalesce((SELECT jsonb_agg(to_jsonb(a)||jsonb_build_object('business_name',b.name,'currency',b.currency,'monthly_cents',bb.agreed_monthly_cents,'business_active',b.active) ORDER BY a.start_month DESC) FROM public.sales_assignments a JOIN public.businesses b ON b.id=a.business_id LEFT JOIN public.business_billing bb ON bb.business_id=b.id WHERE a.seller_id=auth.uid()),'[]'::jsonb),
  'receipts', coalesce((SELECT jsonb_agg(to_jsonb(r)-'created_by'-'reference' ORDER BY r.period DESC) FROM public.sales_receipts r JOIN public.sales_assignments a ON a.id=r.assignment_id WHERE a.seller_id=auth.uid()),'[]'::jsonb),
  'payouts', coalesce((SELECT jsonb_agg(to_jsonb(p)-'created_by' ORDER BY p.paid_at DESC) FROM public.sales_payouts p WHERE p.seller_id=auth.uid()),'[]'::jsonb)
 ) INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.sales_provision(text,text,text,uuid),public.sales_self(),public.sales_portfolio() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.sales_provision(text,text,text,uuid),public.sales_self(),public.sales_portfolio() TO authenticated;
