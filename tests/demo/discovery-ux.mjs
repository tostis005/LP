import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";

function load(path,imports={}){
 const source=readFileSync(new URL(path,import.meta.url),"utf8");
 const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 const module={exports:{}};
 runInNewContext(js,{module,exports:module.exports,require:(id)=>{if(!(id in imports))throw Error("Unexpected import "+id);return imports[id]},Intl});
 return module.exports;
}
const filled=load("../../lib/kreyv-icon-paths.ts");
const icons=load("../../lib/stamp-drawings.ts",{"@/lib/kreyv-icon-paths":filled});
assert.equal(Object.keys(filled.KREYV_FILLED_PATHS).length,43,"The original gallery and four business-specific additions remain available");
assert.equal(icons.STAMP_OPTIONS.length,25,"Every approved business-category icon is selectable");
for(const option of icons.STAMP_OPTIONS){
 assert.ok(filled.KREYV_FILLED_PATHS[option.id],option.id+" has no approved filled path");
 const svg=icons.stampMarkup(option.id,28);
 assert.match(svg,/width="28" height="28" viewBox="[^"]+"/);
 assert.match(svg,/fill="currentColor"/);
 assert.match(svg,/fill-rule="evenodd"/);
 assert.doesNotMatch(svg,/stroke-width="3\.5"/);
}
assert.equal(icons.resolveStampIcon("coffee"),"cafeteria","Saved legacy stamps remain readable");
assert.equal(icons.resolveStampIcon("beard"),"barberia","Legacy beard silhouette is upgraded");
assert.equal(icons.resolveStampIcon("bread"),"panaderia","Existing bread stamps use the new baguette");
assert.equal(icons.resolveStampIcon("croissant"),"panaderia","Old croissant IDs remain compatible");
assert.match(icons.stampMarkup("bread",24),/width="24"/);
assert.match(icons.stampMarkup("beard",24),/width="24"/);

assert.equal(icons.resolveStampIcon("unknown"),"cafeteria","Unknown stamps have a safe fallback");
const cats=load("../../lib/business-categories.ts",{"@/lib/stamp-drawings":icons});
for(const [category,kind] of [["Cafetería","cafeteria"],["Restaurante","restaurante"],["Barbería","barberia"],["Peluquería","peluqueria"],["Panadería","panaderia"],["Taquería","taqueria"],["Heladería y postres","heladeria"],["Gimnasio","gimnasio"],["Librería","libreria"]]){
 assert.equal(cats.categoryStampKind(category),kind,category+" should have its product icon");
}
assert.equal(cats.categoryStampKind("no identificada"),"comercio");
assert.equal(cats.categoryStampKind("Floristería"),"floristeria");
assert.equal(icons.resolveStampIcon("flower"),"floristeria");
assert.notEqual(filled.KREYV_FILLED_PATHS.floristeria,filled.KREYV_FILLED_PATHS.spa);
assert.match(icons.STAMP_DRAWINGS.beard,/M32 26/,"Barber must be mustache and beard");
assert.ok(!/circle[^>]+cx="32" cy="34"/.test(icons.STAMP_DRAWINGS.beard),"Barber does not include a head");
assert.ok(!/M21 33v9/.test(icons.STAMP_DRAWINGS.hair),"Old face silhouette removed");
const presentation=load("../../lib/program-presentation.ts");
assert.equal(presentation.programPromise({type:"stamps",reward_cost:8,reward_label:"Un café gratis"}),"Cada 8 sellos, Un café gratis");
assert.equal(presentation.programPromise({type:"points",reward_cost:100,reward_label:"Un descuento"}),"Canjea 100 puntos por Un descuento");
assert.equal(presentation.programPromise({type:"points",reward_cost:200,reward_label:"Elige tu premio desde 200 puntos"}),"Elige tu premio desde 200 puntos");
assert.equal(presentation.programPromise({type:"points",reward_cost:300,reward_label:"Elige tu premio desde 300 puntos"}),"Elige tu premio desde 300 puntos");
assert.equal(presentation.programPromise({type:"points",reward_cost:1,reward_label:"Un café gratis"}),"Canjea 1 punto por Un café gratis");
const {existingCustomerCardPath}=load("../../lib/public-url.ts");
const membership={id:"owned-card",customer_hidden:false};
assert.equal(existingCustomerCardPath(membership,{modal:false,businessAccount:false}),"/app?card=owned-card");
assert.equal(existingCustomerCardPath(null,{modal:false,businessAccount:false}),null);
assert.equal(existingCustomerCardPath({...membership,customer_hidden:true},{modal:false,businessAccount:false}),null);
assert.equal(existingCustomerCardPath(membership,{modal:true,businessAccount:false}),null);
assert.equal(existingCustomerCardPath(membership,{modal:false,businessAccount:true}),null);
assert.match(presentation.programPromise({type:"cashback",cashback_bps:500}),/5 %/);
assert.doesNotMatch(presentation.programPromise({type:"stamps",reward_label:"Café gratis"}),/8/);
const map=readFileSync(new URL("../../components/DirectoryMap.tsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../../app/workspace.css",import.meta.url),"utf8");
assert.match(map,/pinIcon\(Boolean\(l\.hasCard\),l\.id===selectedId\)/,"Map icons depend on membership and active selection, not business category");
assert.match(map,/hasCard\?:boolean/);
assert.match(map,/hasCard\?'currentColor':'none'/,"Owned stars fill, unknown stars stay outlined");
assert.doesNotMatch(map,/stampMarkup|categoryStampKind|stampKind/,"Map must never show business-category stamp drawings");
const discover=readFileSync(new URL("../../components/DiscoverDirectory.tsx",import.meta.url),"utf8");
assert.match(discover,/hasCard:Boolean\(myCards\[e\.business_id\]\)/,"Memberships drive markers per business");
assert.match(discover,/directory-map-legend/);
assert.match(map,/iconAnchor:\[23,52\]/);
const outer=css.match(/\.loyally-map-marker\{([^}]*)\}/)?.[1]||"";
assert.ok(outer&&!/transform\s*:/.test(outer),"Map marker must not override Leaflet positioning");
assert.match(css,/\.loyally-map-symbol\{[^}]*place-items:center/);
assert.match(css,/\.workspace-business \.mobile-bottom-nav\{display:none/);
const business=readFileSync(new URL("../../components/BusinessWorkspace.tsx",import.meta.url),"utf8");
const card=readFileSync(new URL("../../components/LoyaltyCard.tsx",import.meta.url),"utf8");
assert.match(business,/STAMP_COLOR_PRESETS/,"Owner can choose a stamp preset");
assert.match(business,/Cambiar color del sello/,"Owner has a custom color picker");
assert.match(business,/stamp_color:biz\.stamp_color/,"Chosen ink color is saved");
assert.match(business,/StampMark kind=\{option\.id\} size=\{36\} color=\{biz\.stamp_color/,"Gallery previews chosen color");
assert.match(card,/image\/png/,"Downloaded card is a PNG with QR");
assert.doesNotMatch(card,/filledCount|STAMP_DRAWINGS/,"Download must not freeze stamp progress");
const designerCss=readFileSync(new URL("../../app/card-designer.css",import.meta.url),"utf8");
assert.match(designerCss,/\.card-color-swatches\{/);
assert.match(business,/Colores sugeridos para el sello/);
assert.match(business,/stamp_color:color/);
assert.match(business,/biz\.stamp_image_url\?<div className="card-upload-choice"/);

const join=readFileSync(new URL("../../components/PublicJoinCard.tsx",import.meta.url),"utf8");
assert.match(join,/existingCustomerCardPath\(m\.data,\{modal,businessAccount:/);
assert.match(join,/router\.replace\(cardPath\);\s*return;/,"An owned card opens without another click");
const deck=readFileSync(new URL("../../components/CustomerCardDeck.tsx",import.meta.url),"utf8");
assert.match(deck,/id!==lastDeepLink\.current&&open\(id\)\)lastDeepLink\.current=id/,"Deep links are only consumed once the saved card actually exists.");
assert.doesNotMatch(join,/join-marketing-choice|join-phone-field/);
assert.match(join,/p_opted_in:true/,"New card channels are enabled by default");
assert.match(join,/join_program_with_notifications/,"A single card opt-in authorizes all named channels");
assert.match(join,/router.replace\("\/app"/,"Enrollment opens the saved card");
console.log("OK: 24 shared outline icons, category pins, reward rules, mobile business menu and optional marketing.");

// Click anywhere on a result, while preserving independent links and native keyboard access.
assert.match(discover,/directory-card-clickable" onClick=/);
assert.match(discover,/event\.target\.closest\("a,button,input,select,textarea,\[role=button\],\[role=link\]"\)/);
assert.match(discover,/querySelector<HTMLElement>\("\[data-directory-card-action\]"\)\?\.click\(\)/);
assert.equal((discover.match(/data-directory-card-action aria-label=/g)||[]).length,2,"Both owned and unowned cards expose the same full-card action");
assert.match(readFileSync(new URL("../../app/customer-entry.css",import.meta.url),"utf8"),/\.directory-card-clickable\{cursor:pointer\}/);

assert.doesNotMatch(discover,/MONTERREY_REFERENCES|MonterreyReferenceCards/);

const monterrey=load("../../lib/monterrey-references.ts").MONTERREY_REFERENCES;
assert.equal(monterrey.length,20);
assert.equal(monterrey.reduce((n,r)=>n+r.locations.length,0),23);
assert.ok(monterrey.every(r=>r.photos.length>=2&&r.menu.length>0&&r.color&&r.programType));
assert.ok(monterrey.every(r=>r.menu.every(d=>d.price===null||r.menuSource&&Number.isInteger(d.price)&&d.price>0)),"Every displayed price has a published source");
for(const r of monterrey)for(const url of [...r.photos.map(p=>p.url),...r.menu.map(d=>d.image).filter(Boolean)]){assert.ok(readFileSync(new URL("../../public"+url,import.meta.url)).length>0,"Photo exists: "+url);}

const nativeMonterrey=readFileSync(new URL("../../db/migrations/999_zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_monterrey_native_wallet.sql",import.meta.url),"utf8");
assert.match(nativeMonterrey,/active=true,public_listing=true/);
assert.match(nativeMonterrey,/UPDATE public.business_locations SET visible=true/);
assert.match(discover,/sanPedroInView/);

// Preview provenance is separate from the actual reward title, without repeated sample prefixes.
for(const prefix of ["Ejemplo · ","Muestra · ","Demostración: "]){
 assert.equal(presentation.displayRewardLabel(prefix+"Un café gratis"),"Un café gratis");
 assert.equal(presentation.isPreviewReward(prefix+"Un café gratis"),true);
 assert.equal(presentation.programPromise({type:"stamps",reward_cost:8,reward_label:prefix+"Un café gratis"}),"Cada 8 sellos, Un café gratis");
}
assert.equal(presentation.displayRewardLabel("Un café gratis"),"Un café gratis");
assert.equal(presentation.isPreviewReward("Un café gratis"),false);
assert.doesNotMatch(readFileSync(new URL("../../components/PublicJoinCard.tsx",import.meta.url),"utf8"),/Programa de ejemplo\. No representa una oferta del comercio/);

for(const path of ["../../components/WalletCardFace.tsx","../../components/StampCard.tsx","../../components/LoyaltyCard.tsx","../../components/PublicJoinCard.tsx","../../lib/program-presentation.ts"]){assert.doesNotMatch(readFileSync(new URL(path,import.meta.url),"utf8"),/Vista previa/);}
assert.doesNotMatch(readFileSync(new URL("../../components/PublicJoinCard.tsx",import.meta.url),"utf8"),/Recompensas sin validez comercial hasta su confirmación/);

assert.match(discover,/<PublicJoinCard key=\{publicCard.slug/);
assert.match(discover,/setPublicCard\(\{slug:listingSlug\(selected\),location:selected.id\}\)/);
assert.match(discover,/setPublicCard\(\{slug:listingSlug\(e\),location:e.id\}\)/);
assert.match(join,/public-card-modal" role="dialog" aria-modal="true"/);
assert.doesNotMatch(discover,/href=\{"\/unirse\/"\+encodeURIComponent\(listingSlug/);
assert.match(readFileSync(new URL("../../app/unirse/[slug]/page.tsx",import.meta.url),"utf8"),/<PublicJoinCard slug=\{slug\}/);

assert.doesNotMatch(readFileSync(new URL("../../lib/program-presentation.ts",import.meta.url),"utf8"),/Recompensa prevista/);
assert.doesNotMatch(discover,/Sujeta a confirmación del comercio/);
assert.doesNotMatch(discover,/hasIllustrativeRewards|Algunas recompensas son ilustrativas y no tienen validez comercial/);
assert.doesNotMatch(discover,/pendiente de confirmaci[oó]n/i);
for(const path of ["../../components/LoyaltyCard.tsx","../../components/PublicJoinCard.tsx","../../components/WalletCardFace.tsx","../../components/StampCard.tsx"]){assert.doesNotMatch(readFileSync(new URL(path,import.meta.url),"utf8"),/pendiente de confirmaci[oó]n|Recompensas sin validez comercial hasta su confirmaci[oó]n/i); }

// Public points previews use the same locked catalogue without redemption.
const pointRewards=readFileSync(new URL("../../components/PointRewardTiers.tsx",import.meta.url),"utf8");
assert.match(join,/<PublicPointRewardTiers slug=\{business.slug\}/);
assert.match(pointRewards,/rpc\("public_point_reward_choices",\{p_slug:slug\}\)/);
assert.match(pointRewards,/<PointRewardGrid options=\{options\} preview\/>/);
assert.match(pointRewards,/const unlocked=!preview&&balance>=t/);
assert.match(pointRewards,/disabled=\{preview\|\|busy\|\|!unlocked\|\|!tiered\}/);
