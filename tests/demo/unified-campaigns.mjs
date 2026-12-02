import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
const migration=read("db/migrations/300_unified_campaign_charges.sql");
const quote=read("app/api/local/offers/pricing/route.ts");
const send=read("app/api/local/offers/send/route.ts");
const form=read("components/BusinessOffersPanel.tsx");
const app=read("components/BusinessWorkspace.tsx");
const usage=read("app/negocio/facturacion/page.tsx");
const admin=read("components/AdminCampaignCharges.tsx");
const adminPage=read("components/AdminWorkspace.tsx");
const adminApi=read("app/api/local/admin/campaign-charges/route.ts");
const getOffer=read("app/api/local/offers/route.ts");
const data=read("lib/server/data-api.ts");
for(const token of ["CREATE TABLE public.offer_campaign_charges","PRIMARY KEY(offer_id,channel)",
 "GRANT SELECT ON public.offer_campaign_charges TO authenticated",
 "public.confirm_offer_campaign","FOR UPDATE","FOR SHARE","p_expected_total",
 "public.queue_business_campaign","public.business_queue_push_campaign","INSERT INTO public.offer_campaign_charges",
 "NOT EXISTS(SELECT 1 FROM public.offer_campaign_charges"]){
 assert.ok(migration.includes(token),"Falta seguridad/contabilidad: "+token);
}
const audience=read("db/migrations/999_zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_campaign_audiences.sql");
assert.match(quote,/campaign_audience_preview/);
assert.match(audience,/campaign_audience_targets/);
assert.match(audience,/offer_audience_members/);
assert.match(audience,/offer_audience_allows/);
assert.match(audience,/jsonb_build_object\('recipients',s.emails/);
assert.match(audience,/jsonb_build_object\('recipients',s.whatsapp/);
assert.match(audience,/jsonb_build_object\('recipients',s.pushes/);
assert.match(audience,/p_expected_hash/);
assert.match(quote,/unit_price_cents/);
assert.match(send,/action==="confirm"/);
assert.match(send,/"confirm","resume"/);
assert.match(send,/confirm_offer_campaign/);
assert.match(send,/expected_total_cents/);
assert.match(getOffer,/confirmed_cents/);
assert.match(form,/type="checkbox"/);
assert.match(form,/Precio total de la campaña/);
assert.match(form,/PRECIO TOTAL DE LA CAMPAÑA/);
assert.match(form,/Confirmar y enviar/);
assert.match(form,/api\/local\/offers\/pricing/);
assert.match(form,/api\/local\/offers\/send/);
assert.match(form,/Continuar envío/);
assert.match(form,/<CampaignAudienceBuilder/);assert.match(form,/overBudget/);
assert.match(app,/standaloneDrafts/);
assert.match(usage,/offer_campaign_charges/);
assert.match(usage,/Pendiente de facturar/);
assert.match(data,/offer_campaign_charges/);
assert.match(admin,/Exportar CSV/);
assert.match(read("lib/admin-sections.ts"),/Facturación campañas/);
assert.match(adminApi,/public\.is_platform_admin\(\)/);
assert.match(adminApi,/invoiced_at=now\(\)/);
console.log("OK: campaña unificada, precio por canal, confirmación atómica y registro para factura sin duplicar cargos.");

assert.match(read("db/migrations/310_campaign_types_dates.sql"),/valid_from/);
assert.match(form,/Tipo de campaña/);
assert.doesNotMatch(form,/Guardar borrador/);
assert.match(read("components/CustomerInboxBell.tsx"),/kreyv-unread-badge/);

// The same editor for owner/admin keeps all four sections mounted and opened initially.
const composer=form.slice(form.indexOf("{creating&&<form"),form.indexOf("</form>}",form.indexOf("{creating&&<form")));
const steps=[...composer.matchAll(/<CampaignSection step="(\d+)" title="([^"]+)"/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(steps,[["01","¿Qué quieres comunicar?"],["02","Vigencia de la promoción"],["03","Audiencia"],["04","Canales de envío"]]);
assert.match(form,/<details className="kreyv-campaign-section" open>/);
assert.match(form,/<summary className="kreyv-editor-section"/);
assert.match(form,/onInvalidCapture=.*setAttribute\("open",""\)/);
assert.ok(composer.indexOf("Imagen de la campaña")<composer.indexOf("</CampaignSection>"));
assert.ok(composer.indexOf("<CampaignIncentiveEditor")<composer.indexOf("</CampaignSection>"));
assert.ok(composer.indexOf("<CampaignAudienceBuilder")<composer.indexOf('aria-label="Canales de envío"'));
assert.ok(composer.lastIndexOf("</CampaignSection>")<composer.indexOf('className="kreyv-price-summary"'));
assert.match(read("app/offers.css"),/\.kreyv-campaign-section\[open\] .kreyv-section-chevron/);
console.log("OK: four consistently styled, independently collapsible campaign sections and separate price.");

assert.match(form,/const creating=showEditor;/);assert.match(form,/action:detailId\?"edit"/);assert.match(form,/Eliminar campaña/);assert.match(getOffer,/public.archive_manual_offer/);assert.match(getOffer,/public.edit_manual_offer/);

const campaignList=form.slice(form.indexOf("{!creating&&!!offers.length"));
assert.match(campaignList,/className="kreyv-offer-list-actions"/);
assert.match(campaignList,/aria-label=\{"Eliminar campaña "\+offer.title\}/);
assert.match(campaignList,/disabled=\{busy\|\|pending\}[\s\S]*?onClick=\{\(\)=>void removeDraft\(offer\)\}/);
assert.match(form,/const hasHistory=Number\(offer.charged_channels/);
assert.match(form,/action:"archive_campaign",business_id:businessId,offer_id:offer.id/);
assert.match(form,/setOffers\(current=>current.filter\(o=>o.id!==offer.id\)\)/);
assert.match(form,/if\(detailId===offer.id\)closeDetail\(\)/);
assert.match(read("app/offers.css"),/\.kreyv-offer-list-actions .campaign-delete-action/);
console.log("OK: direct campaign list deletion, history-aware confirmation and pending-send protection.");

assert.doesNotMatch(form,/Actualizar destinatarios/);
assert.match(form,/!locked&&!!priceError&&<button[\s\S]*?Reintentar cálculo/);
assert.match(form,/setTimeout\(\(\)=>void loadPricing\(JSON.parse\(audienceKey\)\)/);
const createForm=form.slice(form.indexOf("async function create("),form.indexOf('return <section className="panel-card kreyv-offers-panel">'));
assert.match(createForm,/const fresh=saveOnly\|\|detailId\?null:await loadPricing\(audience\)/);
assert.ok(createForm.indexOf("await loadPricing(audience)")<createForm.indexOf("window.confirm("));
assert.match(createForm,/const amount=fresh\?totalFor\(selected,fresh\):0/);
assert.match(createForm,/expected_total_cents:fresh\?amount:undefined,audience_hash:fresh\?\.hash/);
assert.match(getOffer,/public\.confirm_offer_campaign/);
console.log("OK: automatic audience pricing, retry only on error, refreshed quote before confirmation.");
