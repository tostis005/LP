-- Card artwork only: the existing shared wallets, branches, menus and logos remain unchanged.
-- Both source photographs are published by the relevant brand or its Mexican delivery listing.
UPDATE public.businesses b SET card_photo_url = CASE
 WHEN b.slug='showcase-arturos' OR EXISTS(SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=b.id AND a.alias='showcase-arturos')
 THEN 'https://api.arturos.com.ve/images/1767379275073.jpeg'
 ELSE 'https://web.didiglobal.com/_next/image/?q=75&url=https%3A%2F%2Fimg0.didiglobal.com%2Fstatic%2Fsoda_public%2Fdo1_idFFlGAd5ZP5CNSJi3x7&w=3840'
 END
 WHERE b.slug IN ('showcase-arturos','showcase-el-pollo-loco')
 OR EXISTS(SELECT 1 FROM public.business_slug_aliases a WHERE a.business_id=b.id AND a.alias IN ('showcase-arturos','showcase-el-pollo-loco'));
