import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const owner=read("components/BusinessWorkspace.tsx");
const css=read("app/role-app.css");
const upload=read("app/api/local/assets/route.ts");
const serve=read("app/api/assets/[...path]/route.ts");
const stamp=read("components/StampCard.tsx");
const loyalty=read("components/LoyaltyCard.tsx");
const discovery=read("components/DiscoverDirectory.tsx");
const marks=read("components/StampMarks.tsx");
const preview=read("app/negocio/vista-previa/page.tsx");

assert.match(css,/\.workspace-business \.workspace-section-body \.program-form\{[^}]*max-width:none/,"Funcionamiento y límites must fill its desktop container");
assert.match(css,/\.workspace-business \.program-form \.form-stack\{[^}]*max-width:none/,"All limits fields should extend into the available space");
const panels=read("components/OwnerDataPanels.tsx");
const nav=read("components/AppFrame.tsx");
assert.match(nav,/label:"Tarjeta"/);assert.match(owner,/className=\{"merchant-material-tab"\+\(tab==="poster"\?" active":""\)\}[^>]*href=\{workspaceHref\("\/negocio\/poster"\)\}>Material<\/Link>/);
assert.doesNotMatch(owner,/className="owner-start-links /,"No duplicate owner navigation");
assert.match(owner,/lp-designer-live owner-start-card/,"Live preview is part of the editor");
assert.match(owner,/id:"ubicacion"/,"Address is now inside Information, not a parallel main tab");
assert.match(owner,/id:"menu"/);
assert.match(owner,/forLocations=informationTab/);
assert.match(owner,/visitedInfo.includes\("menu"\)&&<BusinessMenuEditor/);
assert.match(css,/\.workspace-business \.business-information-hub \.integrated-location-layout/);
assert.match(css,/\.install-promotion-toggle input\[type=checkbox\]/);
assert.match(read("components/AddressMap.tsx"),/map\.invalidateSize/);

assert.match(css,/\.stamp-visual-rebalanced \.stamp-visual-pill\{[^}]*align-self:flex-end/,"Reward club badge aligns to right card padding");
assert.match(css,/\.stamp-visual-rebalanced \.stamp-visual-side\{[^}]*align-items:stretch/);

assert.match(owner,/slug==="interno-cafe-noma"&&c\.full_name\?\.includes\("· Demo"\)/,"Simulated marketing status is restricted to example customers");
assert.match(owner,/n%10<8/,"Most synthetic demo customers may appear opted-in in the mock directory");
assert.match(panels,/demo\?"Aceptado":"No"/);
assert.match(panels,/estados de marketing de los clientes de ejemplo son simulados y no permiten enviar campañas/);
assert.doesNotMatch(owner,/update\(\{opted_in:true/,"Mock display must never update real permissions");
assert.match(panels,/c\.marketing_ok\?<span className="table-pill">Aceptado/,"Real consent still takes precedence");

assert.match(upload,/isLogo=match\[2\]\.startsWith\("logo-"\)/);
assert.match(upload,/isStamp=match\[2\]\.startsWith\("sello-"\)/);
assert.match(upload,/\.webp\(\{quality:80,effort:4\}\)/);
assert.match(owner,/field==="logo_url"\?"logo-":"sello-"/);
assert.match(serve,/\[96,192,256,512,480,720,960,1200\]\.includes\(width\)/);
assert.match(serve,/\[96,192,256,512,480,960\]\.includes\(width\)\?"inside":"cover"/);
for(const src of [owner,stamp,discovery,marks])
 assert.match(src,/logoImageUrl|stampImageUrl/,"All small customer and merchant visual assets must load a responsive variant");
for(const src of [loyalty,preview,discovery])assert.match(src,/<MerchantCard /,"Customer and owner previews must use shared responsive assets");

const compiled=ts.transpileModule(read("lib/asset-images.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const module={exports:{}};
runInNewContext(compiled,{module,exports:module.exports});
const {logoImageUrl,stampImageUrl}=module.exports;
const url="https://example.org/api/assets/business-assets/12345678-1234-1234-1234-123456789012/logo.png";
assert.equal(logoImageUrl(url,96),url+"?w=96");
assert.equal(logoImageUrl(url+"?download=1",192),url+"?download=1&w=192");
assert.equal(stampImageUrl(url,256),url+"?w=256");
assert.equal(logoImageUrl("https://cdn.example.org/logo.png",96),"https://cdn.example.org/logo.png");
assert.equal(logoImageUrl(null,96),undefined);
console.log("OK: full-width desktop rules, prominent owner shortcuts, aligned badge, legal mock consent and optimized logos.");

assert.match(owner,/role="tablist"/);
assert.match(owner,/hidden=\{infoArea!=="datos-comerciales"\}/);
assert.match(owner,/hidden=\{infoArea!=="ubicacion"\}/);
assert.match(owner,/hidden=\{infoArea!=="menu"\}/);
assert.match(css,/\.info-tab-panel\[hidden\]\{display:none!important\}/);
const hours=read("components/BusinessHoursEditor.tsx");
assert.match(hours,/<ZonePicker/);
assert.doesNotMatch(hours,/<datalist|type="date"/);
assert.match(hours,/<MonthCalendar/);

const switchControl=read("components/KreyviSwitch.tsx"),switchCss=read("components/kreyvi-controls.css"),menuEditor=read("components/BusinessMenuEditor.tsx"),publicMenu=read("components/BusinessMenu.tsx");
assert.match(switchControl,/role="switch"/);
assert.match(switchCss,/kreyvi-switch\[type=checkbox\]:checked::before/);
assert.match(owner,/<KreyviSwitch id="public-listing"/);
assert.match(owner,/<KreyviSwitch id="require-purchase-amount"/);
assert.match(menuEditor,/<KreyviSwitch checked=\{dish.available\}/);
assert.match(menuEditor,/<MenuLanguagePicker/);
assert.match(menuEditor,/menu-category-name/);
assert.match(menuEditor,/kreyvi-discard/);
assert.match(publicMenu,/menu-public-languages/);
assert.doesNotMatch(publicMenu,/<select/);
assert.doesNotMatch(hours,/Cambios sin guardar/);
assert.match(hours,/kreyvi-discard/);
assert.match(owner,/\.\.\.\(adminMode\?\[\{id:"promocion-instalacion"/);
assert.match(owner,/\{adminMode&&<div className="info-tab-panel" role="tabpanel" id="info-panel-promocion-instalacion"/);

for(const path of ["components/BusinessWorkspace.tsx","components/BusinessMenuEditor.tsx","components/BusinessHoursEditor.tsx","components/InstallPromotionSetting.tsx"])assert.match(read(path),/<BusinessSectionHeading/);
assert.match(css,/business-section-heading\{display:flex;align-items:center/);
