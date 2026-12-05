-- Use the canonical card artwork in the local manager home preview.
CREATE OR REPLACE FUNCTION public.business_shared_config(p_business uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_owner uuid;
BEGIN
 IF NOT public.is_business_manager(p_business) THEN RAISE EXCEPTION 'No autorizado'; END IF;
 v_owner:=public.shared_loyalty_owner(p_business);
 IF v_owner=p_business THEN RETURN NULL; END IF;
 RETURN (SELECT jsonb_build_object('id',b.id,'name',b.name,'program',to_jsonb(p),'card_business',jsonb_build_object('id',b.id,'name',b.name,'slug',b.slug,'currency',b.currency,'description',b.description,'category',b.category,'logo_url',b.logo_url,'accent_color',b.accent_color,'card_background',b.card_background,'card_text',b.card_text,'card_text_color',b.card_text_color,'card_title_font',b.card_title_font,'stamp_color',b.stamp_color,'stamp_icon',b.stamp_icon,'stamp_image_url',b.stamp_image_url,'card_logo_scale',b.card_logo_scale,'card_logo_x',b.card_logo_x,'card_logo_y',b.card_logo_y,'public_listing',b.public_listing,'active',b.active))
 FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id WHERE b.id=v_owner);
END $$;
