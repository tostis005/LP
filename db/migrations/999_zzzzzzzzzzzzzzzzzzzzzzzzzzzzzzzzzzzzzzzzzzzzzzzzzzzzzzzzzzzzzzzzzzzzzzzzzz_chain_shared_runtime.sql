-- Shared program runtime. Activation is deliberately not exposed in the API
-- until every checkout, customer and reward path is integrated and tested.
CREATE TABLE public.shared_loyalty_locations(
 location_id uuid PRIMARY KEY REFERENCES public.businesses(id),
 program_business_id uuid NOT NULL REFERENCES public.businesses(id),
 activated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(location_id<>program_business_id)
);
ALTER TABLE public.shared_loyalty_locations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shared_loyalty_locations FROM PUBLIC,anon,authenticated,lp_api;

CREATE OR REPLACE FUNCTION public.shared_loyalty_owner(p_location uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT coalesce((SELECT s.program_business_id FROM public.shared_loyalty_locations s WHERE s.location_id=p_location),p_location);
$$;
REVOKE ALL ON FUNCTION public.shared_loyalty_owner(uuid) FROM PUBLIC,anon,authenticated,lp_api;

CREATE OR REPLACE FUNCTION public.loyalty_location_matches(p_program uuid,p_location uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_location AND b.active)
 AND EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_program AND b.active)
 AND public.shared_loyalty_owner(p_location)=p_program
 AND (p_location=p_program OR EXISTS(
  SELECT 1 FROM public.businesses b JOIN public.businesses root ON root.id=p_program
  WHERE b.id=p_location AND b.parent_business_id=p_program AND b.currency=root.currency
 ));
$$;
REVOKE ALL ON FUNCTION public.loyalty_location_matches(uuid,uuid) FROM PUBLIC,anon,authenticated,lp_api;

-- Internal activation; no existing local cards can be silently merged.
CREATE OR REPLACE FUNCTION public.activate_shared_loyalty_program(p_business uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE plan jsonb; v_root uuid; v_ids uuid[];
BEGIN
 IF NOT public.is_platform_admin() THEN RAISE EXCEPTION 'No autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(71934211);
 LOCK TABLE public.loyalty_memberships IN SHARE ROW EXCLUSIVE MODE;
 plan:=public.admin_shared_program_plan(p_business,NULL);
 v_root:=(plan->>'root')::uuid;
 IF NOT (plan->>'saved')::boolean OR NOT (plan->>'root_published')::boolean
 OR (plan->>'incompatible')::integer<>0 OR (plan->>'outside_group')::integer<>0
 OR (plan->>'existing_branch_cards')::integer<>0 THEN
  RAISE EXCEPTION 'La configuración no está lista o contiene tarjetas que requieren migración';
 END IF;
 SELECT array_agg(x::uuid) INTO v_ids FROM jsonb_array_elements_text(plan->'selected') x;
 IF EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=v_root OR s.location_id=ANY(v_ids) OR s.program_business_id=ANY(v_ids)) THEN
  RAISE EXCEPTION 'El programa ya está activo; no se puede cambiar sin migración';
 END IF;
 INSERT INTO public.shared_loyalty_locations(location_id,program_business_id)
 SELECT x,v_root FROM unnest(v_ids) x WHERE x<>v_root;
END $$;
REVOKE ALL ON FUNCTION public.activate_shared_loyalty_program(uuid) FROM PUBLIC,anon,authenticated,lp_api;

-- Protect active relationships and currency. Local cards cannot be inserted
-- through legacy direct joins while a common program owns the location.
CREATE FUNCTION public.guard_shared_loyalty_business() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF (NEW.parent_business_id IS DISTINCT FROM OLD.parent_business_id OR NEW.currency IS DISTINCT FROM OLD.currency)
 AND EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.location_id=OLD.id OR s.program_business_id=OLD.id)
 THEN RAISE EXCEPTION 'No se puede cambiar la estructura o moneda de un programa compartido activo'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_shared_loyalty_business BEFORE UPDATE OF parent_business_id,currency ON public.businesses
 FOR EACH ROW EXECUTE FUNCTION public.guard_shared_loyalty_business();
CREATE FUNCTION public.guard_shared_local_membership() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF public.shared_loyalty_owner(NEW.business_id)<>NEW.business_id THEN RAISE EXCEPTION 'Este local utiliza el programa común'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_shared_local_membership BEFORE INSERT OR UPDATE OF business_id ON public.loyalty_memberships
 FOR EACH ROW EXECUTE FUNCTION public.guard_shared_local_membership();

CREATE OR REPLACE FUNCTION public.join_program(p_business uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Identifícate con una cuenta de cliente para unirte'; END IF;
 IF public.is_platform_admin() OR EXISTS(
  SELECT 1 FROM public.business_members bm WHERE bm.user_id=auth.uid() AND bm.active
 ) THEN
  RAISE EXCEPTION 'Para guardar tarjetas necesitas una cuenta de cliente independiente';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.active AND b.public_listing)
 THEN RAISE EXCEPTION 'Este programa aún no está publicado'; END IF;
 -- Serialize activation with customer enrollment; a branch never receives a second card.
 PERFORM pg_advisory_xact_lock_shared(71934211);
 p_business:=public.shared_loyalty_owner(p_business);
 IF NOT EXISTS(SELECT 1 FROM public.businesses b WHERE b.id=p_business AND b.active AND b.public_listing)
 THEN RAISE EXCEPTION 'Este programa aún no está publicado'; END IF;
 INSERT INTO public.loyalty_memberships(business_id,customer_id)
 VALUES(p_business,auth.uid()) ON CONFLICT(business_id,customer_id) DO NOTHING;
 SELECT id INTO v_id FROM public.loyalty_memberships
 WHERE business_id=p_business AND customer_id=auth.uid();
 RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.join_program_with_notifications(
 p_business uuid,p_opted_in boolean
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;v_global boolean;v_signup boolean;v_existing boolean;v_owner uuid;
BEGIN
 IF p_opted_in IS NULL THEN RAISE EXCEPTION 'Selecciona una preferencia válida'; END IF;
 PERFORM pg_advisory_xact_lock_shared(71934211);
 v_owner:=public.shared_loyalty_owner(p_business);
 SELECT EXISTS(SELECT 1 FROM public.loyalty_memberships m
  WHERE m.customer_id=auth.uid() AND m.business_id=v_owner) INTO v_existing;
 v_id:=public.join_program(p_business);
 -- Repetir el alta nunca modifica una preferencia guardada.
 IF v_existing THEN RETURN v_id; END IF;
 SELECT c.global_business_opt_in INTO v_global FROM public.marketing_consents c
 WHERE c.customer_id=auth.uid() AND c.business_id IS NULL;
 IF v_global IS NULL THEN
  SELECT CASE WHEN u.raw_user_meta_data->>'card_notifications_opt_in'='true' THEN true
              WHEN u.raw_user_meta_data->>'card_notifications_opt_in'='false' THEN false
              ELSE NULL END INTO v_signup
  FROM auth.users u WHERE u.id=auth.uid();
  -- Un primer alta no concede permisos comerciales sobre otras tarjetas.
  -- Solo se conserva una decisión global previa o el rechazo inicial.
  IF v_signup IS NOT NULL OR NOT p_opted_in THEN
   INSERT INTO public.marketing_consents(
    customer_id,business_id,opted_in,whatsapp_opted_in,push_opted_in,global_business_opt_in
   ) VALUES(auth.uid(),NULL,false,false,false,coalesce(v_signup,false))
   ON CONFLICT(customer_id) WHERE business_id IS NULL
   DO UPDATE SET global_business_opt_in=EXCLUDED.global_business_opt_in,updated_at=now()
   WHERE public.marketing_consents.global_business_opt_in IS NULL;
  END IF;
 END IF;
 IF p_opted_in THEN
  INSERT INTO public.marketing_consents(
   customer_id,business_id,opted_in,whatsapp_opted_in,push_opted_in
  ) VALUES(auth.uid(),v_owner,true,true,true)
  ON CONFLICT(customer_id,business_id) WHERE business_id IS NOT NULL DO NOTHING;
 END IF;
 RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.set_loyalty_operation_business()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_original uuid;
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.operation_business_id IS DISTINCT FROM OLD.operation_business_id THEN
   RAISE EXCEPTION 'No se puede cambiar el establecimiento de una operación registrada';
  END IF;
  RETURN NEW;
 END IF;
 IF NEW.reversal_of IS NOT NULL THEN
  SELECT coalesce(t.operation_business_id,t.business_id) INTO v_original
  FROM public.loyalty_transactions t WHERE t.id=NEW.reversal_of;
  IF v_original IS NULL THEN RAISE EXCEPTION 'Operación original no encontrada'; END IF;
 ELSE
  v_original:=coalesce(NEW.operation_business_id,NEW.business_id);
  IF NOT public.loyalty_location_matches(NEW.business_id,v_original) THEN
   RAISE EXCEPTION 'La tarjeta no pertenece a este establecimiento';
  END IF;
 END IF;
 IF NEW.operation_business_id IS NOT NULL AND NEW.operation_business_id<>v_original THEN
  RAISE EXCEPTION 'La tarjeta compartida todavía no está habilitada para otras sucursales';
 END IF;
 NEW.operation_business_id:=v_original;
 RETURN NEW;
END $$;

-- The award trigger executes before the attribution trigger, so both use an
-- explicitly supplied location or the historical default. Ticket uniqueness and
-- employee daily limits are per physical establishment, not per brand.
DROP INDEX IF EXISTS public.transaction_ticket_unique;
CREATE UNIQUE INDEX transaction_ticket_unique ON public.loyalty_transactions((coalesce(operation_business_id,business_id)),ticket_ref)
 WHERE ticket_ref IS NOT NULL AND kind='earn';
CREATE OR REPLACE FUNCTION public.guard_loyalty_award()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_limit integer; v_require boolean; v_gap integer; v_count bigint; v_start timestamptz; v_at timestamptz;
BEGIN
 IF NEW.kind<>'earn' THEN RETURN NEW; END IF;
 IF auth.uid() IS NULL OR NEW.employee_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'El empleado no coincide con la sesión'; END IF;
 -- El bloqueo serializa con bajas y cambios de rol.
 PERFORM public.assert_staff_capture_access(coalesce(NEW.operation_business_id,NEW.business_id),NEW.employee_id,NEW.captured_at,NEW.offline_access_revision);
 SELECT max_daily_awards_per_employee,require_ticket_reference,min_seconds_between_awards INTO v_limit,v_require,v_gap
 FROM public.loyalty_programs WHERE business_id=NEW.business_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Programa inexistente'; END IF;
 IF v_require AND nullif(btrim(coalesce(NEW.ticket_ref,'')),'') IS NULL THEN RAISE EXCEPTION 'Este negocio requiere la referencia del ticket'; END IF;
 v_at:=coalesce(NEW.captured_at,NEW.created_at);
 PERFORM pg_advisory_xact_lock(hashtext(coalesce(NEW.operation_business_id,NEW.business_id)::text),hashtext(NEW.employee_id::text));
 IF v_gap>0 AND EXISTS(SELECT 1 FROM public.loyalty_transactions t WHERE t.membership_id=NEW.membership_id AND t.kind='earn'
  AND coalesce(t.captured_at,t.created_at)>v_at-make_interval(secs=>v_gap)
  AND coalesce(t.captured_at,t.created_at)<v_at+make_interval(secs=>v_gap))
 THEN RAISE EXCEPTION 'Espera antes de registrar otra compra en esta tarjeta'; END IF;
 v_start:=date_trunc('day',v_at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
 SELECT count(*) INTO v_count FROM public.loyalty_transactions WHERE coalesce(operation_business_id,business_id)=coalesce(NEW.operation_business_id,NEW.business_id) AND employee_id=NEW.employee_id AND kind='earn'
 AND coalesce(captured_at,created_at)>=v_start AND coalesce(captured_at,created_at)<v_start+interval '1 day';
 IF v_count>=v_limit THEN RAISE EXCEPTION 'Se ha alcanzado el máximo diario de operaciones de este empleado'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.apply_staff_award_at(p_location uuid,p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype;
 v_delta integer; v_ref text; v_growth uuid; v_factor integer;
BEGIN
 SELECT * INTO v_m FROM public.loyalty_memberships WHERE card_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Tarjeta no encontrada'; END IF;
 p_location:=coalesce(p_location,v_m.business_id);
 IF NOT public.loyalty_location_matches(v_m.business_id,p_location) THEN RAISE EXCEPTION 'La tarjeta no pertenece a este establecimiento'; END IF;
 PERFORM public.assert_staff_capture_access(p_location,auth.uid(),p_captured_at,p_revision);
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
   ELSE floor(p_purchase_cents::numeric*v_p.points_per_euro/100)::int END;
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
 INSERT INTO public.loyalty_transactions(business_id,operation_business_id,membership_id,employee_id,kind,amount_delta,purchase_cents,ticket_ref,captured_at,offline_access_revision,growth_campaign_id)
 VALUES(v_m.business_id,p_location,v_m.id,auth.uid(),'earn',v_delta,
   nullif(p_purchase_cents,0),v_ref,p_captured_at,p_revision,v_growth);
 PERFORM set_config('kreyvi.stamp_capture_at',coalesce(p_captured_at,now())::text,true);
 UPDATE public.loyalty_memberships
  SET balance=balance+v_delta,total_earned=total_earned+v_delta WHERE id=v_m.id;
 PERFORM set_config('kreyvi.stamp_capture_at','',true);
 RETURN v_m.balance+v_delta;
END $$;
REVOKE ALL ON FUNCTION public.apply_staff_award_at(uuid,uuid,integer,integer,text,timestamptz,uuid) FROM PUBLIC,anon,authenticated,lp_api;
CREATE OR REPLACE FUNCTION public.apply_staff_award(p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 SELECT public.apply_staff_award_at(NULL,p_token,p_purchase_cents,p_stamps,p_ticket_ref,p_captured_at,p_revision);
$$;
CREATE OR REPLACE FUNCTION public.staff_sync_award(p_operation uuid,p_actor uuid,p_business uuid,p_token uuid,p_purchase_cents integer,p_stamps integer,p_ticket_ref text,p_captured_at timestamptz,p_revision uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.offline_award_receipts%rowtype; v_balance integer; v_joined timestamptz;
BEGIN
 IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_actor THEN RAISE EXCEPTION 'Sesión o permisos no válidos para sincronizar'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_operation::text,0));
 SELECT * INTO r FROM public.offline_award_receipts WHERE operation_id=p_operation;
 IF FOUND THEN
  IF r.actor_id IS DISTINCT FROM p_actor OR r.business_id IS DISTINCT FROM p_business OR r.card_token IS DISTINCT FROM p_token
   OR r.purchase_cents IS DISTINCT FROM p_purchase_cents OR r.stamps IS DISTINCT FROM p_stamps
   OR r.ticket_ref IS DISTINCT FROM p_ticket_ref OR r.captured_at IS DISTINCT FROM p_captured_at OR r.revision IS DISTINCT FROM p_revision
  THEN RAISE EXCEPTION 'Identificador de operación ya utilizado'; END IF;
  RETURN r.balance;
 END IF;
 IF p_revision IS NULL THEN RAISE EXCEPTION 'Falta la autorización offline'; END IF;
 PERFORM public.assert_staff_capture_access(p_business,p_actor,p_captured_at,p_revision);
 IF p_captured_at IS NULL OR p_captured_at>clock_timestamp()+interval '5 minutes'
 THEN RAISE EXCEPTION 'Fecha de compra no válida'; END IF;
 SELECT created_at INTO v_joined FROM public.loyalty_memberships WHERE card_token=p_token AND public.loyalty_location_matches(business_id,p_business);
 IF NOT FOUND THEN RAISE EXCEPTION 'La tarjeta no pertenece a este establecimiento'; END IF;
 IF p_captured_at<date_trunc('milliseconds',v_joined) THEN RAISE EXCEPTION 'Fecha anterior a la autorización o al alta de la tarjeta'; END IF;
 -- Misma lógica de saldo y controles que online, pero por hora de captura.
 v_balance:=public.apply_staff_award_at(p_business,p_token,p_purchase_cents,p_stamps,p_ticket_ref,p_captured_at,p_revision);
 INSERT INTO public.offline_award_receipts(operation_id,actor_id,business_id,card_token,purchase_cents,stamps,ticket_ref,captured_at,balance,revision)
 VALUES(p_operation,p_actor,p_business,p_token,p_purchase_cents,p_stamps,p_ticket_ref,p_captured_at,v_balance,p_revision);
 RETURN v_balance;
END $$;

-- Only the selected physical establishment is authorized. The common account
-- stays locked for balance changes; the existing triggers issue rewards and
-- keep immutable redemption history. No manager or staff RLS grant is widened.
create or replace function public.staff_redeem_card_at(p_location uuid,p_token uuid,p_cashback_cents integer,p_reward_option uuid)
returns integer language plpgsql security definer set search_path=public as $$
declare v_m public.loyalty_memberships%rowtype; v_p public.loyalty_programs%rowtype; v_cost int; v_tx uuid; o public.reward_options%rowtype;
begin
 select * into v_m from public.loyalty_memberships where card_token=p_token for update;
 if not found then raise exception 'Tarjeta no encontrada'; end if;
 p_location:=coalesce(p_location,v_m.business_id);
 if not public.loyalty_location_matches(v_m.business_id,p_location) or not public.is_business_staff(p_location) or not exists(select 1 from public.businesses where id=v_m.business_id and active)
 then raise exception 'Acceso denegado'; end if;
 PERFORM public.assert_staff_capture_access(p_location,auth.uid(),NULL,NULL);
 select * into v_p from public.loyalty_programs where business_id=v_m.business_id;
 if p_reward_option is not null then
  select * into o from public.reward_options where id=p_reward_option and business_id=v_m.business_id and active;
  if not found then raise exception 'Recompensa no disponible'; end if;
 elsif exists(select 1 from public.reward_options where business_id=v_m.business_id and active) then
  raise exception 'Selecciona una de las recompensas disponibles';
 end if;
 v_cost:=case when v_p.type='cashback' then p_cashback_cents else v_p.reward_cost end;
 if v_cost is null or v_cost<=0 then raise exception 'Indica cuánto cashback canjear'; end if;
 if v_m.balance<v_cost then raise exception 'Saldo insuficiente'; end if;
 insert into public.loyalty_transactions(business_id,operation_business_id,membership_id,employee_id,kind,amount_delta)
 values(v_m.business_id,p_location,v_m.id,auth.uid(),'redeem',-v_cost) returning id into v_tx;
 if p_reward_option is not null then
  update public.reward_redemptions set reward_option_id=o.id,reward_label=o.label,retail_cents=o.retail_cents,cost_cents=o.cost_cents where transaction_id=v_tx;
 end if;
 update public.loyalty_memberships set balance=balance-v_cost where id=v_m.id;
 return v_m.balance-v_cost;
end; $$;
REVOKE ALL ON FUNCTION public.staff_redeem_card_at(uuid,uuid,integer,uuid) FROM PUBLIC,anon,authenticated,lp_api;
CREATE FUNCTION public.staff_shared_redeem(p_location uuid,p_token uuid,p_cashback_cents integer,p_reward_option uuid,p_voucher boolean)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype; v public.reward_vouchers%rowtype; p public.loyalty_programs%rowtype; v_balance integer;
BEGIN
 IF NOT public.is_business_staff(p_location) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 IF p_voucher IS TRUE THEN
  SELECT * INTO v FROM public.reward_vouchers WHERE token=p_token AND status='issued';
  IF NOT FOUND THEN RAISE EXCEPTION 'QR no disponible o ya canjeado'; END IF;
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=v.membership_id FOR UPDATE;
  SELECT * INTO v FROM public.reward_vouchers WHERE id=v.id AND status='issued' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'QR no disponible o ya canjeado'; END IF;
  IF NOT public.loyalty_location_matches(m.business_id,p_location) OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=m.business_id)
   THEN RAISE EXCEPTION 'Tarjeta no disponible'; END IF;
  SELECT * INTO p FROM public.loyalty_programs WHERE business_id=m.business_id;
  UPDATE public.reward_vouchers SET status='redeemed',redeemed_at=now(),redeemed_by=auth.uid() WHERE id=v.id;
  RETURN public.staff_redeem_card_at(p_location,m.card_token,CASE WHEN p.type='cashback' THEN p.reward_cost ELSE NULL END,p_reward_option);
 END IF;
 SELECT * INTO m FROM public.loyalty_memberships WHERE card_token=p_token;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=m.business_id)
  THEN RAISE EXCEPTION 'Tarjeta no disponible'; END IF;
 RETURN public.staff_redeem_card_at(p_location,p_token,p_cashback_cents,p_reward_option);
END $$;
REVOKE ALL ON FUNCTION public.staff_shared_redeem(uuid,uuid,integer,uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_shared_redeem(uuid,uuid,integer,uuid,boolean) TO authenticated;

-- Existing employee access is the only authorization. Return a minimal card
-- projection and allowed checkout locations instead of granting root-table RLS.
CREATE FUNCTION public.staff_shared_card(p_token uuid,p_voucher boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.loyalty_memberships%rowtype; v public.reward_vouchers%rowtype; p public.loyalty_programs%rowtype; b public.businesses%rowtype; locations jsonb;
BEGIN
 IF p_voucher IS TRUE THEN
  SELECT * INTO v FROM public.reward_vouchers WHERE token=p_token AND status='issued';
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO m FROM public.loyalty_memberships WHERE id=v.membership_id;
 ELSE
  SELECT * INTO m FROM public.loyalty_memberships WHERE card_token=p_token;
 END IF;
 IF m.id IS NULL OR NOT EXISTS(SELECT 1 FROM public.shared_loyalty_locations s WHERE s.program_business_id=m.business_id) THEN RETURN NULL; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',l.id,'name',l.name) ORDER BY l.name,l.id),'[]'::jsonb) INTO locations
 FROM public.businesses l WHERE public.loyalty_location_matches(m.business_id,l.id) AND public.is_business_staff(l.id);
 IF jsonb_array_length(locations)=0 THEN RETURN NULL; END IF;
 SELECT * INTO p FROM public.loyalty_programs WHERE business_id=m.business_id;
 SELECT * INTO b FROM public.businesses WHERE id=m.business_id;
 IF p_voucher IS TRUE AND (p.reward_cost<=0 OR m.balance<p.reward_cost) THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('membership_id',m.id,'business_id',b.id,'business_name',b.name,'customer_name',
  coalesce((SELECT nullif(pr.full_name,'') FROM public.profiles pr WHERE pr.id=m.customer_id),'Cliente'),
  'program_type',p.type,'balance',m.balance,'reward_label',p.reward_label,'reward_cost',p.reward_cost,'voucher_id',v.id,
  'require_purchase_amount',p.require_purchase_amount,'require_ticket_reference',p.require_ticket_reference,
  'max_stamps_per_action',p.max_stamps_per_action,'currency',b.currency,'locations',locations,
  'rewards',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',o.id,'label',o.label,'retail_cents',o.retail_cents) ORDER BY o.position,o.label),'[]'::jsonb) FROM public.reward_options o WHERE o.business_id=b.id AND o.active));
END $$;
REVOKE ALL ON FUNCTION public.staff_shared_card(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.staff_shared_card(uuid,boolean) TO authenticated;
