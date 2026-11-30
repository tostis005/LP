-- Manage the same punctual campaign regardless of its original creation path.
CREATE FUNCTION public.manager_manual_offer_incentive(p_offer uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('kind',g.kind,'prize',g.prize,'prize_options',g.prize_options,'bonus_kind',g.bonus_kind,'bonus_units',g.bonus_units,
 'cap',g.cap,'validity_days',g.validity_days,'zone',g.zone,'participation_frequency',g.participation_frequency,
 'action_url',g.action_url,'action_message',g.action_message,'legacy_link',(NOT g.receipt_required OR EXISTS(SELECT 1 FROM public.business_offers o WHERE o.id=g.offer_id AND o.growth_managed)),'has_history',EXISTS(SELECT 1 FROM public.growth_entries e WHERE e.campaign_id=g.id)
 OR EXISTS(SELECT 1 FROM public.experience_link_responses e WHERE e.campaign_id=g.id))
 FROM public.growth_campaigns g WHERE g.offer_id=p_offer AND g.kind IN ('coupon','wheel','scratch','surprise','review','follow')
 AND g.owner_archived_at IS NULL AND public.is_business_manager(g.business_id)
$$;
CREATE FUNCTION public.archive_manual_offer(p_business uuid,p_offer uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.business_offers%rowtype;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.business_offers WHERE id=p_offer AND business_id=p_business FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF o.archived_at IS NOT NULL THEN RETURN; END IF;
 IF EXISTS(SELECT 1 FROM public.automation_rules WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.growth_campaigns WHERE communication_offer_id=p_offer OR (offer_id=p_offer AND kind NOT IN ('coupon','wheel','scratch','surprise','review','follow'))) THEN RAISE EXCEPTION 'Gestiona esta campaña desde su sección automática'; END IF;
 -- Do not interrupt a provider request in flight. A finalized campaign can always be archived.
 PERFORM 1 FROM public.marketing_campaigns WHERE offer_id=p_offer FOR UPDATE;
 PERFORM 1 FROM public.push_campaigns WHERE id=o.push_campaign_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.marketing_campaigns WHERE offer_id=p_offer AND status IN ('queued','sending'))
 OR EXISTS(SELECT 1 FROM public.push_campaigns WHERE id=o.push_campaign_id AND status IN ('queued','sending'))
 THEN RAISE EXCEPTION 'Hay envíos en proceso. Finaliza el envío antes de eliminar la campaña'; END IF;
 UPDATE public.business_offers SET archived_at=now() WHERE id=p_offer;
 UPDATE public.growth_campaigns SET owner_archived_at=now(),disabled_at=coalesce(disabled_at,now())
 WHERE offer_id=p_offer AND business_id=p_business;
END $$;
-- Drafts may be edited in place. Never modify confirmed messages, charges, or issued rewards.
CREATE FUNCTION public.edit_manual_offer(p_business uuid,p_offer uuid,p_config jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.business_offers%rowtype;g public.growth_campaigns%rowtype;ch text;chs text[];pid uuid;
 t text:=btrim(p_config->>'title');pr text:=btrim(p_config->>'preview');d text:=btrim(p_config->>'details');
 terms_value text:=coalesce(p_config->>'terms',''); k text:=p_config->>'kind'; start_date date:=(p_config->>'valid_from')::date; end_date date:=(p_config->>'valid_until')::date;
 inc jsonb:=p_config->'incentive'; img text:=p_config->>'image_url'; legacy_link boolean:=false;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.business_offers WHERE id=p_offer AND business_id=p_business AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF EXISTS(SELECT 1 FROM public.automation_rules WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.growth_campaigns WHERE communication_offer_id=p_offer OR (offer_id=p_offer AND kind NOT IN ('coupon','wheel','scratch','surprise','review','follow'))) THEN RAISE EXCEPTION 'Gestiona esta campaña desde su sección'; END IF;
 PERFORM 1 FROM public.marketing_campaigns WHERE offer_id=p_offer FOR UPDATE;
 PERFORM 1 FROM public.push_campaigns WHERE id=o.push_campaign_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.offer_campaign_charges WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.marketing_campaigns WHERE offer_id=p_offer AND status<>'draft')
 OR EXISTS(SELECT 1 FROM public.push_campaigns WHERE id=o.push_campaign_id AND status<>'draft') THEN RAISE EXCEPTION 'Los datos del envío confirmado no se pueden modificar'; END IF;
 SELECT * INTO g FROM public.growth_campaigns WHERE offer_id=p_offer FOR UPDATE;
 legacy_link:=coalesce(g.kind IN ('follow','review') AND (NOT g.receipt_required OR o.growth_managed),false);
 IF legacy_link AND (inc->>'kind') IS DISTINCT FROM g.kind THEN RAISE EXCEPTION 'No cambies el tipo de una invitación existente'; END IF;
 IF NOT legacy_link AND (EXISTS(SELECT 1 FROM public.growth_entries WHERE campaign_id=g.id) OR EXISTS(SELECT 1 FROM public.experience_link_responses WHERE campaign_id=g.id))
 THEN RAISE EXCEPTION 'Esta experiencia ya tiene participaciones. Conserva su historial y crea otra campaña'; END IF;
 IF NOT legacy_link AND EXISTS(SELECT 1 FROM public.offer_receipts WHERE offer_id=p_offer) THEN RAISE EXCEPTION 'Esta campaña ya se ha entregado a clientes'; END IF;
 IF coalesce(length(t),0) NOT BETWEEN 3 AND 50 OR coalesce(length(pr),0) NOT BETWEEN 3 AND 120 OR coalesce(length(d),0) NOT BETWEEN 3 AND 6000
 OR length(terms_value)>1500 OR k NOT IN ('offer','notice','news') OR (start_date IS NOT NULL AND end_date<start_date) OR end_date<CURRENT_DATE
 OR (img IS NOT NULL AND img !~ ('^/api/assets/business-assets/'||p_business||'/[a-zA-Z0-9][a-zA-Z0-9._-]{0,140}\.(png|jpe?g|webp)$'))
 THEN RAISE EXCEPTION 'Revisa contenido, imagen y vigencia'; END IF;
 IF jsonb_typeof(p_config->'channels') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Canales inválidos'; END IF;
 SELECT array_agg(DISTINCT value) INTO chs FROM jsonb_array_elements_text(p_config->'channels');
 IF coalesce(cardinality(chs),0)=0 OR NOT chs<@ARRAY['email','whatsapp','push'] THEN RAISE EXCEPTION 'Selecciona canales válidos'; END IF;
 PERFORM public.save_offer_audience(p_offer,p_config->'audience');
 -- No delivered or charged records exist; regenerate only draft channel records and the unissued incentive.
 IF legacy_link THEN
  UPDATE public.growth_campaigns SET title=t,receipt_required=true,action_url=public.experience_link_url(inc->>'action_url'),action_message=public.experience_link_message(g.kind,inc->>'action_message') WHERE id=g.id;
 ELSE
  DELETE FROM public.growth_campaigns WHERE offer_id=p_offer;
 END IF;
 UPDATE public.business_offers SET title=t,preview=pr,details=d,terms=terms_value,kind=k,valid_from=start_date,valid_until=end_date,image_url=img,growth_managed=CASE WHEN legacy_link THEN o.growth_managed ELSE false END,growth_attached=CASE WHEN legacy_link THEN o.growth_attached ELSE false END,push_campaign_id=NULL WHERE id=p_offer;
 DELETE FROM public.marketing_campaigns WHERE offer_id=p_offer AND status='draft';
 DELETE FROM public.push_campaigns WHERE id=o.push_campaign_id AND status='draft';
 IF NOT legacy_link AND inc IS NOT NULL AND inc<>'null'::jsonb THEN
  PERFORM public.growth_manage(p_business,inc||jsonb_build_object('action','create','title',t,'offer_id',p_offer,'start',coalesce(start_date,CURRENT_DATE),'end',coalesce(end_date,CURRENT_DATE+30)));
 END IF;
 FOREACH ch IN ARRAY chs LOOP
  IF ch='push' THEN
   pid:=public.business_save_push_campaign(p_business,t,pr,NULL);
   UPDATE public.business_offers SET push_campaign_id=pid WHERE id=p_offer;
  ELSE
   INSERT INTO public.marketing_campaigns(business_id,created_by,subject,body_text,channel,status,template_name,template_language,offer_id)
   VALUES(p_business,auth.uid(),t,CASE WHEN ch='email' THEN d||CASE WHEN terms_value<>'' THEN E'\n\nCondiciones: '||terms_value ELSE '' END ELSE pr END,
    ch,'draft',CASE WHEN ch='whatsapp' THEN p_config->>'template_name' END,CASE WHEN ch='whatsapp' THEN p_config->>'template_language' END,p_offer);
  END IF;
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.manager_manual_offer_incentive(uuid),public.archive_manual_offer(uuid,uuid),public.edit_manual_offer(uuid,uuid,jsonb) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.manager_manual_offer_incentive(uuid),public.archive_manual_offer(uuid,uuid),public.edit_manual_offer(uuid,uuid,jsonb) TO authenticated;
