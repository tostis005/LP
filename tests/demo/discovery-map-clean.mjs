import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const map=read("components/DirectoryMap.tsx");
const discover=read("components/DiscoverDirectory.tsx");
const css=read("app/customer-app.css");

// No competing popup in Leaflet: exactly one conditional business card is rendered by Discover.
assert.doesNotMatch(map,/<Popup\b|\bPopup,|\bPopup\}/,"Leaflet must not open duplicate business popups");
assert.match(map,/eventHandlers=\{\{click:\(\)=>onSelect\?\.\(x\)\}\}/,"Tapping a marker selects its business");
assert.match(map,/bubblingMouseEvents=\{false\}/,"Marker clicks must not close the selected card");
assert.match(map,/useMapEvents\(\{click:\(\)=>onDismiss\?\.\(\)\}\)/,"Tapping empty map area clears selection");
assert.match(map,/l\.id===selectedId/,"Only the selected marker is highlighted");

assert.match(discover,/selectedId\?filtered\.find\(entry=>entry\.id===selectedId\)\|\|null:null/,"No card appears automatically on initial load");
assert.match(discover,/\{selected&&<article className="customer-map-business-card"/,"The business card appears only on selection");
assert.match(discover,/aria-label="Cerrar ficha del negocio"/,"The contextual card is explicitly dismissible");
assert.match(discover,/onDismiss=\{\(\)=>setSelectedId\(null\)\}/,"Map clicks close contextual card");
assert.match(discover,/const mapCenter=useMemo/,"Selecting a marker must not automatically recenter the map");
assert.match(discover,/center=\{mapCenter\}/,"Stable center keeps pan/zoom interactive");
assert.match(discover,/customer-discover-tools/,"The search and filters sit above the map");
assert.match(discover,/className="customer-discover-filter-header"/,"Reward filters get a dedicated toolbar");
assert.match(discover,/className="customer-discover-filter-label">Categorías/,"Category chips have their own clearly labeled row");
assert.ok(discover.indexOf('className="customer-discover-filter-header"')<discover.indexOf('className="customer-map-categories"'),"Reward filters must not float over horizontally scrolled categories");
assert.match(css,/\.workspace-customer \.customer-discover-filterbar \.customer-map-categories\{[^}]*flex-wrap:wrap/,"Business categories must wrap instead of scrolling underneath Filtros");
assert.match(css,/\.workspace-customer \.customer-discover-filterbar \.customer-map-categories\{[^}]*overflow:visible/,"No clipped horizontal chip carousel");
assert.match(css,/\.workspace-customer \.customer-discover-filter-header \.customer-filter-toggle\{[^}]*position:static/,"Filters must not overlay the category row");

assert.ok(discover.indexOf('className="customer-discover-tools"')<discover.indexOf('className="customer-map-stage"'),"Controls must be outside the map");
assert.match(discover,/Ya tengo tarjeta/);
assert.match(discover,/Aún no la tengo/);
assert.match(discover,/customer-filter-toggle/,"Reward filter remains available but compact");
assert.match(discover,/onClick=\{\(\)=>setOpenCardId\(selectedCard\)\}/,"Owned markers open an in-place card modal");
assert.match(discover,/className="customer-map-locate"/,"Geolocation remains available");

assert.match(css,/mapa editorial minimalista/);
assert.match(css,/filter:grayscale\(1\) saturate\(0\)/,"Muted cartography keeps the map professionally neutral");
assert.match(css,/\.customer-map-stage \.loyally-map-pin\.is-owned\{[\s\S]*?background:var\(--color-brand\)!important/,"Owned businesses use KREYVI wine");
assert.match(css,/\.customer-map-stage \.loyally-map-pin\.is-unowned\{[\s\S]*?background:#fff!important/,"Unowned businesses stay outlined on white");
assert.match(css,/\.customer-map-locate\{/,"Location button remains available");
assert.doesNotMatch(discover,/Apple Wallet|Google Wallet|directory-wallet-links/);
console.log("OK: clean greyscale map, no duplicate popups, one dismissible card and clear owned/unowned markers.");

assert.match(discover,/allCardsOwned/);
assert.match(discover,/¡Ya tienes todas las tarjetas disponibles!/);
assert.match(discover,/No encontramos negocios con estos filtros/);
assert.match(discover,/!loading&&!directoryFailed&&eligibleEntries.length>0/);

const catalog=read("lib/demo-city-venues.ts"),adapter=read("lib/showcase-directory.ts");
const rows=JSON.parse(catalog.slice(catalog.indexOf("[]=")+3).trim().replace(/;$/,""));
assert.equal(rows.length,100);
for(const city of ["Tijuana","Caracas"]){
 const venues=rows.filter(v=>v.city===city);
 assert.equal(venues.length,50);assert.equal(new Set(venues.map(v=>v.name)).size,50);
 assert.ok(venues.every(v=>v.source.startsWith("https://")));
}
assert.match(discover,/mergeDirectory\(\(loc.data\|\|\[\]\) as Entry\[\]\)/);
assert.match(discover,/showcaseEntries\.filter\(e=>!registered\.has\(listingKey\(e\)\)\)/);
assert.match(discover,/listEntries\.map\(e=>/);
assert.match(discover,/const eligibleEntries=filtered.filter\(e=>isPublicListing\(e.business_id\)\|\|!myCards\[e.business_id\]\)/);
assert.match(discover,/Number\.isFinite\(e\.lat\)/);
assert.doesNotMatch(discover,/Ver demo|Modo demostración|Programa propuesto|Propuesta de recompensa|ShowcaseCardDetail/);
assert.match(discover,/isLegacyFixture\(e.businesses\?\.slug\)/);
assert.match(discover,/<Link className="directory-catalog-card" href=\{"\/unirse\/"\+encodeURIComponent\(listingSlug\(e\)\)\}/);
assert.match(discover,/program=\{catalogProgram\} balance=\{0\}/);
assert.doesNotMatch(discover,/isShowcaseCustomer|const qa=|informational=\{!preview\}/);
assert.match(adapter,/interno-cafe-noma/);
const join=read("app/unirse/[slug]/page.tsx");
assert.match(join,/catalogVenue=showcaseById.get\(params.slug\)/);
assert.match(join,/catalogVenue=\{catalogVenue\}/);
assert.doesNotMatch(join,/catalogPreview|previewUser|isShowcaseCustomer/);
assert.match(join,/await setCatalogCard\(catalogUser,business.id,true\)/);
assert.match(read("app/app/page.tsx"),/isLegacyFixture\(c.businesses.slug\)/);
assert.match(read("components/CustomerCardDeck.tsx"),/router.push\("\/unirse\/"\+encodeURIComponent\(card.native.businesses.slug\)\)/);
assert.match(read("app/admin/demo/page.tsx"),/<DiscoverDirectory account=\{a\}/);
assert.match(read("app/app/descubrir/page.tsx"),/<DiscoverDirectory account=\{a\}/);
assert.match(map,/scrollWheelZoom=\{true\}/);assert.match(map,/touchZoom=\{true\}/);assert.match(map,/aria-label="Acercar mapa"/);assert.match(map,/aria-label="Alejar mapa"/);assert.match(map,/map\.fitBounds/);

const {catalogCardDesign}=await import("../../lib/catalog-card-design.ts");
const {publishedWeek}=await import("../../lib/business-hours.ts");
const designs=rows.map(catalogCardDesign);
assert.equal(new Set(designs.map(d=>d.artwork)).size,100,"Every venue has distinct original artwork");
assert.ok(designs.every(d=>/^#[0-9a-f]{6}$/i.test(d.color)&&d.artwork.startsWith("data:image/svg+xml;")));
assert.ok(new Set(designs.map(d=>d.color)).size>=20,"Different brand palettes across the catalog");
for(const v of rows){assert.deepEqual(catalogCardDesign(v),catalogCardDesign(v));if(v.hours)assert.ok(publishedWeek(v.hours).some(Boolean),v.name+" has displayable hours");}
assert.deepEqual(publishedWeek("Lun–mié 08:00–18:00; jue–sáb 09:00–19:00; dom cerrado"),["08:00–18:00","08:00–18:00","08:00–18:00","09:00–19:00","09:00–19:00","09:00–19:00","Cerrado"]);
assert.deepEqual(publishedWeek("Jue 10:00–18:00"),[null,null,null,"10:00–18:00",null,null,null]);
assert.deepEqual(publishedWeek("Diario 24 horas"),Array(7).fill("24 horas"));
assert.match(adapter,/card_background:design.artwork/);
assert.match(adapter,/card_photo_url:v.photos\?\.\[0\]\?\.url/);
const info=read("components/LoyaltyCard.tsx");
assert.match(info,/catalogVenue\?\.menuSections/);
assert.match(info,/price_cents:catalogVenue\?\.menuPriceNote\?null:dish.priceCents\?\?null/,"Do not display unverified delivery prices as local prices");
const menu=read("components/BusinessMenu.tsx"),profile=read("components/PublicBusinessProfile.tsx");
assert.doesNotMatch(menu,/Consultar carta publicada|href=\{menuUrl\}/);
assert.match(profile,/const gallery=catalog\?publishedGallery:profile\?\.gallery/);assert.match(profile,/gallery\?\.length&&<PhotoSection/);assert.match(profile,/customer-card-accordion customer-card-photos/);assert.match(profile,/<VenueGallery photos=\{photos\} embedded/);assert.match(profile,/publishedLinks/);
const gallery=read("components/VenueGallery.tsx");assert.doesNotMatch(gallery,/<small className="venue-gallery-caption"|showCaptions&&/);assert.match(gallery,/dialog\.showModal\(\)/);assert.match(gallery,/aria-label="Cerrar fotografía"/);assert.match(gallery,/onTouchEnd/);assert.match(read("components/venue-gallery-viewer.css"),/object-fit:contain/);
assert.match(menu,/catalogDishPhoto\(text.name\)/);assert.doesNotMatch(menu,/Precios publicados, sujetos a cambios/);
assert.doesNotMatch(profile,/href=\{galleryUrl\}/);
console.log("OK: 100 individualized card designs, integrated menu and gallery, seven-day opening hours.");

const {cardProgramLabel}=await import("../../lib/program-presentation.ts");
assert.deepEqual(["stamps","points","cashback"].map(t=>cardProgramLabel(t)),["Sellos","Puntos","Cashback"]);
assert.match(adapter,/card_preview_type:previewType\(index\)/);
assert.match(adapter,/const type=previewType\(index\)/);
assert.match(read("components/StampCard.tsx"),/programType=\{program\?\.type\|\|business.card_preview_type\}/);
assert.match(read("components/StampCard.tsx"),/data-program-type=\{programType\}/);
assert.match(read("components/CustomerCardDeck.tsx"),/cardProgramLabel\(p\?\.type\|\|b.card_preview_type\)/);
assert.ok(rows.filter(v=>v.photos?.length).length>=68,"Expanded venue photography");
assert.ok(rows.every(v=>(v.photos||[]).every(p=>p.url.startsWith("https://")&&p.alt)));
console.log("OK: consistent programme labels on all card surfaces and expanded source-attributed photography.");

const wallet=read("app/app/page.tsx"),api=read("app/api/local/catalog-cards/route.ts");
assert.doesNotMatch(wallet,/isShowcaseCustomer|const qa=/);assert.match(wallet,/refreshCatalogCards\(account.user.id\)/);assert.match(api,/actorFromRequest\(request\)/);assert.match(api,/checkOrigin\(request\)/);assert.match(api,/ON CONFLICT DO NOTHING/);assert.match(api,/WHERE customer_id=\$1::uuid/);assert.match(join,/await setCatalogCard\(catalogUser,business.id,false\)/);assert.doesNotMatch(join,/Objetivo personal|independiente del establecimiento/i);assert.match(join,/Canje no habilitado/);assert.doesNotMatch(discover,/Objetivo personal/i);assert.doesNotMatch(join,/Configurado por Kreyvi/);assert.doesNotMatch(join,/No canjeable/);assert.ok(join.indexOf("catalog-card-management")<join.indexOf("<CustomerBusinessInfo key="));assert.match(join,/await setCatalogFavorite\(catalogUser,business.id,!favorite\)/);assert.match(join,/aria-label="Cerrar"/);assert.match(api,/customer_favorite=EXCLUDED.customer_favorite/);assert.doesNotMatch(discover,/Condiciones por confirmar|Condiciones de recompensa por confirmar/);

// Reserve space for the fixed customer navigation on public business details.
const profileCss=read("app/kreyvi-visual-refresh.css");
assert.match(profileCss,/body:has\(\.public-customer-profile\):has\(\.loyalty-nav-customer\) \.join-page\.join-page-rich\.public-customer-profile\{[^}]*padding-bottom:calc\(112px \+ env\(safe-area-inset-bottom,0px\)/);
assert.ok(rows.every(v=>new Set((v.photos||[]).map(p=>p.url)).size===(v.photos||[]).length),"No duplicate URLs to inflate photo counts");
assert.ok(rows.every(v=>v.photos?.length>=2),"Every catalog venue has at least two distinct published image URLs");

assert.doesNotMatch(discover,/customer-map-result-count|lugares disponibles|lugar disponible/);
assert.match(discover,/onViewportChange=\{onViewportChange\}/);
assert.match(discover,/eligibleEntries\.filter\(e=>inMapViewport\(e,viewport\)\)/);
assert.match(map,/useMapEvents\(\{moveend:report,zoomend:report,resize:report\}\)/);
const {inMapViewport}=await import("../../lib/directory-viewport.ts");
assert.equal(inMapViewport({lat:32.52,lng:-117.03},{south:32,north:33,west:-118,east:-116}),true);
assert.equal(inMapViewport({lat:10.49,lng:-66.86},{south:32,north:33,west:-118,east:-116}),false);
assert.equal(inMapViewport({lat:NaN,lng:NaN},{south:0,north:40,west:-130,east:-60}),false);
assert.equal(inMapViewport({lat:10,lng:-179},{south:0,north:20,west:170,east:190}),true);
console.log("OK: discovery list follows map bounds and supports an explicit all-business view.");

const {polloLocoId,polloLocoBranches,polloLocoMenu,polloLocoVenue,polloLocoLogo}=await import("../../lib/pollo-loco-franchise.ts");
assert.equal(polloLocoBranches.length,46);
assert.equal(new Set(polloLocoBranches.map(b=>b.code)).size,46);
assert.equal(new Set(polloLocoBranches.map(b=>b.address)).size,46);
assert.ok(polloLocoBranches.every(b=>publishedWeek(b.hours).every(Boolean)));
assert.ok(polloLocoBranches.filter(b=>Number.isFinite(b.lat)&&Number.isFinite(b.lng)).length>=28);
assert.equal(polloLocoMenu.flatMap(s=>s.items).length,18);
assert.ok(polloLocoVenue.photos.length>=3);
assert.ok(polloLocoLogo.startsWith("https://"));
assert.equal(polloLocoId,"showcase-el-pollo-loco");
assert.match(adapter,/business_id:polloLocoId,name:"El Pollo Loco/);
assert.match(adapter,/showcaseById.set\(polloLocoId,polloLocoVenue\)/);
assert.match(adapter,/stamp_image_url:polloLocoLogo/);
assert.match(adapter,/id:e.business_id,business_id:e.business_id/);
assert.match(join,/showcaseLocationById.get\(params.slug\)/);
assert.match(discover,/listingName\(selected\)/);
console.log("OK: 46 documented branches, one shared catalog card and proposed stamps program.");

const referenceManifest=JSON.parse(read("lib/catalog-dish-references.json"));
const directManifest=JSON.parse(read("lib/catalog-dish-photos.json"));
const normalizeDish=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
for(const v of rows){
 const sections=v.menuSections?.length?v.menuSections:[{name:"Especialidades",items:(v.dishes||[]).map(name=>({name}))}];
 for(const c of sections)for(const d of c.items)assert.ok(d.photo||directManifest[normalizeDish(d.name)]||referenceManifest[normalizeDish(c.name)+"|"+normalizeDish(d.name)],v.name+" / "+d.name+" has a visual asset");
}
assert.match(menu,/catalogDishReference\(text.name,/);
assert.match(menu,/Las referencias de categoría no representan el plato exacto/);
assert.match(menu,/menu-image-reference/);
assert.ok(read("package.json").includes("prepare-catalog-reference-photos.mjs"));

const catalogProfile=read("lib/catalog-profile.ts");
assert.doesNotMatch(catalogProfile,/Enlace del negocio/);
assert.match(catalogProfile,/classify\(url,"Página web"\)/);
assert.match(catalogProfile,/"instagram","Instagram"/);
assert.match(catalogProfile,/"custom","YouTube"/);
assert.ok(polloLocoVenue.links.includes("https://www.instagram.com/elpollolocomx/"));
assert.ok(polloLocoVenue.links.includes("https://www.elpolloloco.com.mx/"));
