-- Convert only the existing shared Arturo's demo card to the tiered point programme.
-- The original menu, location aliases, branding, membership IDs and card tokens are preserved.
-- Proposed/demo rewards, not an officially authorized Arturo's commercial offer.
-- USD prices are stored in cents. Earn 10 points per USD and round reward prices
-- up to the shared tiers below (roughly 7–10% of spend back in menu value).
-- Historical demonstration stamps become 100 points per stamp, as for El Pollo Loco.
DO $arturos_points$
DECLARE
 bid uuid;
 minimum_cost integer;
BEGIN
 SELECT b.id INTO bid
 FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id
 WHERE b.slug='showcase-arturos' AND b.shared_locations AND b.currency='USD' AND p.type='stamps';
 IF bid IS NULL THEN RETURN; END IF;

 UPDATE public.stamp_milestone_rules SET active=false WHERE business_id=bid AND active;
 UPDATE public.reward_vouchers SET status='cancelled' WHERE business_id=bid AND status='issued';
 UPDATE public.reward_options SET active=false WHERE business_id=bid AND active;

 -- Build one reward per available, priced product using the existing canonical menu.
 -- Never duplicate the menu or its reference imagery/price data.
 WITH menu_items AS (
  SELECT i.item#>>'{translations,es,name}' AS label,
         (i.item->>'price_cents')::integer AS retail,
         nullif(i.item->>'image_url','') AS image_url,
         c.category_pos,i.item_pos
  FROM public.business_menus bm
  CROSS JOIN LATERAL jsonb_array_elements(bm.document->'categories') WITH ORDINALITY c(category,category_pos)
  CROSS JOIN LATERAL jsonb_array_elements(c.category->'items') WITH ORDINALITY i(item,item_pos)
  WHERE bm.business_id=bid AND coalesce((i.item->>'available')::boolean,true)
    AND nullif(i.item#>>'{translations,es,name}','') IS NOT NULL
    AND (i.item->>'price_cents')::integer>0
 ), priced AS (
  SELECT *,CASE
   WHEN retail<=200 THEN 200
   WHEN retail<=300 THEN 300
   WHEN retail<=450 THEN 450
   WHEN retail<=600 THEN 600
   WHEN retail<=900 THEN 900
   WHEN retail<=1300 THEN 1300
   WHEN retail<=2000 THEN 2000
   WHEN retail<=3000 THEN 3000
   ELSE (ceil(retail::numeric/100)*100)::integer END AS points
  FROM menu_items
 )
 INSERT INTO public.reward_options(business_id,label,retail_cents,cost_cents,active,position,points_cost,image_url)
 SELECT bid,label,retail,NULL,true,(row_number() OVER (ORDER BY points,category_pos,item_pos))::integer,points,image_url
 FROM priced;

 SELECT min(points_cost) INTO minimum_cost FROM public.reward_options WHERE business_id=bid AND active;
 IF minimum_cost IS NULL THEN RAISE EXCEPTION 'Arturos: no priced menu products found for rewards'; END IF;

 -- Use the existing guarded demo conversion path; other businesses remain untouched.
 ALTER TABLE public.loyalty_programs DISABLE TRIGGER program_type_guard;
 UPDATE public.loyalty_programs SET type='points',points_per_euro=10,reward_cost=minimum_cost,
  reward_label=format('Elige tu premio desde %s puntos',minimum_cost),require_purchase_amount=true
 WHERE business_id=bid;
 ALTER TABLE public.loyalty_programs ENABLE TRIGGER program_type_guard;

 UPDATE public.loyalty_transactions SET amount_delta=amount_delta*100 WHERE business_id=bid;
 UPDATE public.loyalty_memberships SET balance=balance*100,total_earned=total_earned*100 WHERE business_id=bid;
END $arturos_points$;
