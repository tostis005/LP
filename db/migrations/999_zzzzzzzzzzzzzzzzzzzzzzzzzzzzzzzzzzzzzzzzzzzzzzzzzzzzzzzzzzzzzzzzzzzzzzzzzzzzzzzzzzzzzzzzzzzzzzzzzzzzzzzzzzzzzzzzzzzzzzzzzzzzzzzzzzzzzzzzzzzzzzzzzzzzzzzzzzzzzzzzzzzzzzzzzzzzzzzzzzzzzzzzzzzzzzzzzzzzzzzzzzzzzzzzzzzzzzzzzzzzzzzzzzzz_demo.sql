-- One-time setup of the two showcase cards. Existing balances and transactions stay intact.
DO $demo$
DECLARE bid uuid; cfg jsonb;
BEGIN
 SELECT b.id INTO bid FROM public.businesses b
 WHERE b.currency='MXN' AND (b.slug='showcase-el-pollo-loco' OR EXISTS
 (SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=b.id AND a.alias='showcase-el-pollo-loco'));
 IF bid IS NOT NULL THEN
 cfg:='{"enabled":true,"levels":[{"name":"Bronce","threshold":0,"rate":10,"color":"#AD6039"},{"name":"Plata","threshold":1000,"rate":11,"color":"#687A90"},{"name":"Oro","threshold":3000,"rate":12,"color":"#BD890E"},{"name":"Diamante","threshold":6000,"rate":15,"color":"#6D3593"}]}'::jsonb;
 UPDATE public.loyalty_programs SET membership_levels=cfg,points_per_euro=10
 WHERE business_id=bid AND type='points' AND (membership_levels='{"enabled":false,"levels":[]}'::jsonb OR membership_levels=cfg);
 IF NOT FOUND THEN RAISE EXCEPTION 'Check showcase configuration for showcase-el-pollo-loco'; END IF;
 END IF;
 SELECT b.id INTO bid FROM public.businesses b
 WHERE b.currency='USD' AND (b.slug='showcase-arturos' OR EXISTS
 (SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=b.id AND a.alias='showcase-arturos'));
 IF bid IS NOT NULL THEN
 cfg:='{"enabled":true,"levels":[{"name":"Clásico","threshold":0,"rate":10,"color":"#AD6039"},{"name":"Plata","threshold":1500,"rate":12,"color":"#687A90"},{"name":"Oro","threshold":4000,"rate":15,"color":"#BD890E"},{"name":"VIP","threshold":10000,"rate":20,"color":"#6D3593"}]}'::jsonb;
 UPDATE public.loyalty_programs SET membership_levels=cfg,points_per_euro=10
 WHERE business_id=bid AND type='points' AND (membership_levels='{"enabled":false,"levels":[]}'::jsonb OR membership_levels=cfg);
 IF NOT FOUND THEN RAISE EXCEPTION 'Check showcase configuration for showcase-arturos'; END IF;
 END IF;

END $demo$;
