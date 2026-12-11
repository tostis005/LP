-- Scoped heatmap: use actual transaction location; never classify store hours using chain-wide hours.
CREATE FUNCTION public.manager_business_heatmap_locations(p_business uuid,p_days integer,p_locations jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb; ids uuid[];
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 ids:=public.report_location_ids(p_business,p_locations);
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.business_locations l WHERE l.business_id=p_business AND l.id=ANY(ids) AND l.city IN ('Monterrey','Guadalupe','Apodaca','San Nicolás de los Garza','San Pedro Garza García','Santa Catarina','General Escobedo','García','Juárez')) THEN 'America/Monterrey' ELSE 'UTC' END);doc:=NULL;last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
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
  FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e JOIN public.loyalty_transactions bt ON bt.id=e.id AND bt.location_id=ANY(ids) GROUP BY 1,2
 )
 SELECT jsonb_agg(jsonb_build_object('weekday',s.weekday,'hour',s.hour,'schedule',s.schedule,'closed_days',s.closed_days,'days',s.days,
 'purchases',coalesce(e.purchases,0),'units',coalesce(e.units,0),'sales_cents',coalesce(e.sales_cents,0),'priced',coalesce(e.priced,0),'outside',coalesce(e.outside,0),'outside_units',coalesce(e.outside_units,0)) ORDER BY s.hour,s.weekday)
 INTO result FROM schedule s LEFT JOIN events e USING(weekday,hour);
 RETURN jsonb_build_object('timezone',zone,'configured',doc IS NOT NULL,'from',first_day,'to',last_day,'cells',result);
END $$;
REVOKE ALL ON FUNCTION public.manager_business_heatmap_locations(uuid,integer,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_business_heatmap_locations(uuid,integer,jsonb) TO authenticated;
CREATE FUNCTION public.manager_business_heatmap_details_locations(p_business uuid,p_days integer,p_weekday integer,p_hour integer,p_only_outside boolean,p_offset integer,p_locations jsonb) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb; ids uuid[];
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN(7,30,90) OR p_weekday IS NULL OR p_weekday NOT BETWEEN 1 AND 7 OR p_hour IS NULL OR p_hour NOT BETWEEN 0 AND 23 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 1000000 OR p_only_outside IS NULL THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 ids:=public.report_location_ids(p_business,p_locations);
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone',CASE WHEN EXISTS(SELECT 1 FROM public.business_locations l WHERE l.business_id=p_business AND l.id=ANY(ids) AND l.city IN ('Monterrey','Guadalupe','Apodaca','San Nicolás de los Garza','San Pedro Garza García','Santa Catarina','General Escobedo','García','Juárez')) THEN 'America/Monterrey' ELSE 'UTC' END);doc:=NULL;last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
 WITH filtered AS MATERIALIZED (
  SELECT e.* FROM public.business_heatmap_events(p_business,zone,doc,first_day,last_day+1) e JOIN public.loyalty_transactions bt ON bt.id=e.id AND bt.location_id=ANY(ids)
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
REVOKE ALL ON FUNCTION public.manager_business_heatmap_details_locations(uuid,integer,integer,integer,boolean,integer,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.manager_business_heatmap_details_locations(uuid,integer,integer,integer,boolean,integer,jsonb) TO authenticated;
