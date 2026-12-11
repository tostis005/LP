-- Update only the original synthetic fixture transactions. Do not edit genuine customer purchases.
CREATE FUNCTION public.refresh_pollo_sample_activity() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $fn$
DECLARE bid uuid; original_staff uuid; staff_ids uuid[]; staff uuid; n integer; moved integer; names text[]:=ARRAY['Mariana Castillo','Jorge Salazar','Paola Méndez','Ricardo Treviño','Fernanda Ruiz','Carlos Garza','Sofía Herrera','Daniel Morales','Andrea Villarreal','Luis Ramos','Valeria Flores','Miguel Santos','Adriana Peña','Eduardo Lozano','Gabriela Ortiz','Diego Rodríguez','Lucía Navarro','Alejandro Reyes','Camila Torres','Hugo Martínez','Renata Gómez','Iván Silva','Elena Cruz','Javier Medina'];
BEGIN
 SELECT id INTO bid FROM public.businesses WHERE slug='showcase-el-pollo-loco';
 IF bid IS NULL THEN SELECT business_id INTO bid FROM public.business_slug_aliases WHERE alias='showcase-el-pollo-loco'; END IF;
 SELECT id INTO original_staff FROM auth.users WHERE email='pollo-caja@kreyvi.example.invalid';
 IF bid IS NULL OR original_staff IS NULL THEN RETURN 0; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.loyalty_transactions t JOIN public.loyalty_memberships m ON m.id=t.membership_id JOIN auth.users u ON u.id=m.customer_id WHERE t.business_id=bid AND t.employee_id=original_staff AND t.kind='earn' AND t.ticket_ref ~ '^PL-[0-9]+-[0-9]+$' AND u.email ~ '^pollo-cliente-[0-9]+@kreyvi[.]example[.]invalid$') THEN RETURN 0; END IF;
 FOR n IN 1..cardinality(names) LOOP
  INSERT INTO auth.users(email,password_hash,raw_user_meta_data) VALUES('pollo-caja-'||n||'@kreyvi.example.invalid','disabled:'||gen_random_uuid()::text,jsonb_build_object('full_name',names[n])) ON CONFLICT DO NOTHING;
  SELECT id INTO staff FROM auth.users WHERE email='pollo-caja-'||n||'@kreyvi.example.invalid';
  INSERT INTO public.business_members(business_id,user_id,role,active) VALUES(bid,staff,'employee',true) ON CONFLICT(business_id,user_id) DO NOTHING;
  staff_ids:=array_append(staff_ids,staff);
 END LOOP;
 -- Stable weighted variation: lunch 13–15 and dinner 18–20, with quieter shoulders.
 -- The calendar day is preserved; capture and registration agree, and rewards follow the purchase.
 WITH source AS MATERIALIZED (
  SELECT t.id,t.membership_id,t.created_at,t.location_id,
   abs(hashtextextended(t.id::text,131)::numeric)::numeric AS h,
   dense_rank() OVER(ORDER BY t.location_id)::int AS branch
  FROM public.loyalty_transactions t JOIN public.loyalty_memberships m ON m.id=t.membership_id
  JOIN auth.users u ON u.id=m.customer_id
  WHERE t.business_id=bid AND t.employee_id=original_staff AND t.kind='earn'
   AND t.ticket_ref ~ '^PL-[0-9]+-[0-9]+$' AND u.email ~ '^pollo-cliente-[0-9]+@kreyvi[.]example[.]invalid$'
   AND u.password_hash LIKE 'disabled:%' AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions r WHERE r.reversal_of=t.id)
 ), planned AS MATERIALIZED (
  SELECT s.*,staff_ids[1+((s.branch*3+mod(s.h,3)::int)%cardinality(staff_ids))] AS employee,
   (((s.created_at AT TIME ZONE 'America/Monterrey')::date + make_interval(hours=>(ARRAY[11,12,12,13,13,13,14,14,14,15,15,16,17,18,18,19,19,19,20,20,21])[1+mod(s.h,21)::int],mins=>mod(trunc(s.h/21),60)::int,secs=>mod(trunc(s.h/1260),60)::int)) AT TIME ZONE 'America/Monterrey') AS new_at
  FROM source s
 ), redeem_pairs AS MATERIALIZED (
  SELECT r.id,p.employee,p.new_at+interval '10 minutes' AS new_at
  FROM planned p JOIN public.loyalty_transactions r ON r.business_id=bid AND r.membership_id=p.membership_id AND r.employee_id=original_staff AND r.kind='redeem' AND r.created_at=p.created_at+interval '10 minutes'
  WHERE NOT EXISTS(SELECT 1 FROM public.loyalty_transactions x WHERE x.reversal_of=r.id)
 ), updates AS (
  UPDATE public.loyalty_transactions t SET employee_id=p.employee,created_at=p.new_at,captured_at=p.new_at
  FROM planned p WHERE t.id=p.id RETURNING t.id
 ), redeems AS (
  UPDATE public.loyalty_transactions t SET employee_id=p.employee,created_at=p.new_at,captured_at=p.new_at
  FROM redeem_pairs p WHERE t.id=p.id RETURNING t.id,t.created_at
 ), reward_dates AS (
  UPDATE public.reward_redemptions r SET redeemed_at=p.created_at FROM redeems p WHERE r.transaction_id=p.id RETURNING r.id
 )
 SELECT count(*)::int INTO moved FROM updates;
 RETURN moved;
END $fn$;
REVOKE ALL ON FUNCTION public.refresh_pollo_sample_activity() FROM PUBLIC,anon,authenticated,lp_api;
SELECT public.refresh_pollo_sample_activity();
CREATE OR REPLACE FUNCTION public.manager_business_heatmap(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.slug='showcase-el-pollo-loco') OR EXISTS(SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=p_business AND a.alias='showcase-el-pollo-loco') THEN 'America/Monterrey' ELSE 'UTC' END);last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
 WITH dates AS (
  SELECT first_day+i AS day,extract(isodow FROM first_day+i)::int AS weekday,public.business_hours_for_date(doc,first_day+i) AS ranges
  FROM generate_series(0,p_days-1) i
 ), slots AS (
  SELECT d.weekday,h.hour,
   CASE WHEN doc IS NULL THEN NULL::integer ELSE coalesce((SELECT sum(greatest(0,least((r->>'end')::int,(h.hour+1)*60)-greatest((r->>'start')::int,h.hour*60)))::int FROM jsonb_array_elements(d.ranges) r),0) END AS open_minutes
  FROM dates d CROSS JOIN generate_series(0,23) h(hour)
 ), schedule AS (
  SELECT weekday,hour,CASE WHEN doc IS NULL THEN 'unknown' WHEN min(open_minutes)=60 THEN 'open' WHEN max(open_minutes)=0 THEN 'closed' ELSE 'mixed' END AS schedule,
   count(*) FILTER(WHERE open_minutes<60)::int AS closed_days,count(*)::int AS days
  FROM slots GROUP BY weekday,hour
 ), events AS (
  SELECT extract(isodow FROM e.local_at)::int AS weekday,extract(hour FROM e.local_at)::int AS hour,
   count(*)::int AS purchases,coalesce(sum(e.units),0)::bigint AS units,coalesce(sum(e.purchase_cents),0)::bigint AS sales_cents,
   count(e.purchase_cents)::int AS priced,count(*) FILTER(WHERE e.outside)::int AS outside,
   coalesce(sum(e.units) FILTER(WHERE e.outside),0)::bigint AS outside_units
  FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e GROUP BY 1,2
 )
 SELECT jsonb_agg(jsonb_build_object('weekday',s.weekday,'hour',s.hour,'schedule',s.schedule,'closed_days',s.closed_days,'days',s.days,
 'purchases',coalesce(e.purchases,0),'units',coalesce(e.units,0),'sales_cents',coalesce(e.sales_cents,0),'priced',coalesce(e.priced,0),'outside',coalesce(e.outside,0),'outside_units',coalesce(e.outside_units,0)) ORDER BY s.hour,s.weekday)
 INTO result FROM schedule s LEFT JOIN events e USING(weekday,hour);
 RETURN jsonb_build_object('timezone',zone,'configured',doc IS NOT NULL,'from',first_day,'to',last_day,'cells',result);
END $$;
CREATE OR REPLACE FUNCTION public.manager_business_heatmap_details(p_business uuid,p_days integer,p_weekday integer,p_hour integer,p_only_outside boolean,p_offset integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN(7,30,90) OR p_weekday IS NULL OR p_weekday NOT BETWEEN 1 AND 7 OR p_hour IS NULL OR p_hour NOT BETWEEN 0 AND 23 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 1000000 OR p_only_outside IS NULL THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.slug='showcase-el-pollo-loco') OR EXISTS(SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=p_business AND a.alias='showcase-el-pollo-loco') THEN 'America/Monterrey' ELSE 'UTC' END);last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
 WITH filtered AS MATERIALIZED (
  SELECT e.* FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e
  WHERE extract(isodow FROM e.local_at)=p_weekday AND extract(hour FROM e.local_at)=p_hour AND (NOT p_only_outside OR e.outside IS TRUE)
 ), page AS (
  SELECT e.id,e.captured_at,e.registered_at,e.units,e.purchase_cents,e.ticket_ref,e.outside,
   coalesce(nullif(st.raw_user_meta_data->>'full_name',''),'Empleado sin nombre') AS employee,
   coalesce(nullif(cu.raw_user_meta_data->>'full_name',''),'Cliente sin nombre') AS customer
  FROM (SELECT * FROM filtered ORDER BY captured_at DESC,id LIMIT 50 OFFSET p_offset) e
  LEFT JOIN auth.users st ON st.id=e.employee_id
  JOIN public.loyalty_memberships m ON m.id=e.membership_id AND m.business_id=p_business
  LEFT JOIN auth.users cu ON cu.id=m.customer_id
 )
 SELECT jsonb_build_object('total',(SELECT count(*) FROM filtered),'rows',coalesce(jsonb_agg(to_jsonb(page) ORDER BY captured_at DESC,id),'[]'::jsonb)) INTO result FROM page;
 RETURN result;
END $$;
