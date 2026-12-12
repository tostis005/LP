-- Arturos: brand assets from its official websites, for the existing shared catalogue card only.
-- The catalogue reward is a demonstration; no purchases, receipts or commercial rewards are issued.
DO $arturos_brand$
DECLARE
  bid uuid;
  uid uuid;
  matches integer;
BEGIN
  SELECT b.id INTO bid
  FROM public.businesses b
  JOIN public.loyalty_programs p ON p.business_id=b.id
  WHERE b.slug='showcase-arturos' AND b.shared_locations AND p.type='stamps'
    AND NOT EXISTS (SELECT 1 FROM public.business_members bm WHERE bm.business_id=b.id AND bm.active);
  IF bid IS NULL THEN
    RAISE NOTICE 'Arturos catalogue-only business not found; no changes made';
    RETURN;
  END IF;

  UPDATE public.businesses
  SET logo_url='https://www.arturos.com/Assets/logo-arturos-hero.webp',
      stamp_image_url='https://www.arturos.com.ve/Assets/LOGO_06%202.webp'
  WHERE id=bid;

  -- Resolve the explicitly requested account only; never choose between multiple matches.
  SELECT count(*) INTO matches FROM auth.users u
  WHERE lower(split_part(u.email,'@',1))='tostis005'
     OR lower(trim(coalesce(u.raw_user_meta_data->>'username','')))='tostis005'
     OR lower(trim(coalesce(u.raw_user_meta_data->>'full_name','')))='tostis005';
  IF matches<>1 THEN
    RAISE NOTICE 'Arturos demo stamps skipped: account identifier not unique or not found';
    RETURN;
  END IF;
  SELECT u.id INTO uid FROM auth.users u
  WHERE lower(split_part(u.email,'@',1))='tostis005'
     OR lower(trim(coalesce(u.raw_user_meta_data->>'username','')))='tostis005'
     OR lower(trim(coalesce(u.raw_user_meta_data->>'full_name','')))='tostis005';

  -- Seed the requested demo progress, using the same membership model as the demo seed.
  -- Existing balances above three are preserved. Re-running cannot add another three.
  INSERT INTO public.loyalty_memberships AS m (business_id,customer_id,balance,total_earned)
  VALUES (bid,uid,3,3)
  ON CONFLICT (business_id,customer_id) DO UPDATE
    SET total_earned=m.total_earned+GREATEST(0,3-m.balance),
        balance=GREATEST(m.balance,3)
    WHERE m.balance<3;
  RAISE NOTICE 'Arturos demo membership progress set to at least three stamps';
END $arturos_brand$;
