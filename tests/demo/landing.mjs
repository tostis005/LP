import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";

const file=readFileSync(new URL("../../lib/landing-copy.ts",import.meta.url),"utf8");
const js=ts.transpileModule(file,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const module={exports:{}};
runInNewContext(js,{module,exports:module.exports});
const {LANDING_COPY}=module.exports;
const es=LANDING_COPY.es,en=LANDING_COPY.en;
function assertSameKeys(left,right,name="root"){
 if(typeof left==="string"){
  assert.equal(typeof right,"string","Wrong type in "+name);
  assert.ok(left.trim()&&right.trim(),"Empty translated copy: "+name);
  return;
 }
 if(Array.isArray(left)){
  assert.ok(Array.isArray(right),"Expected array in "+name);
  assert.equal(left.length,right.length,"Translated item counts differ in "+name);
  left.forEach((item,i)=>assertSameKeys(item,right[i],name+"["+i+"]"));
  return;
 }
 assert.deepEqual(Object.keys(left).sort(),Object.keys(right).sort(),"Translated keys differ in "+name);
 for(const key of Object.keys(left))assertSameKeys(left[key],right[key],name+"."+key);
}
assertSameKeys(es,en);
assert.equal(es.hero.title,"Convierte visitas en");
assert.equal(es.hero.accent,"clientes frecuentes.");
assert.equal(en.hero.title,"Turn visits into");
assert.equal(en.hero.accent,"regular customers.");
assert.match(es.hero.description,/Fideliza a tus clientes/);
assert.match(en.hero.description,/Build customer loyalty/);
for(const lang of [es,en]){
 assert.equal(lang.benefits.items.length,4);
 assert.equal(lang.community.items.length,3);
 assert.equal(lang.dashboard.items.length,3);
}
for(const lang of [es,en]){
 const all=JSON.stringify(lang);
 assert.doesNotMatch(all,/SVG|cuatro perfiles|four profiles|tablet|tableta/i);
}
const iconSource=readFileSync(new URL("../../lib/stamp-drawings.ts",import.meta.url),"utf8");
assert.match(iconSource,/fill-rule="evenodd"/);
assert.match(iconSource,/fill="currentColor"/);
assert.match(iconSource,/beard:/);
assert.match(iconSource,/hair:/);
assert.match(iconSource,/bread:/);
assert.equal((iconSource.match(/\{id:"/g)||[]).length,25,"All 25 approved business icons remain available");
const brand=readFileSync(new URL("../../components/Brand.tsx",import.meta.url),"utf8");
assert.doesNotMatch(brand,/<span>\.<\/span>/);

const landingCss=readFileSync(new URL("../../app/landing.css",import.meta.url),"utf8");
const landingUi=readFileSync(new URL("../../components/LandingHome.tsx",import.meta.url),"utf8");
assert.match(landingCss,/--loi-dark:var\(--color-brand-900\)/,"The landing uses the wine-and-black brand tokens");
assert.match(landingCss,/\.loi-site \.loi-hero\{background:radial-gradient/,"The hero gradient uses the new palette");
assert.match(landingCss,/\.loi-site \.loi-final-card\{background:linear-gradient\(120deg,var\(--color-brand\)/);
assert.match(landingCss,/\.loi-public-header\{background:color-mix/);
assert.doesNotMatch(landingCss,/#214936|#2d6449|#1e4031|#23503b/i,"Old green brand palette still visible");
assert.match(landingUi,/<PublicExampleCard kind="coffee" lang=\{lang\}\/>/,"The public coffee card uses the shared native renderer");


// La home vende una experiencia para personas, no instrucciones técnicas.
const headerUi=readFileSync(new URL("../../components/PublicHeader.tsx",import.meta.url),"utf8");
const installUi=readFileSync(new URL("../../components/InstallGuide.tsx",import.meta.url),"utf8");
const appEntry=readFileSync(new URL("../../app/mi-loyally/MiLoyally.tsx",import.meta.url),"utf8");
const manifest=readFileSync(new URL("../../app/manifest.ts",import.meta.url),"utf8");
const rootLayout=readFileSync(new URL("../../app/layout.tsx",import.meta.url),"utf8");

assert.match(landingUi,/id="comunidad"/,"Community section stays on the landing");
assert.match(landingUi,/id="panel-negocio"/,"Business dashboard section stays on the landing");
assert.match(landingUi,/Kreyvi en mi celular/,"Consumer-friendly action in the landing");
assert.match(landingUi,/<InstallGuide lang=\{lang\}\/>/,"The install section stays on the landing");
const publicNav=readFileSync(new URL("../../lib/public-navigation.ts",import.meta.url),"utf8");
assert.match(publicNav,/"La app"/,"The top navigation links to the app");

assert.match(landingUi,/<a href="\/mi-loyally\?instalar=1" className="loi-button loi-button-install"/,"Hero opens the installation sheet directly");
assert.match(publicNav,/\?instalar=1/,"Header opens the installation sheet directly");
const publicFooter=readFileSync(new URL("../../components/PublicFooter.tsx",import.meta.url),"utf8");
assert.match(headerUi,/publicLinks\(lang\)\.map/);
assert.match(publicFooter,/publicLinks\(lang\)\.filter\(item=>item.page!=="customer"\)\.map/,"Brand links to home; footer does not duplicate it");
assert.match(publicFooter,/shared-public-footer-legal/,"Legal links have their own compact row");
assert.doesNotMatch(publicFooter,/kreyvi-vs-tarjeta|preguntas-frecuentes/,"Secondary links live in Resources instead");
const resourceIndex=readFileSync(new URL("../../app/recursos/page.tsx",import.meta.url),"utf8");
for(const href of ["/preguntas-frecuentes","/kreyvi-vs-tarjeta-de-carton","/kreyvi-vs-tarjeta-en-wallet"])assert.ok(resourceIndex.includes('href="'+href+'"'),"Keep secondary pages reachable from Resources");
assert.match(landingUi,/<PublicFooter lang=\{lang\} page="business"\/>/);
assert.match(publicNav,/help:"\/contacto"/);
assert.match(publicNav,/contact:"\/contacto"/);

assert.match(installUi,/Tus próximos premios/,"The install section is customer-focused");
assert.match(installUi,/beforeinstallprompt/,"Native browser install prompts still work");
assert.match(installUi,/mi-loyally\?instalar=1/,"Installation leads to customer app entry");
assert.match(installUi,/QRCodeSVG/,"QR code opens the customer-first app");
for(const copy of [/"APK"/,/sin App Store/i,/sin Google Play/i,/sin coste/i,/PWA/i,/No APK/i,/gratis/i,/una aplicación web/i]){
 // A free coffee is a reward on the sample card, not a claim about app installation.
 const installationCopy=installUi.replace(/<PublicExampleCard[^>]*\/>/g,"");
 assert.doesNotMatch(installationCopy,copy,"Technical/commercial language must not appear in consumer installation copy");
}
assert.match(appEntry,/display-mode: standalone/,"Installed app must detect standalone mode");
assert.match(appEntry,/Abrir como app web/,"iPhone must enable the app launch mode");
assert.match(appEntry,/router\.replace\("\/entrar"\)/,"Returning users are routed to their authorized role");
assert.doesNotMatch(appEntry,/router\.replace\("\/app"\)/,"Installation and login must not force business users into the private customer area");
assert.match(appEntry,/if\(!installing\)\{router\.replace\("\/entrar"\);return;\}/,"A signed-in user can still install from the public entry");
assert.match(appEntry,/const installing=!appMode&&new URLSearchParams\(window.location.search\).has\("instalar"\)/,"The installed app ignores the install query");
assert.match(appEntry,/<SocialAuthButtons next="\/entrar" lang=\{lang\}\/>/);
assert.match(installUi,/if\(ios\)\{window.location.assign\("\/mi-loyally\?instalar=1"\);return;\}/,"iOS receives instructions without a native prompt");
assert.doesNotMatch(installUi,/window.location.assign\("\/app"\)/);
assert.match(installUi,/nativePrompt\.prompt\(\)/,"Android native install flow is retained");
assert.match(appEntry,/Añadir a mi celular/,"Customers can install from app entry");
assert.match(manifest,/start_url:"\/entrar"/,"The installed icon starts with session resolution");
const entryRouter=readFileSync(new URL("../../app/entrar/page.tsx",import.meta.url),"utf8");
assert.match(entryRouter,/KreyviLoading/);
assert.match(entryRouter,/if\(!user\)\{clearOfflineAccount\(\);router.replace\("\/acceder"\);return\}/,"A confirmed missing session clears cached private cards before redirecting");
assert.match(entryRouter,/router.replace\("\/app"\)/);
const rootPage=readFileSync(new URL("../../app/page.tsx",import.meta.url),"utf8");
assert.match(rootPage,/Tus lugares favoritos/);
assert.match(rootPage,/<PublicHeader lang=\{lang\} page="customer"\/>/);
assert.match(rootPage,/href="\/entrar"/);
assert.match(readFileSync(new URL("../../app/para-negocios/page.tsx",import.meta.url),"utf8"),/<LandingHome/);
assert.match(manifest,/display:"standalone"/,"The app has a standalone window");
assert.doesNotMatch(rootLayout,/<InstallLoyally\/>/,"Remove the old floating install widget");

assert.match(landingCss,/@media\(max-width:650px\)\{\s*\.loi-site \.loi-feature-grid\{grid-template-columns:minmax\(0,1fr\)/,"Mobile benefits use a compact single column");
assert.match(landingCss,/\.loi-site \.loi-feature\{display:grid;[^}]*min-height:0/,"Mobile feature height follows content");
assert.match(landingCss,/\.loi-site \.loi-showcase-caption\{position:relative/,"Preview caption has a separate row");
const brandText=readFileSync(new URL("../../components/BrandText.tsx",import.meta.url),"utf8");
assert.match(brandText,/className="loi-brand-text"/,"Brand copy has its own inline text wrapper");
assert.doesNotMatch(landingCss,/\.loi-audience-strip\s+span(?:[:\s{])/,"Category styles must never apply to spans inside body copy");
assert.match(landingCss,/\.loi-site \.loi-brand-text\{display:inline;white-space:normal;font:inherit/,"Sentences wrap and inherit paragraph typography");
assert.match(landingCss,/\.loi-site \.loi-brand-word\{display:inline-block;white-space:nowrap/,"Kreyvi stays on a single line");
assert.match(landingCss,/\.loi-site \.loi-brand-word>span\{display:inline;white-space:nowrap/,"Gold letters stay inline");
assert.doesNotMatch(landingCss,/\.loi-feature:nth-child\(n\) \.loi-feature-icon/,"Desktop icon width must not override mobile grid tracks");
assert.match(landingCss,/\.loi-site \.loi-feature\{display:grid;grid-template-columns:44px minmax\(0,1fr\);grid-template-rows:auto auto;column-gap:20px/,"Leave a full 20px between icon background and text");
assert.match(landingCss,/\.loi-site \.loi-feature \.loi-feature-icon\{grid-column:1;grid-row:1 \/ 3;width:44px;height:44px/,"Mobile icon fits its 44px grid column");
console.log("Commercial landing: ES/EN copy parity, filled business icon collection and KREYVI mark verified.");

assert.match(landingCss,/\.loi-site \.loi-showcase-phone\{\s*display:flex;flex-direction:column;align-items:stretch;\s*width:min\(340px,100%\);max-width:100%;height:auto;min-height:0/,"Phone height follows its content");

const posterUi=readFileSync(new URL("../../components/CounterPoster.tsx",import.meta.url),"utf8");
const ownerUi=readFileSync(new URL("../../components/BusinessWorkspace.tsx",import.meta.url),"utf8");
assert.match(ownerUi,/className=\{"merchant-material-tab"\+\(tab==="poster"\?" active":""\)\}[^>]*href=\{workspaceHref\("\/negocio\/poster"\)\}>Material<\/Link>/,"Material remains directly accessible inside Tarjeta");
assert.match(posterUi,/width="60" height="60" viewBox="0 0 360 360"/,"Large QR for print");
assert.match(posterUi,/marginSize=\{4\}/,"QR quiet zone");
assert.doesNotMatch(posterUi,/business\.card_background|business\.stamp_image_url|program\.reward_label|business\.logo_url/,"Universal poster is independent of the business design");
assert.match(posterUi,/publicJoinUrl\(business.slug\)/);
const loadTs=(path)=>{const module={exports:{}};runInNewContext(ts.transpileModule(readFileSync(new URL("../../"+path,import.meta.url),"utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{module,exports:module.exports,URL,URLSearchParams,Blob,TextEncoder,Uint8Array});return module.exports};
const {POSTER_SIZES,posterPdf,PRINT_DPI}=loadTs("lib/counter-poster-export.ts");
assert.equal(PRINT_DPI,300);assert.equal(POSTER_SIZES.A6.width,105);assert.equal(POSTER_SIZES.A5.height,210);
for(const size of ["A4","A5","A6","A7"]){const paper=POSTER_SIZES[size],pdf=await posterPdf(new Uint8Array([255,216,255,217]),{width:Math.round(paper.width/25.4*300),height:Math.round(paper.height/25.4*300)},size).text();assert.match(pdf,/^%PDF-1.4/);assert.ok(pdf.includes("/MediaBox [0 0 "+(paper.width*72/25.4).toFixed(5)+" "+(paper.height*72/25.4).toFixed(5)+"]"));assert.match(pdf,/startxref\n\d+\n%%EOF/)}
const {publicJoinUrl,safeJoinTarget}=loadTs("lib/public-url.ts");
assert.equal(publicJoinUrl("cafe-noma"),"https://kreyviapp.com/unirse/cafe-noma");
assert.equal(safeJoinTarget("/unirse/cafe-noma?alta=1"),"/unirse/cafe-noma?alta=1");
for(const value of ["https://evil.example","//evil.example","/unirse/../admin","/unirse/cafe?next=https://evil.example"])assert.equal(safeJoinTarget(value),null);

const {CARD_RATIO,posterAssetUrl}=loadTs("lib/counter-poster-export.ts");
assert.ok(Math.abs(CARD_RATIO-1.586)<.001);
for(const origin of ["https://kreyviapp.com","https://www.kreyviapp.com","https://kreyvi.com","https://www.kreyvi.com"]){assert.equal(posterAssetUrl(origin+"/api/assets/business-assets/id/logo.webp?w=512",96),"/api/assets/business-assets/id/logo.webp?w=96");}
const joinUi=readFileSync(new URL("../../components/PublicJoinCard.tsx",import.meta.url),"utf8");
assert.ok(joinUi.indexOf('className="join-action-panel"')<joinUi.indexOf('<CustomerStampRewards'));
assert.match(joinUi,/<MerchantCard business=\{business\}/);

assert.match(posterUi,/QR para mostrador/);
// The poster is intentionally fixed: all copy must always be present.
assert.doesNotMatch(posterUi,/showTitle|showSubtitle|showFooter|poster-options|type="checkbox"/);
assert.match(posterUi,/TU CLUB DE RECOMPENSAS/);
assert.match(posterUi,/Consigue tu tarjeta digital gratis\./);
assert.match(posterUi,/Escanea y empieza/);
assert.match(posterUi,/Sin descargar ninguna app/);
assert.match(posterUi,/<svg x="22\.5" y="68"/);
assert.match(posterUi,/Descargar PDF/);
assert.match(posterUi,/Descargar PNG/);
assert.match(posterUi,/Escanea y/);

const sharedStampCard=readFileSync(new URL("../../components/StampCard.tsx",import.meta.url),"utf8");
assert.doesNotMatch(sharedStampCard,/CLUB DE RECOMPENSAS|REWARDS CLUB/);
assert.match(sharedStampCard,/className="stamp-visual-pill stamp-visual-brand"/);
assert.match(sharedStampCard,/backgroundColor:"rgba\(255,255,255,\.88\)"/);
assert.match(sharedStampCard,/kreyv-pegada-vino-mostaza-claro\.svg/);
assert.match(sharedStampCard,/kreyv-pegada-tinta-maiz-claro\.svg/);
assert.match(sharedStampCard,/alt=\{BRAND_NAME\}/);
const customerCard=readFileSync(new URL("../../components/LoyaltyCard.tsx",import.meta.url),"utf8");
assert.match(customerCard,/<MerchantCard business=\{business\}/);
console.log("Shared cards: KREYVI brand capsule on a translucent neutral background.");

assert.doesNotMatch(installUi,/name="Café Noma"/);
assert.match(es.benefits.items[3].title,/sin conectar tu POS/i);
assert.match(en.benefits.items[3].title,/no POS integration/i);
assert.doesNotMatch(landingUi,/loi-hero-spark|✦/);

const contactUi=readFileSync(new URL("../../components/SupportForm.tsx",import.meta.url),"utf8");
const contactPage=readFileSync(new URL("../../app/contacto/page.tsx",import.meta.url),"utf8");
assert.match(contactPage,/<PublicHeader lang=\{lang\} page="contact"\/>/);
assert.match(contactPage,/<PublicFooter lang=\{lang\} page="contact"\/>/);
assert.match(contactUi,/Contacta con nosotros/);
assert.match(contactUi,/fetch\(access\?"\/api\/leads":"\/api\/support"/);
assert.match(contactUi,/consent_contact:data.consent==="on"/);
assert.match(contactUi,/name="consent" required/);
assert.match(contactUi,/honeypot-field/);
assert.match(landingUi,/publicBusinessContactHref\(lang\)/);
assert.match(publicNav,/topic=business_access/);
assert.doesNotMatch(publicNav,/Help & support|Ayuda y soporte/);

const nextConfig=readFileSync(new URL("../../next.config.ts",import.meta.url),"utf8");
assert.doesNotMatch(nextConfig,/source\s*:\s*"\/"\s*,\s*destination\s*:\s*"\/presentacion"/,"The Next.js rewrite cannot shadow the customer home");

const installedEntry=readFileSync(new URL("../../components/InstalledAppEntry.tsx",import.meta.url),"utf8");
assert.match(installedEntry,/display-mode: standalone/);
assert.match(installedEntry,/if\(!browser&&standalone&&location.pathname==="\/"\)window.location.replace\("\/entrar"\)/);
assert.match(installedEntry,/display-mode: browser/);
assert.match(rootPage,/<InstalledAppEntry\/><main className="customer-public" data-public-landing="customer">/,"The public server-rendered landing is independent of the legacy installed-app fallback");
assert.doesNotMatch(rootPage,/<InstalledAppEntry>/,"Never wrap public content in a client-side auth boundary");
assert.doesNotMatch(installedEntry,/auth.getUser|localStorage/,"The public browser landing never depends on the session");
assert.match(rootPage,/dynamic="force-dynamic"/);

assert.match(nextConfig,/beforeFiles:\[\{source:"\/",destination:"\/inicio"\}/,"Root is served from a dedicated public customer route without an external redirect");
const publicAlias=readFileSync(new URL("../../app/inicio/page.tsx",import.meta.url),"utf8");
assert.match(publicAlias,/return <CustomerHome searchParams=\{searchParams\}\/>/);
assert.doesNotMatch(publicAlias,/redirect\(|auth.getUser/);

const customerCss=readFileSync(new URL("../../app/customer-entry.css",import.meta.url),"utf8");
assert.match(rootPage,/customer-public-hero-inner/);
assert.match(customerCss,/\.customer-public-hero\{[^}]*linear-gradient\(125deg,#3d0f1b/,"Customer hero uses the rich wine palette");
assert.match(customerCss,/\.customer-public-copy h1 em\{color:#f2ca7e/,"Gold emphasis ties both presentations together");
assert.match(rootPage,/Volver tiene premio/);

// curl must finish downloading the full body before a quiet grep can exit.
const deployWorkflow=readFileSync(new URL("../../.github/workflows/deploy.yml",import.meta.url),"utf8");
assert.doesNotMatch(deployWorkflow,/curl[^\n]*\|\s*grep\s+[^\n]*q/,"No premature pipe closure under pipefail");
assert.match(deployWorkflow,/bash scripts\/check-public-pages\.sh "http:\/\/127\.0\.0\.1:3100"/,"Production uses the same public checks as the candidate image");
assert.match(deployWorkflow,/push_config="\$\(curl/,"Web Push response is fully read before checking");

// The public site must use the exact same card renderer as the merchant designer.
const exampleUi=readFileSync(new URL("../../components/PublicExampleCard.tsx",import.meta.url),"utf8");
for(const ui of [rootPage,landingUi,installUi]){assert.match(ui,/<PublicExampleCard /);assert.doesNotMatch(ui,/<StampCard /);}
assert.match(ownerUi,/<MerchantCard business=\{biz\}/);
assert.match(exampleUi,/<MerchantCard business=\{business\} program=\{program\}/);
assert.match(exampleUi,/active:false,public_listing:false/);
assert.match(exampleUi,/card_photo_url:ex\.photo/);
assert.match(exampleUi,/logo_url:ex\.logo/);
assert.match(exampleUi,/card_background:ex\.fallback/);
assert.doesNotMatch(exampleUi,/qrValue|fetch\(|\.rpc\(/);
for(const kind of ["coffee","gelato","tacos","beauty"])assert.ok(exampleUi.includes(kind+":{"));
for(const file of ["lumora.svg","nivela.svg","nopal.svg"])assert.match(readFileSync(new URL("../../public/brand/public-examples/"+file,import.meta.url),"utf8"),/<svg/);
console.log("Public examples share the merchant card, native stamp layout, independent logos and photographic backgrounds.");

// Commercial capability matrix: all features remain visible in compact groups.
const growthUi=readFileSync(new URL("../../components/BusinessGrowth.tsx",import.meta.url),"utf8");
assert.doesNotMatch(growthUi,/Comparativa orientativa con tarjetas de papel/);
for(const label of ["Lealtad y recompensas","Tu escaparate digital","Campañas, promociones y juegos","Clientes, analítica y reportes","Equipos, cadenas y franquicias","Carta disponible en varios idiomas","Juegos con premios","Rendimiento de campañas","Reportes globales y comparativas por sucursal"])assert.ok(growthUi.includes(label),label+" must remain in the public comparison");
assert.match(growthUi,/groups\.map\(group=>/);
assert.match(landingUi,/loi-operations-grid/);
assert.match(landingUi,/publicBusinessDemoHref\(lang\)/);
assert.ok(landingUi.indexOf('section="comparativa"')<landingUi.indexOf('section="crecimiento"'));
console.log("Public comparison: grouped capabilities, consolidated sections and demo CTAs verified.");

// The public mini-builder must keep the actual merchant card renderer and local-only controls.
assert.match(growthUi,/PUBLIC_DEMO_BACKGROUNDS\.map/);
assert.match(growthUi,/DEMO_STAMPS\.map/);
assert.match(growthUi,/<PublicExampleCard kind=\{selected.kind\}[^>]*stampKind=\{stamp\}/);
assert.match(growthUi,/Math\.max\(0,Math\.min\(DEMO_TOTAL,n\+delta\)\)/);
assert.match(exampleUi,/stamp_icon:stampKind\?\?ex.icon/);
assert.doesNotMatch(growthUi,/fetch\(|\.rpc\(/,"Public card simulation does not alter real accounts");
console.log("Compact card builder uses native card rendering, local artwork and bounded stamp simulation.");
