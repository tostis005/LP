-- Optional, permanent membership levels for point programs. No existing program is enabled.
ALTER TABLE public.loyalty_programs ADD COLUMN IF NOT EXISTS membership_levels jsonb NOT NULL DEFAULT '{"enabled":false,"levels":[]}'::jsonb;
ALTER TABLE public.loyalty_memberships ADD COLUMN IF NOT EXISTS membership_level integer NOT NULL DEFAULT 0 CHECK (membership_level BETWEEN 0 AND 49);

CREATE FUNCTION public.membership_level_index(p_config jsonb,p_earned integer,p_previous integer)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public,pg_catalog AS $$
 SELECT greatest(coalesce(p_previous,0),coalesce((
  SELECT max((ordinality-1)::integer)
  FROM jsonb_array_elements(CASE WHEN p_config->>'enabled'='true' THEN p_config->'levels' ELSE '[]'::jsonb END) WITH ORDINALITY AS t(level,ordinality)
  WHERE (level->>'threshold')::integer<=p_earned
 ),0))
$$;

CREATE FUNCTION public.membership_points_rate(p_config jsonb,p_base numeric,p_earned integer,p_previous integer)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path=public,pg_catalog AS $$
 SELECT CASE WHEN p_config->>'enabled'='true'
 THEN coalesce((p_config->'levels'->(public.membership_level_index(p_config,p_earned,p_previous))->>'rate')::numeric,p_base)
 ELSE p_base END
$$;

CREATE FUNCTION public.validate_membership_levels() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE cfg jsonb:=NEW.membership_levels; tier jsonb; n integer; i integer:=0; prev_threshold numeric:=-1; prev_rate numeric:=0; threshold numeric; rate numeric;
BEGIN
 IF jsonb_typeof(cfg) IS DISTINCT FROM 'object' OR jsonb_typeof(cfg->'enabled') IS DISTINCT FROM 'boolean' OR jsonb_typeof(cfg->'levels') IS DISTINCT FROM 'array' THEN
  RAISE EXCEPTION 'Configuración de membresías inválida';
 END IF;
 n:=jsonb_array_length(cfg->'levels');
 IF n>50 OR (cfg->>'enabled'='true' AND (n=0 OR NEW.type<>'points')) THEN RAISE EXCEPTION 'Configura de 1 a 50 niveles para una tarjeta de puntos'; END IF;
 FOR tier IN SELECT value FROM jsonb_array_elements(cfg->'levels') LOOP
  IF jsonb_typeof(tier) IS DISTINCT FROM 'object' OR jsonb_typeof(tier->'name') IS DISTINCT FROM 'string'
   OR length(btrim(tier->>'name')) NOT BETWEEN 1 AND 50
   OR jsonb_typeof(tier->'threshold') IS DISTINCT FROM 'number'
   OR jsonb_typeof(tier->'rate') IS DISTINCT FROM 'number'
   OR jsonb_typeof(tier->'color') IS DISTINCT FROM 'string'
   OR (tier->>'color') !~ '^#[0-9a-fA-F]{6}$' THEN RAISE EXCEPTION 'Revisa los datos de cada nivel'; END IF;
  threshold:=(tier->>'threshold')::numeric; rate:=(tier->>'rate')::numeric;
  IF threshold<>trunc(threshold) OR threshold<0 OR threshold>2147483647 OR (i=0 AND threshold<>0) OR threshold<=prev_threshold THEN
   RAISE EXCEPTION 'Los umbrales deben empezar en 0 y aumentar en cada nivel';
  END IF;
  IF rate<0.01 OR rate>100 OR rate<>round(rate,2) OR rate<prev_rate THEN RAISE EXCEPTION 'Las tasas deben ser positivas, de hasta 100 y no disminuir'; END IF;
  IF i=0 AND cfg->>'enabled'='true' AND rate<>NEW.points_per_euro THEN RAISE EXCEPTION 'La tasa inicial debe coincidir con la del programa'; END IF;
  i:=i+1; prev_threshold:=threshold; prev_rate:=rate;
 END LOOP;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_membership_levels BEFORE INSERT OR UPDATE OF membership_levels,type,points_per_euro ON public.loyalty_programs
FOR EACH ROW EXECUTE FUNCTION public.validate_membership_levels();

-- Only the database promotes members. Redemptions and even a corrected purchase
-- never revoke a previously attained level; the historical total remains correct.
CREATE FUNCTION public.advance_membership_level() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
DECLARE cfg jsonb; previous_level integer:=0;
BEGIN
 IF TG_OP='UPDATE' THEN previous_level:=OLD.membership_level; END IF;
 SELECT membership_levels INTO cfg FROM public.loyalty_programs WHERE business_id=NEW.business_id AND type='points';
 NEW.membership_level:=public.membership_level_index(cfg,NEW.total_earned,previous_level);
 RETURN NEW;
END $$;
CREATE TRIGGER advance_membership_level BEFORE INSERT OR UPDATE OF total_earned,membership_level ON public.loyalty_memberships
FOR EACH ROW EXECUTE FUNCTION public.advance_membership_level();

-- Enabling or lowering a threshold promotes existing members from their current
-- historical totals. Lock affected rows before checking removal to serialize with
-- purchases. No deletion of an achieved tier, even while levels are disabled.
CREATE FUNCTION public.refresh_membership_levels() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_catalog AS $$
BEGIN
 IF OLD.membership_levels IS NOT DISTINCT FROM NEW.membership_levels THEN RETURN NEW; END IF;
 PERFORM 1 FROM public.loyalty_memberships WHERE business_id=NEW.business_id ORDER BY id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.loyalty_memberships WHERE business_id=NEW.business_id AND membership_level>=greatest(1,jsonb_array_length(NEW.membership_levels->'levels'))) THEN
  RAISE EXCEPTION 'No puedes eliminar un nivel que algún cliente ya ha alcanzado';
 END IF;
 IF NEW.membership_levels->>'enabled'='true' THEN
  UPDATE public.loyalty_memberships SET membership_level=membership_level
  WHERE business_id=NEW.business_id AND public.membership_level_index(NEW.membership_levels,total_earned,membership_level)>membership_level;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER refresh_membership_levels AFTER UPDATE OF membership_levels ON public.loyalty_programs
FOR EACH ROW EXECUTE FUNCTION public.refresh_membership_levels();

REVOKE ALL ON FUNCTION public.membership_level_index(jsonb,integer,integer),public.membership_points_rate(jsonb,numeric,integer,integer),public.validate_membership_levels(),public.advance_membership_level(),public.refresh_membership_levels() FROM PUBLIC,anon,authenticated,lp_api;

-- Both online and offline awards call this existing, locked, idempotent path.
-- Calculate with the pre-purchase tier; the membership trigger promotes after the award.
CREATE OR REPLACE FUNCTION public.apply_staff_award(p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype;
 v_delta integer; v_ref text; v_growth uuid; v_factor integer;
BEGIN
 SELECT * INTO v_m FROM public.loyalty_memberships WHERE card_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no encontrada'; END IF;
 PERFORM public.assert_staff_capture_access(v_m.business_id,auth.uid(),p_captured_at,p_revision);
 IF NOT EXISTS(SELECT 1 FROM public.businesses WHERE id=v_m.business_id AND active)
 THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 SELECT * INTO v_p FROM public.loyalty_programs WHERE business_id=v_m.business_id;
 IF (v_p.require_purchase_amount OR v_p.type<>'stamps') AND coalesce(p_purchase_cents,0)<1 THEN RAISE EXCEPTION 'Indica el importe de la compra'; END IF;
 IF coalesce(p_purchase_cents,0)<0 OR p_purchase_cents>v_p.max_ticket_cents
 THEN RAISE EXCEPTION 'Importe de compra fuera del límite'; END IF;
 IF v_p.require_ticket_reference AND nullif(btrim(coalesce(p_ticket_ref,'')),'') IS NULL
 THEN RAISE EXCEPTION 'Indica la referencia del ticket'; END IF;
 IF v_p.type='stamps' THEN
  IF p_stamps IS NULL OR p_stamps<1 OR p_stamps>v_p.max_stamps_per_action THEN RAISE EXCEPTION 'Sellos fuera del límite'; END IF;
  v_delta:=p_stamps;
 ELSE
  IF p_purchase_cents<1 THEN RAISE EXCEPTION 'Indica un importe positivo'; END IF;
  v_delta:=CASE WHEN v_p.type='cashback'
   THEN floor(p_purchase_cents::numeric*v_p.cashback_bps/10000)::int
   ELSE floor(p_purchase_cents::numeric*public.membership_points_rate(v_p.membership_levels,v_p.points_per_euro,v_m.total_earned,v_m.membership_level)/100)::int END;
  IF v_delta<1 THEN RAISE EXCEPTION 'Importe demasiado pequeño para generar saldo'; END IF;
 END IF;
 SELECT c.id,c.multiplier INTO v_growth,v_factor FROM public.growth_campaigns c
 WHERE c.business_id=v_m.business_id AND c.kind='multiplier'
 AND coalesce(p_captured_at,now())>=greatest(c.starts_at,c.created_at) AND coalesce(p_captured_at,now())<least(c.ends_at,coalesce(c.disabled_at,c.ends_at))
 AND extract(isodow FROM coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::int=ANY(c.weekdays)
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time>=c.start_time
 AND (coalesce(p_captured_at,now()) AT TIME ZONE c.zone)::time<c.end_time
 ORDER BY c.multiplier DESC,c.created_at,c.id LIMIT 1;
 v_delta:=v_delta*coalesce(v_factor,1);
 v_ref:=nullif(left(btrim(coalesce(p_ticket_ref,'')),100),'');
 INSERT INTO public.loyalty_transactions(business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,captured_at,offline_access_revision,growth_campaign_id)
 VALUES(v_m.business_id,v_m.id,auth.uid(),'earn',v_delta,
   nullif(p_purchase_cents,0),v_ref,p_captured_at,p_revision,v_growth);
 PERFORM set_config('kreyvi.stamp_capture_at',coalesce(p_captured_at,now())::text,true);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 PERFORM set_config('kreyvi.stamp_capture_at','',true);
 RETURN v_m.balance+v_delta;
END $$;
REVOKE ALL ON FUNCTION public.apply_staff_award(uuid,integer,integer,text,timestamptz,uuid) FROM PUBLIC,anon,authenticated,lp_api;
