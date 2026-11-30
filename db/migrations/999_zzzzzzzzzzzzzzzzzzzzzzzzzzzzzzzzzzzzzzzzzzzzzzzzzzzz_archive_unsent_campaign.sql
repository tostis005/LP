-- Archive only drafts, preserving every existing campaign charge and delivery record.
CREATE FUNCTION public.archive_unsent_offer(p_business uuid,p_offer uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.business_offers%rowtype;
BEGIN
 IF NOT coalesce(public.is_business_manager(p_business),false) THEN RAISE EXCEPTION 'No autorizado' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.business_offers WHERE id=p_offer AND business_id=p_business AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Campaña no disponible'; END IF;
 IF EXISTS(SELECT 1 FROM public.automation_rules WHERE offer_id=p_offer) THEN RAISE EXCEPTION 'Gestiona esta campaña desde las automáticas'; END IF;
 PERFORM 1 FROM public.marketing_campaigns WHERE offer_id=p_offer FOR UPDATE;
 PERFORM 1 FROM public.push_campaigns WHERE id=o.push_campaign_id FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.offer_campaign_charges WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.offer_receipts WHERE offer_id=p_offer)
 OR EXISTS(SELECT 1 FROM public.marketing_campaigns WHERE offer_id=p_offer AND status<>'draft')
 OR EXISTS(SELECT 1 FROM public.push_campaigns WHERE id=o.push_campaign_id AND status<>'draft')
 THEN RAISE EXCEPTION 'No se puede eliminar una campaña confirmada o enviada'; END IF;
 UPDATE public.business_offers SET archived_at=now() WHERE id=p_offer;
 UPDATE public.growth_campaigns SET owner_archived_at=now(),disabled_at=coalesce(disabled_at,now())
 WHERE offer_id=p_offer AND receipt_required AND business_id=p_business;
END $$;
REVOKE ALL ON FUNCTION public.archive_unsent_offer(uuid,uuid) FROM PUBLIC,anon,lp_api,lp_auth;
GRANT EXECUTE ON FUNCTION public.archive_unsent_offer(uuid,uuid) TO authenticated;
