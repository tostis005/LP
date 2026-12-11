-- Shared-location operations. Preserve historic unattributed operations, and record new store activity.
ALTER TABLE public.loyalty_transactions ADD COLUMN IF NOT EXISTS location_id uuid REFERENCES public.business_locations(id) ON DELETE SET NULL;
ALTER TABLE public.loyalty_memberships ADD COLUMN IF NOT EXISTS signup_location_id uuid REFERENCES public.business_locations(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS loyalty_transactions_location_date ON public.loyalty_transactions(business_id,location_id,created_at DESC);
CREATE OR REPLACE FUNCTION public.assign_transaction_location() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE supplied text;
BEGIN
 IF NEW.reversal_of IS NOT NULL THEN SELECT location_id INTO NEW.location_id FROM public.loyalty_transactions WHERE id=NEW.reversal_of; END IF;
 IF NEW.location_id IS NULL AND NEW.reversal_of IS NULL THEN
  supplied:=nullif(current_setting('kreyvi.operation_location',true),'');
  IF supplied IS NOT NULL THEN NEW.location_id:=supplied::uuid;
  ELSIF (SELECT count(*) FROM public.business_locations WHERE business_id=NEW.business_id)=1 THEN SELECT id INTO NEW.location_id FROM public.business_locations WHERE business_id=NEW.business_id; END IF;
 END IF;
 IF NEW.location_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.business_locations WHERE id=NEW.location_id AND business_id=NEW.business_id) THEN RAISE EXCEPTION 'La ubicación no pertenece al negocio'; END IF;
 RETURN NEW;
END $fn$;
CREATE TRIGGER assign_transaction_location BEFORE INSERT ON public.loyalty_transactions FOR EACH ROW EXECUTE FUNCTION public.assign_transaction_location();
-- One aggregate query: selected stores, distinct customers, current/previous periods, rewards and time series.
CREATE OR REPLACE FUNCTION public.business_location_report(p_business uuid,p_days integer,p_locations jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE ids uuid[]; result jsonb;
BEGIN
 IF p_days NOT IN (7,30,90) OR NOT (public.is_business_manager(p_business) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_locations IS NOT NULL THEN
  IF jsonb_typeof(p_locations)<>'array' OR jsonb_array_length(p_locations)>500 THEN RAISE EXCEPTION 'Selección inválida'; END IF;
  SELECT array_agg(value::uuid) INTO ids FROM jsonb_array_elements_text(p_locations);
  ids:=coalesce(ids,ARRAY[]::uuid[]);
  IF EXISTS(SELECT 1 FROM unnest(ids) i WHERE NOT EXISTS(SELECT 1 FROM public.business_locations l WHERE l.id=i AND l.business_id=p_business)) THEN RAISE EXCEPTION 'Ubicación no autorizada'; END IF;
 END IF;
 WITH alltx AS (
 SELECT t.* FROM public.loyalty_transactions t WHERE t.business_id=p_business AND t.kind IN ('earn','redeem') AND t.created_at>=now()-make_interval(days=>2*p_days) AND (ids IS NULL OR t.location_id=ANY(ids)) AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=t.id)
 ), cur AS (SELECT * FROM alltx WHERE created_at>=now()-make_interval(days=>p_days)), prev AS (SELECT * FROM alltx WHERE created_at<now()-make_interval(days=>p_days)),
 totals AS (SELECT count(DISTINCT membership_id) FILTER(WHERE kind='earn') customers,count(*) FILTER(WHERE kind='earn') visits,coalesce(sum(amount_delta) FILTER(WHERE kind='earn'),0) stamps,count(*) FILTER(WHERE kind='redeem') redemptions,coalesce(sum(purchase_cents) FILTER(WHERE kind='earn'),0) sales_cents FROM cur),
 previous AS (SELECT count(DISTINCT membership_id) FILTER(WHERE kind='earn') customers,count(*) FILTER(WHERE kind='earn') visits,coalesce(sum(amount_delta) FILTER(WHERE kind='earn'),0) stamps,count(*) FILTER(WHERE kind='redeem') redemptions,coalesce(sum(purchase_cents) FILTER(WHERE kind='earn'),0) sales_cents FROM prev),
 stores AS (SELECT l.id,l.name,l.city,count(DISTINCT t.membership_id) FILTER(WHERE t.kind='earn') customers,count(t.id) FILTER(WHERE t.kind='earn') visits,coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0) stamps,count(t.id) FILTER(WHERE t.kind='redeem') redemptions,coalesce(sum(t.purchase_cents) FILTER(WHERE t.kind='earn'),0) sales_cents FROM public.business_locations l LEFT JOIN cur t ON t.location_id=l.id WHERE l.business_id=p_business AND (ids IS NULL OR l.id=ANY(ids)) GROUP BY l.id,l.name,l.city),
 daily AS (SELECT d::date AS day,count(t.id) FILTER(WHERE t.kind='earn') visits,coalesce(sum(t.amount_delta) FILTER(WHERE t.kind='earn'),0) stamps,count(t.id) FILTER(WHERE t.kind='redeem') redemptions FROM generate_series(CURRENT_DATE-p_days+1,CURRENT_DATE,'1 day'::interval) d LEFT JOIN cur t ON t.created_at::date=d::date GROUP BY d),
 ranking AS (SELECT coalesce(r.reward_label,'Recompensa del programa') reward_label,count(*) redemptions FROM cur t LEFT JOIN public.reward_redemptions r ON r.transaction_id=t.id WHERE t.kind='redeem' GROUP BY 1)
 SELECT jsonb_build_object('totals',(SELECT to_jsonb(totals) FROM totals),'previous',(SELECT to_jsonb(previous) FROM previous),'stores',coalesce((SELECT jsonb_agg(to_jsonb(stores) ORDER BY visits DESC,name) FROM stores),'[]'::jsonb),'daily',coalesce((SELECT jsonb_agg(to_jsonb(daily) ORDER BY day) FROM daily),'[]'::jsonb),'ranking',coalesce((SELECT jsonb_agg(to_jsonb(ranking) ORDER BY redemptions DESC) FROM ranking),'[]'::jsonb),'unassigned',(SELECT count(*) FROM cur WHERE location_id IS NULL),'new_customers',(SELECT count(*) FROM public.loyalty_memberships m WHERE m.business_id=p_business AND m.created_at>=now()-make_interval(days=>p_days) AND (ids IS NULL OR m.signup_location_id=ANY(ids)))) INTO result;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.business_location_report(uuid,integer,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.business_location_report(uuid,integer,jsonb) TO authenticated;
-- Local-service demonstration tariff in MXN; product range from the official Mexican menu.
-- Prices are configured for this installation, not asserted to be verified merchant prices.
DO $seed$
DECLARE bid uuid; uid uuid; mid uuid; sid uuid; locs uuid[]; cid uuid; n integer; j integer; visits integer; b integer; earned integer; d timestamptz; staffid uuid; emails uuid[]; existing_balance integer; existing_total integer;
BEGIN
 SELECT id INTO bid FROM public.businesses WHERE slug='showcase-el-pollo-loco';
 IF bid IS NULL THEN SELECT business_id INTO bid FROM public.business_slug_aliases WHERE alias='showcase-el-pollo-loco'; END IF;
 IF bid IS NULL THEN RETURN; END IF;
 SELECT array_agg(id ORDER BY name,id) INTO locs FROM public.business_locations WHERE business_id=bid;
 IF coalesce(cardinality(locs),0)=0 THEN RETURN; END IF;
 INSERT INTO public.business_menus(business_id,document) VALUES(bid,$menu${"languages":["es"],"default_language":"es","published":true,"categories":[{"id":"e1000000-0000-4000-8000-000000000001","translations":{"es":{"name":"Pollo"}},"items":[{"id":"e1000000-0000-4000-8000-000000000002","translations":{"es":{"name":"Un Pollo Loco","description":"8 piezas"}},"price_cents":29900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/pl-polloentero.png","available":true},{"id":"e1000000-0000-4000-8000-000000000003","translations":{"es":{"name":"Medio Pollo Loco","description":"4 piezas"}},"price_cents":14900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/pl-mediopollo.png","available":true},{"id":"e1000000-0000-4000-8000-000000000004","translations":{"es":{"name":"Cuarto de Pollo Loco","description":"2 piezas"}},"price_cents":8900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/pl-cuartopollo.png","available":true},{"id":"e1000000-0000-4000-8000-000000000005","translations":{"es":{"name":"Pechuga","description":"Una pieza de pollo con tortillas, totopos y salsas"}},"price_cents":6900,"image_url":"https://images.rappi.com.mx/products/7a8b5759-7c1d-43cd-ad3a-b954359bac25.png?d=300x300&e=webp&q=10","available":true}]},{"id":"e1000000-0000-4000-8000-000000000006","translations":{"es":{"name":"Combos"}},"items":[{"id":"e1000000-0000-4000-8000-000000000007","translations":{"es":{"name":"Combo individual de 2 piezas","description":"2 complementos"}},"price_cents":19900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/2.png","available":true},{"id":"e1000000-0000-4000-8000-000000000008","translations":{"es":{"name":"Combo individual de 3 piezas","description":"2 complementos"}},"price_cents":24900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/3.png","available":true},{"id":"e1000000-0000-4000-8000-000000000009","translations":{"es":{"name":"Combo familiar de 8 piezas","description":"2 complementos"}},"price_cents":34900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/8.png","available":true},{"id":"e1000000-0000-4000-8000-00000000000a","translations":{"es":{"name":"Combo familiar de 12 piezas","description":"4 complementos"}},"price_cents":54900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2022/03/12.png","available":true},{"id":"e1000000-0000-4000-8000-00000000000b","translations":{"es":{"name":"Combo familiar de 16 piezas","description":"6 complementos"}},"price_cents":72900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2022/03/16-1.png","available":true}]},{"id":"e1000000-0000-4000-8000-00000000000c","translations":{"es":{"name":"Complementos"}},"items":[{"id":"e1000000-0000-4000-8000-00000000000d","translations":{"es":{"name":"Quesadilla"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/quesadilla2.png","available":true},{"id":"e1000000-0000-4000-8000-00000000000e","translations":{"es":{"name":"Ensalada de col"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/col.png","available":true},{"id":"e1000000-0000-4000-8000-00000000000f","translations":{"es":{"name":"Ensalada de codito"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/coditoss.png","available":true},{"id":"e1000000-0000-4000-8000-000000000010","translations":{"es":{"name":"Papas a la francesa"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2025/04/papas2.png","available":true},{"id":"e1000000-0000-4000-8000-000000000011","translations":{"es":{"name":"Frijoles charros"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/frijoles.png","available":true},{"id":"e1000000-0000-4000-8000-000000000012","translations":{"es":{"name":"Arroz"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/arroz.png","available":true},{"id":"e1000000-0000-4000-8000-000000000013","translations":{"es":{"name":"Arroz familiar","description":"Porción para compartir"}},"price_cents":7900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/arroz.png","available":true},{"id":"e1000000-0000-4000-8000-000000000014","translations":{"es":{"name":"Frijoles charros familiar","description":"Porción para compartir"}},"price_cents":7900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/frijoles.png","available":true},{"id":"e1000000-0000-4000-8000-000000000015","translations":{"es":{"name":"Ensalada de col familiar","description":"Porción para compartir"}},"price_cents":7900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/col.png","available":true},{"id":"e1000000-0000-4000-8000-000000000016","translations":{"es":{"name":"Ensalada de codito familiar","description":"Porción para compartir"}},"price_cents":7900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/08/coditoss.png","available":true}]},{"id":"e1000000-0000-4000-8000-000000000017","translations":{"es":{"name":"Especiales"}},"items":[{"id":"e1000000-0000-4000-8000-000000000018","translations":{"es":{"name":"Burrito","description":"Pollo, frijoles y arroz"}},"price_cents":9900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/06/pl-burrito.png","available":true}]},{"id":"e1000000-0000-4000-8000-000000000019","translations":{"es":{"name":"Postres"}},"items":[{"id":"e1000000-0000-4000-8000-00000000001a","translations":{"es":{"name":"Pay de fresa"}},"price_cents":3900,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2021/07/pay-fresa.png","available":true}]},{"id":"e1000000-0000-4000-8000-00000000001b","translations":{"es":{"name":"Bebidas"}},"items":[{"id":"e1000000-0000-4000-8000-00000000001c","translations":{"es":{"name":"Refresco de fuente","description":"Vaso de refresco"}},"price_cents":3500,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2025/04/PL-fuente-sodas-3.png","available":true},{"id":"e1000000-0000-4000-8000-00000000001d","translations":{"es":{"name":"Jamaica 600 ml"}},"price_cents":3500,"image_url":"https://www.elpolloloco.com.mx/wp-content/uploads/2025/04/PL-jamaica-3.png","available":true},{"id":"e1000000-0000-4000-8000-00000000001e","translations":{"es":{"name":"Sprite 600 ml"}},"price_cents":3500,"image_url":"https://images.rappi.com.mx/products/fcd949d0-af03-4671-91ec-bee147598dea.png?d=300x300&e=webp&q=10","available":true},{"id":"e1000000-0000-4000-8000-00000000001f","translations":{"es":{"name":"Coca-Cola original 600 ml"}},"price_cents":3500,"image_url":"https://images.rappi.com.mx/products/acf17573-a5a8-4334-a337-ac52610ce4ff.png?d=300x300&e=webp&q=10","available":true},{"id":"e1000000-0000-4000-8000-000000000020","translations":{"es":{"name":"Agua Ciel natural 600 ml"}},"price_cents":2500,"image_url":"https://images.rappi.com.mx/products/9f8fde1c-469d-43d6-ae3b-653baefc6b3c.png?d=300x300&e=webp&q=10","available":true},{"id":"e1000000-0000-4000-8000-000000000021","translations":{"es":{"name":"Coca-Cola Light 600 ml"}},"price_cents":3500,"image_url":"https://images.rappi.com.mx/products/6d3dfbfd-9280-431e-be15-32ec9b3bda74.png?d=300x300&e=webp&q=10","available":true}]}]}$menu$::jsonb) ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=public.business_menus.version+1;
 -- Create two configured rewards through the existing game tables, with ordinary stamp milestone rules.
 IF NOT EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE business_id=bid AND position=4 AND active) THEN
  INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,win_percent,prize_options,cap,validity_days) VALUES(bid,NULL,'wheel','Ruleta del Pollo Loco','Premios de la ruleta',now(),'infinity','America/Monterrey',80,'[{"label":"Quesadilla","chance":35,"stock":5000,"bonus_kind":"coupon","bonus_units":0},{"label":"Papas a la francesa","chance":30,"stock":5000,"bonus_kind":"coupon","bonus_units":0},{"label":"Medio Pollo Loco","chance":15,"stock":5000,"bonus_kind":"coupon","bonus_units":0}]'::jsonb,15000,7) RETURNING id INTO cid;
  INSERT INTO public.stamp_milestone_rules(business_id,position,cycle_size,game_campaign_id) VALUES(bid,4,8,cid);
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.stamp_milestone_rules WHERE business_id=bid AND position=6 AND active) THEN
  INSERT INTO public.growth_campaigns(business_id,offer_id,kind,title,prize,starts_at,ends_at,zone,win_percent,prize_options,cap,validity_days) VALUES(bid,NULL,'scratch','Rasca y gana','Premios del rasca',now(),'infinity','America/Monterrey',85,'[{"label":"Pay de fresa","chance":40,"stock":5000,"bonus_kind":"coupon","bonus_units":0},{"label":"Jamaica 600 ml","chance":30,"stock":5000,"bonus_kind":"coupon","bonus_units":0},{"label":"Un Pollo Loco","chance":15,"stock":5000,"bonus_kind":"coupon","bonus_units":0}]'::jsonb,15000,7) RETURNING id INTO cid;
  INSERT INTO public.stamp_milestone_rules(business_id,position,cycle_size,game_campaign_id) VALUES(bid,6,8,cid);
 END IF;
 -- The isolated CI database must remain free of customer fixtures; production receives the sample histories.
 IF current_database()='lp_test' THEN RETURN; END IF;
 -- Synthetic non-login accounts use reserved .invalid addresses; no email or marketing opt-in is created.
 INSERT INTO auth.users(email,password_hash,raw_user_meta_data) VALUES('pollo-caja@kreyvi.example.invalid','disabled:'||gen_random_uuid()::text,'{"full_name":"Equipo El Pollo Loco"}'::jsonb) ON CONFLICT DO NOTHING;
 SELECT id INTO staffid FROM auth.users WHERE email='pollo-caja@kreyvi.example.invalid';
 INSERT INTO public.business_members(business_id,user_id,role,active) VALUES(bid,staffid,'employee',true) ON CONFLICT(business_id,user_id) DO NOTHING;
 PERFORM set_config('request.jwt.claim.sub',staffid::text,true);
 PERFORM set_config('request.jwt.claim.email','pollo-caja@kreyvi.example.invalid',true);
 -- Generate varied purchase histories over 90 days. All stores share one membership and one balance.
 FOR n IN 1..240 LOOP
  INSERT INTO auth.users(email,password_hash,raw_user_meta_data) VALUES('pollo-cliente-'||n||'@kreyvi.example.invalid','disabled:'||gen_random_uuid()::text,jsonb_build_object('full_name',(ARRAY['Sofía','Mateo','Valeria','Diego','Camila','Sebastián','Lucía','Daniel','Mariana','Alejandro','Renata','Emilio','Andrea','Nicolás','Paula','Gabriel','Elena','Luis','Ana','Javier'])[1+(n%20)]||' '||(ARRAY['García','Hernández','Martínez','López','González','Pérez','Rodríguez','Sánchez','Ramírez','Flores','Torres','Rivera'])[1+((n/20)%12)])) ON CONFLICT DO NOTHING;
  SELECT id INTO uid FROM auth.users WHERE email='pollo-cliente-'||n||'@kreyvi.example.invalid';
  INSERT INTO public.loyalty_memberships(business_id,customer_id,balance,total_earned,created_at,signup_location_id) VALUES(bid,uid,0,0,now()-make_interval(days=>3*(3+n%16)+n%9+3+(n%31)),locs[1+(n%cardinality(locs))]) ON CONFLICT(business_id,customer_id) DO NOTHING;
  SELECT id,balance,total_earned INTO mid,b,earned FROM public.loyalty_memberships WHERE business_id=bid AND customer_id=uid;
  IF earned>0 THEN CONTINUE; END IF;
  visits:=3+(n%16); b:=0; earned:=0;
  FOR j IN 1..visits LOOP
   sid:=locs[1+((n+CASE WHEN j%4=0 THEN j*3 ELSE 0 END)%cardinality(locs))];
   d:=now()-make_interval(days=>((visits-j)*3+n%9)+1,hours=>n%8);
   INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,created_at,location_id) VALUES(bid,mid,staffid,'earn',1,(ARRAY[14900,19900,24900,34900,54900,29900,8900,9900])[1+((n+j)%8)],'PL-'||n||'-'||j,d,sid);
   b:=b+1;earned:=earned+1;
   UPDATE public.loyalty_memberships SET balance=b,total_earned=earned WHERE id=mid;
   IF b>=8 AND (n+j)%3<>0 THEN
    INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,created_at,location_id) VALUES(bid,mid,staffid,'redeem',-8,d+interval '10 minutes',sid);
    b:=b-8;UPDATE public.loyalty_memberships SET balance=b WHERE id=mid;
   END IF;
  END LOOP;
 END LOOP;
 -- Existing requested accounts only: preserve balances above three and never create or change credentials.
 -- Daxa must match exactly one existing account, otherwise no unrelated account is modified.
 SELECT array_agg(u.id) INTO emails FROM auth.users u LEFT JOIN public.profiles p ON p.id=u.id WHERE lower(split_part(u.email,'@',1)) LIKE 'daxa%' OR lower(trim(p.full_name))='daxa';
 IF coalesce(cardinality(emails),0)<>1 THEN RAISE NOTICE 'Cuenta Daxa no identificada de forma única'; emails:=ARRAY[]::uuid[]; END IF;
 SELECT coalesce(emails,ARRAY[]::uuid[])||coalesce(array_agg(id),ARRAY[]::uuid[]) INTO emails FROM auth.users WHERE lower(email)='tostis005@gmail.com';
 FOREACH uid IN ARRAY emails LOOP
  INSERT INTO public.loyalty_memberships(business_id,customer_id,balance,total_earned,signup_location_id) VALUES(bid,uid,0,0,locs[1]) ON CONFLICT(business_id,customer_id) DO NOTHING;
  SELECT id,balance,total_earned INTO mid,existing_balance,existing_total FROM public.loyalty_memberships WHERE business_id=bid AND customer_id=uid;
  IF existing_balance<3 THEN
   FOR j IN 1..(3-existing_balance) LOOP
    INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,ticket_ref,created_at,location_id) VALUES(bid,mid,staffid,'earn',1,'PL-inicial-'||uid||'-'||j,now()-make_interval(days=>4-j),locs[1]);
    UPDATE public.loyalty_memberships SET balance=balance+1,total_earned=total_earned+1,customer_hidden=false WHERE id=mid;
   END LOOP;
  END IF;
 END LOOP;
 PERFORM set_config('request.jwt.claim.sub','',true); PERFORM set_config('request.jwt.claim.email','',true);
END $seed$;

CREATE TABLE public.business_location_wifi (
 location_id uuid PRIMARY KEY REFERENCES public.business_locations(id) ON DELETE CASCADE,
 enabled boolean NOT NULL DEFAULT true, ssid text NOT NULL CHECK(char_length(ssid) BETWEEN 1 AND 32),
 password text NOT NULL CHECK(char_length(password) BETWEEN 8 AND 64)
);
ALTER TABLE public.business_location_wifi ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.business_location_wifi FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.location_wifi_manage(p_location uuid,p_settings jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE b uuid; result jsonb;
BEGIN
 SELECT business_id INTO b FROM public.business_locations WHERE id=p_location;
 IF b IS NULL OR NOT (public.is_business_manager(b) OR public.is_platform_admin()) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_settings IS NOT NULL THEN
  IF jsonb_typeof(p_settings)<>'object' OR jsonb_typeof(p_settings->'enabled') IS DISTINCT FROM 'boolean' OR jsonb_typeof(p_settings->'ssid') IS DISTINCT FROM 'string' OR jsonb_typeof(p_settings->'password') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'Configuración WiFi inválida'; END IF;
  INSERT INTO public.business_location_wifi(location_id,enabled,ssid,password) VALUES(p_location,(p_settings->>'enabled')::boolean,btrim(p_settings->>'ssid'),p_settings->>'password') ON CONFLICT(location_id) DO UPDATE SET enabled=EXCLUDED.enabled,ssid=EXCLUDED.ssid,password=EXCLUDED.password;
 END IF;
 SELECT jsonb_build_object('enabled',w.enabled,'ssid',w.ssid,'password',w.password) INTO result FROM public.business_location_wifi w WHERE w.location_id=p_location;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.location_wifi_manage(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.location_wifi_manage(uuid,jsonb) TO authenticated;
CREATE OR REPLACE FUNCTION public.public_location_wifi(p_slug text) RETURNS TABLE(location_id uuid,name text,city text,ssid text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
 SELECT l.id,l.name,l.city,w.ssid FROM public.businesses b JOIN public.business_locations l ON l.business_id=b.id JOIN public.business_location_wifi w ON w.location_id=l.id
 WHERE b.slug=p_slug AND b.active AND l.visible AND w.enabled ORDER BY l.name,l.id
$fn$;
CREATE OR REPLACE FUNCTION public.public_location_wifi_password(p_slug text,p_location uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
 SELECT jsonb_build_object('ssid',w.ssid,'password',w.password) FROM public.businesses b JOIN public.business_locations l ON l.business_id=b.id JOIN public.business_location_wifi w ON w.location_id=l.id
 WHERE b.slug=p_slug AND b.active AND l.visible AND w.enabled AND l.id=p_location
$fn$;
REVOKE ALL ON FUNCTION public.public_location_wifi(text),public.public_location_wifi_password(text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_location_wifi(text),public.public_location_wifi_password(text,uuid) TO anon,authenticated;
INSERT INTO public.business_location_wifi(location_id,enabled,ssid,password)
 SELECT l.id,true,left('PolloLoco_Invitados_'||right(replace(l.id::text,'-',''),5),32),'LocoInvitados'||upper(right(replace(l.id::text,'-',''),6))
 FROM public.business_locations l JOIN public.business_slug_aliases a ON a.business_id=l.business_id AND a.alias='showcase-el-pollo-loco'
 ON CONFLICT(location_id) DO NOTHING;
CREATE OR REPLACE FUNCTION public.directory_stamp_markers() RETURNS TABLE(business_id uuid,rules jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
 SELECT b.id,coalesce(jsonb_agg(to_jsonb(m) ORDER BY m.position),'[]'::jsonb)
 FROM public.businesses b CROSS JOIN LATERAL public.public_stamp_milestones(b.slug) m
 WHERE b.active AND b.public_listing GROUP BY b.id
$fn$;
REVOKE ALL ON FUNCTION public.directory_stamp_markers() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.directory_stamp_markers() TO anon,authenticated;

CREATE OR REPLACE FUNCTION public.assign_membership_location() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE supplied text;
BEGIN
 IF NEW.signup_location_id IS NULL THEN
  supplied:=nullif(current_setting('kreyvi.operation_location',true),'');
  IF supplied IS NOT NULL THEN NEW.signup_location_id:=supplied::uuid;
  ELSIF (SELECT count(*) FROM public.business_locations WHERE business_id=NEW.business_id)=1 THEN SELECT id INTO NEW.signup_location_id FROM public.business_locations WHERE business_id=NEW.business_id; END IF;
 END IF;
 IF NEW.signup_location_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.business_locations WHERE id=NEW.signup_location_id AND business_id=NEW.business_id) THEN RAISE EXCEPTION 'La ubicación no pertenece al negocio'; END IF;
 RETURN NEW;
END $fn$;
CREATE TRIGGER assign_membership_location BEFORE INSERT ON public.loyalty_memberships FOR EACH ROW EXECUTE FUNCTION public.assign_membership_location();
