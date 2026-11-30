-- Local opening hours and dated exceptions. No purchase is blocked or automatically classified as fraud.
CREATE TABLE public.business_opening_hours(
 business_id uuid PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
 document jsonb NOT NULL,
 version integer NOT NULL DEFAULT 1 CHECK(version>0),
 updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 CHECK(octet_length(document::text)<=250000)
);
ALTER TABLE public.business_opening_hours ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.business_opening_hours FROM PUBLIC,anon,authenticated,lp_api,lp_auth;

CREATE FUNCTION public.validate_opening_intervals(p_ranges jsonb) RETURNS void
LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE r jsonb; a numeric; z numeric; previous_end integer:=0;
BEGIN
 IF jsonb_typeof(p_ranges) IS DISTINCT FROM 'array' OR jsonb_array_length(p_ranges)>12 THEN RAISE EXCEPTION 'Máximo 12 tramos por día'; END IF;
 FOR r IN SELECT value FROM jsonb_array_elements(p_ranges) LOOP
  IF jsonb_typeof(r) IS DISTINCT FROM 'object' OR (r-ARRAY['start','end'])<>'{}'::jsonb OR jsonb_typeof(r->'start') IS DISTINCT FROM 'number' OR jsonb_typeof(r->'end') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Tramo horario inválido'; END IF;
  a:=(r->>'start')::numeric;z:=(r->>'end')::numeric;
  IF a<>trunc(a) OR z<>trunc(z) OR a<0 OR z>1440 OR a>=z THEN RAISE EXCEPTION 'La hora de cierre debe ser posterior a la apertura (divide los turnos que cruzan medianoche)'; END IF;
 END LOOP;
 FOR r IN SELECT value FROM jsonb_array_elements(p_ranges) ORDER BY (value->>'start')::int LOOP
  IF (r->>'start')::int<previous_end THEN RAISE EXCEPTION 'Hay tramos horarios que se solapan'; END IF;
  previous_end:=(r->>'end')::int;
 END LOOP;
END $$;

CREATE FUNCTION public.validate_business_hours(p_doc jsonb) RETURNS void
LANGUAGE plpgsql STABLE SET search_path=public AS $$
DECLARE d jsonb; e record; day_value date;
BEGIN
 IF jsonb_typeof(p_doc) IS DISTINCT FROM 'object' OR (p_doc-ARRAY['timezone','weekly','exceptions'])<>'{}'::jsonb
  OR jsonb_typeof(p_doc->'timezone') IS DISTINCT FROM 'string' OR length(p_doc->>'timezone')>100
  OR jsonb_typeof(p_doc->'weekly') IS DISTINCT FROM 'array' OR jsonb_typeof(p_doc->'exceptions') IS DISTINCT FROM 'object'
  OR octet_length(p_doc::text)>250000 THEN RAISE EXCEPTION 'Horario inválido'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_timezone_names WHERE name=p_doc->>'timezone') THEN RAISE EXCEPTION 'Selecciona una zona horaria válida'; END IF;
 IF jsonb_array_length(p_doc->'weekly')<>7 THEN RAISE EXCEPTION 'Configura los siete días de la semana'; END IF;
 FOR d IN SELECT value FROM jsonb_array_elements(p_doc->'weekly') LOOP PERFORM public.validate_opening_intervals(d); END LOOP;
 IF (SELECT count(*) FROM jsonb_each(p_doc->'exceptions'))>366 THEN RAISE EXCEPTION 'Máximo 366 fechas especiales'; END IF;
 FOR e IN SELECT key,value FROM jsonb_each(p_doc->'exceptions') LOOP
  IF e.key !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Fecha especial inválida'; END IF;
  BEGIN day_value:=e.key::date; EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'Fecha especial inválida'; END;
  IF to_char(day_value,'YYYY-MM-DD')<>e.key THEN RAISE EXCEPTION 'Fecha especial inválida'; END IF;
  PERFORM public.validate_opening_intervals(e.value);
 END LOOP;
END $$;

CREATE FUNCTION public.business_hours_read(p_business uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE h public.business_opening_hours%rowtype;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO h FROM public.business_opening_hours WHERE business_id=p_business;
 RETURN jsonb_build_object('document',h.document,'version',coalesce(h.version,0),'updated_at',h.updated_at);
END $$;

CREATE FUNCTION public.business_hours_save(p_business uuid,p_version integer,p_document jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE current_version integer;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.businesses WHERE id=p_business FOR UPDATE;
 PERFORM 1 FROM public.business_members WHERE business_id=p_business AND user_id=auth.uid() AND active AND role IN ('owner','manager') FOR SHARE;
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT version INTO current_version FROM public.business_opening_hours WHERE business_id=p_business FOR UPDATE;
 IF p_version IS DISTINCT FROM coalesce(current_version,0) THEN RAISE EXCEPTION 'El horario ha cambiado en otro dispositivo. Recarga antes de guardar'; END IF;
 PERFORM public.validate_business_hours(p_document);
 INSERT INTO public.business_opening_hours(business_id,document,version,updated_by) VALUES(p_business,p_document,coalesce(current_version,0)+1,auth.uid())
 ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=EXCLUDED.version,updated_by=auth.uid(),updated_at=now();
 RETURN public.business_hours_read(p_business);
END $$;

-- A dated exception replaces the entire weekly day, including an empty (closed) day.
CREATE FUNCTION public.business_hours_for_date(p_doc jsonb,p_date date) RETURNS jsonb
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE WHEN p_doc IS NULL THEN NULL::jsonb ELSE coalesce(p_doc->'exceptions'->to_char(p_date,'YYYY-MM-DD'),p_doc->'weekly'->(extract(isodow FROM p_date)::int-1)) END
$$;
CREATE FUNCTION public.business_hours_open_at(p_doc jsonb,p_local timestamp) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE WHEN p_doc IS NULL THEN NULL::boolean ELSE EXISTS(
  SELECT 1 FROM jsonb_array_elements(public.business_hours_for_date(p_doc,p_local::date)) r
  WHERE extract(epoch FROM p_local::time)/60 >= (r->>'start')::int AND extract(epoch FROM p_local::time)/60 < (r->>'end')::int
 ) END
$$;

CREATE INDEX business_heatmap_earn_idx ON public.loyalty_transactions(business_id,(coalesce(captured_at,created_at))) WHERE kind='earn';

-- Use capture time for offline awards, registration time otherwise. Exclude reversed operations and bonuses.
CREATE FUNCTION public.business_heatmap_events(p_business uuid,p_zone text,p_doc jsonb,p_from date,p_to date)
RETURNS TABLE(id uuid,local_at timestamp,captured_at timestamptz,registered_at timestamptz,employee_id uuid,membership_id uuid,units integer,purchase_cents integer,ticket_ref text,outside boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT t.id,local_time.value,coalesce(t.captured_at,t.created_at),t.created_at,t.employee_id,t.membership_id,t.amount_delta::integer,t.purchase_cents::integer,t.ticket_ref::text,
 NOT public.business_hours_open_at(p_doc,local_time.value)
 FROM public.loyalty_transactions t
 CROSS JOIN LATERAL (SELECT coalesce(t.captured_at,t.created_at) AT TIME ZONE p_zone AS value) local_time
 WHERE t.business_id=p_business AND t.kind='earn' AND t.reversal_of IS NULL
 AND coalesce(t.captured_at,t.created_at)>=(p_from::timestamp AT TIME ZONE p_zone)
 AND coalesce(t.captured_at,t.created_at)<(p_to::timestamp AT TIME ZONE p_zone)
 AND coalesce(t.captured_at,t.created_at)<=now()
 AND NOT EXISTS(SELECT 1 FROM public.loyalty_transactions rev WHERE rev.reversal_of=t.id)
$$;

CREATE FUNCTION public.manager_business_heatmap(p_business uuid,p_days integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN (7,30,90) THEN RAISE EXCEPTION 'Periodo inválido'; END IF;
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone','UTC');last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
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

CREATE FUNCTION public.manager_business_heatmap_details(p_business uuid,p_days integer,p_weekday integer,p_hour integer,p_only_outside boolean,p_offset integer) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE doc jsonb;zone text;last_day date;first_day date;result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT coalesce(public.is_business_manager(p_business) OR public.is_platform_admin(),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 IF p_days IS NULL OR p_days NOT IN(7,30,90) OR p_weekday IS NULL OR p_weekday NOT BETWEEN 1 AND 7 OR p_hour IS NULL OR p_hour NOT BETWEEN 0 AND 23 OR p_offset IS NULL OR p_offset NOT BETWEEN 0 AND 1000000 OR p_only_outside IS NULL THEN RAISE EXCEPTION 'Filtros inválidos'; END IF;
 SELECT document INTO doc FROM public.business_opening_hours WHERE business_id=p_business;
 zone:=coalesce(doc->>'timezone','UTC');last_day:=(now() AT TIME ZONE zone)::date;first_day:=last_day-(p_days-1);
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

REVOKE ALL ON FUNCTION public.validate_opening_intervals(jsonb),public.validate_business_hours(jsonb),public.business_hours_for_date(jsonb,date),public.business_hours_open_at(jsonb,timestamp),public.business_heatmap_events(uuid,text,jsonb,date,date) FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
REVOKE ALL ON FUNCTION public.business_hours_read(uuid),public.business_hours_save(uuid,integer,jsonb),public.manager_business_heatmap(uuid,integer),public.manager_business_heatmap_details(uuid,integer,integer,integer,boolean,integer) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.business_hours_read(uuid),public.business_hours_save(uuid,integer,jsonb),public.manager_business_heatmap(uuid,integer),public.manager_business_heatmap_details(uuid,integer,integer,integer,boolean,integer) TO authenticated;
