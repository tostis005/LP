import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import ts from "typescript";
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const code=ts.transpileModule(read("lib/customer-card-contrast.ts"),{
 compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;
const module={exports:{}};
runInNewContext(code,{module,exports:module.exports});
const contrast=module.exports.readableCardText;
const luminosity=hex=>{
 const nums=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
 return .2126*nums[0]+.7152*nums[1]+.0722*nums[2];
};
const contrastRatio=(a,b)=>{
 const x=luminosity(a),y=luminosity(b);
 return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
};
for(const bg of ["#5E1A2B","#D9A23A","#F5EFE6","#16171B","#FF7A31","#92AD95","#E9E2D7"]){
 const text=contrast(bg,"#FFFFFF");
 assert.ok(contrastRatio(bg,text)>=4.5, `Text ${text} on ${bg} must reach WCAG AA normal text`);
}
assert.equal(contrast("#5E1A2B","#FFFFFF"),"#FFFFFF");
assert.equal(contrast("#D9A23A","#FFFFFF"),"#22201F");
assert.equal(contrast("#F5EFE6","#22201F"),"#22201F");
assert.equal(contrast("#5E1A2B","#333333",true),"#FFFFFF","Photos use a dark scrim and white text");
const css=read("app/customer-app.css");
assert.match(css,/equilibrio visual 2026/);
assert.match(css,/body:has\(\.workspace-customer\)\{background:var\(--color-bg\)\}/);
assert.match(css,/\.customer-map-stage \.leaflet-tile-pane\{\s*filter:saturate/);
assert.match(css,/\.loyalty-global-bottom-nav\.loyalty-nav-customer\{\s*border:1px solid #e2d5cb;background:#fffdf9f7/);
assert.match(css,/\.workspace-customer \.qr-modal\{\s*background:var\(--color-bg\)/);
assert.match(css,/\.workspace-customer \.customer-profile-only/);
const home=read("app/app/page.tsx"),map=read("components/DiscoverDirectory.tsx");
const deck=read("components/CustomerCardDeck.tsx"),deckCss=read("app/customer-deck.css");
assert.match(home,/<CustomerCardDeck/,"Keep the customer card deck");
assert.match(deck,/onPointerMove=\{pointerMove\}/,"The wheel follows the finger throughout the gesture");assert.match(deck,/wheelDestination\(pos.current,velocity\)/,"Release retains momentum");assert.match(deck,/requestAnimationFrame/);assert.match(deckCss,/perspective:1050px/);assert.match(deckCss,/border:1px solid rgba\(255,255,255,.30\)/);
assert.match(deck,/modalOnly autoOpen/,"Open the existing QR and reward details");
assert.match(deckCss,/\.customer-wallet-tab\{/);assert.match(deckCss,/\.customer-wallet-logo\{/);
assert.match(map,/className="customer-map-stage"/,"Keep integrated discovery map");
assert.doesNotMatch(map,/Wallet|wallets/,"Keep wallet issuance hidden");
const nav=read("components/AppBottomNav.tsx");
for(const name of ["Tarjetas","Descubrir","Avisos","Ajustes","Mi perfil"])assert.match(nav,new RegExp('label:"'+name+'"'));
assert.doesNotMatch(nav,/label:"Mi QR"/);
console.log("OK: branded light surfaces, readable text, map, cards, QR and unchanged navigation.");

assert.match(css,/\.workspace-customer:has\(\.customer-first-layout\)\{[\s\S]*?var\(--color-surface\)/,"My cards uses its own light background");
assert.match(css,/\.customer-first-layout \.customer-spotlight\{[\s\S]*?var\(--color-surface\)/,"Reward highlight has a light surface");
assert.match(css,/\.customer-first-layout \.customer-spotlight h3\{color:var\(--color-brand-900\)\}/,"Dark readable reward heading");
assert.match(css,/\.customer-first-layout \.customer-spotlight-foot a\{background:var\(--color-brand\);color:var\(--color-on-brand\)/,"High contrast reward action");

const roleCss=read("app/role-app.css");
assert.match(roleCss,/\.workspace-customer \.customer-first-layout \.card-grid \.merchant-card-button\{\s*background:transparent;box-shadow:none;/,"Transparent carousel wrappers");
assert.match(roleCss,/\.workspace-customer \.customer-first-layout \.card-grid\{\s*box-sizing:border-box;width:calc\(100% \+ 24px\);margin-inline:-12px;\s*padding:12px 14px 36px;scroll-padding-inline:14px;/,"Space around the scrolling cards preserves individual shadows");
assert.match(roleCss,/\.workspace-customer \.customer-first-layout \.card-grid \.stamp-visual-card\{\s*box-shadow:0 4px 7px -3px #3d0f1b55,0 15px 22px -9px #3d0f1b66,inset 0 1px 0 #ffffff30,inset 0 0 0 1px #00000012;/,"Visible layered local elevation instead of a diffuse shadow band");

const wheelCode=ts.transpileModule(read("lib/customer-wheel.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const wheelModule={exports:{}};runInNewContext(wheelCode,{module:wheelModule,exports:wheelModule.exports});
const {wheelSlots,wheelTransform,wheelDestination,wrapIndex,wheelRadius}=wheelModule.exports;
assert.equal(wrapIndex(-1,5),4);assert.equal(wrapIndex(5,5),0);
for(const n of [1,2,3,7,163])for(const p of [-8.7,-.5,0,.4,2.7,n+.2]){
 const slots=wheelSlots(p,n);assert.equal(new Set(slots.map(x=>x.index)).size,slots.length);
 assert.ok(slots.length<=7);assert.ok(slots.every(x=>x.index>=0&&x.index<n));
 const active=slots.find(x=>x.index===wrapIndex(Math.round(p),n));assert.ok(active);
}
assert.ok(wheelTransform(.2).y<wheelTransform(.8).y);assert.ok(wheelTransform(1).z<0);assert.ok(wheelTransform(1).scale<wheelTransform(0).scale);
assert.ok(wheelDestination(1.3,.018)>=5,"A fast gesture moves several cards");
assert.ok(wheelDestination(1.3,-.018)<0,"Momentum also works in reverse");
assert.match(deckCss,/customer-wallet-lower-label/,"Lower cards keep a visible merchant label");
console.log("Circular wheel: continuous geometry, depth, inertial travel, stable unique cards and wraparound.");

assert.match(deck,/capture\.setPointerCapture\(e\.pointerId\)/);
assert.match(deck,/d\.capture=e\.currentTarget/);
assert.match(deck,/onDragStart=\{e=>e\.preventDefault\(\)\}/);
assert.match(deck,/onClickCapture=/);
assert.match(deckCss,/\.customer-wallet-tab \*\{pointer-events:none/);
const designsSql=read("db/migrations/999_zzzzzzzzzzzzzzzz_showcase_card_designs.sql");
assert.match(designsSql,/NULLIF\(btrim\(b\.card_background\),''\) IS NULL/);
assert.doesNotMatch(designsSql,/'interno-cafe-noma'/);
for(const slug of ["brunch-club","barba-norte","studio-verde","taco-lumbre","pan-mar","dulce-frontera","punto-fit","lavanda-spa","marea-pets"]){
 assert.ok(designsSql.includes("'interno-"+slug+"'"));
 assert.match(read("public/brand/card-designs/showcase-"+slug+".svg"),/<svg.*viewBox="0 0 860 540"/);
}

const vividSql=read("db/migrations/999_zzzzzzzzzzzzzzzzzz_vivid_showcase_card_designs.sql");
assert.match(vividSql,/CREATE OR REPLACE FUNCTION public\.apply_internal_showcase_card_designs/);
assert.match(vividSql,/b.slug='interno-'\|\|d.slug AND b.name=d.name/);
assert.match(vividSql,/b.card_background='\/brand\/card-designs\/showcase-'\|\|d.slug\|\|'\.svg'/);
assert.doesNotMatch(vividSql,/'cafe-noma'/);
for(const slug of ["brunch-club","barba-norte","studio-verde","taco-lumbre","pan-mar","dulce-frontera","punto-fit","lavanda-spa","marea-pets"]){
 assert.ok(vividSql.includes("'"+slug+"'"));
 assert.match(read("public/brand/card-designs/gallery-vivid-"+slug+".svg"),/<svg.*viewBox="0 0 860 540"/);
}
assert.match(read("components/StampCard.tsx"),/gallery-\(food\|vivid\)-/);
assert.match(read("components/WalletCardFace.tsx"),/gallery-\(food\|vivid\)-/);

// Compact home ends at the card deck; recovery remains accessible above it.
assert.match(home,/customer-home-compact/);
assert.doesNotMatch(home,/TUS RECOMPENSAS|Desliza para girar/);
assert.doesNotMatch(home,/customer-spotlight|customer-activity-section|Actividad reciente/);
assert.ok(home.indexOf('className="customer-hidden-compact"')<home.indexOf("<CustomerCardDeck"),"Retired cards have a compact shortcut above the deck");
assert.match(home,/className="customer-hidden-dialog"|className="modal-backdrop customer-hidden-dialog"/);
assert.match(home,/className="customer-home-shortcuts"/);
assert.match(read("components/CustomerProfileReminder.tsx"),/<dialog ref=\{dialog\}/);
assert.match(read("components/CustomerProfileReminder.tsx"),/el\.showModal\(\)/);
assert.match(deck,/node\.getBoundingClientRect\(\)\.top/);
assert.match(deck,/rect\.top:viewBottom/);
assert.match(deckCss,/height:var\(--wallet-available-height/);
const cardMenu=read("components/LoyaltyCard.tsx");
assert.ok(cardMenu.indexOf("<CustomerStampRewards program=")<cardMenu.indexOf("<GrowthCustomer membership="),"Milestone rules precede claimable rewards and promotions");
assert.ok(cardMenu.indexOf("<GrowthCustomer membership=")<cardMenu.indexOf("<CustomerBusinessInfo key=")&&cardMenu.indexOf("<CustomerBusinessInfo key=")<cardMenu.indexOf("customer-card-visits"),"Rewards precede the map/menu, which precede the history");
assert.doesNotMatch(cardMenu,/premios intermedios canjeados|Cada visita tiene algo bueno|Seguir explorando/);
assert.match(cardMenu,/<details className="customer-card-accordion customer-card-milestones">/);assert.match(read("components/GrowthCampaigns.tsx"),/<details className="customer-card-accordion customer-card-promotions">/);
assert.match(cardMenu,/g.available&&!g.redeemed/);
assert.match(read("components/BusinessMenu.tsx"),/integrated-address-heading menu-public-header/);
assert.match(read("components/business-menu.css"),/menu-public-category\{padding:0;border:0/);
assert.match(read("components/business-menu.css"),/border-bottom:2px solid var\(--color-brand/);
assert.match(cardMenu,/<\/div><\/details>\}\s*<PublicBusinessHours/,"Location closes before the independent hours component");
assert.match(css,/\.customer-card-detail-header\{position:relative;/,"Favorite and close scroll with the detail");
assert.doesNotMatch(css,/\.customer-card-detail-header\{[^}]*position:(?:sticky|fixed)/);
assert.doesNotMatch(home,/\.from\("loyalty_transactions"\)/,"Home no longer fetches its removed activity feed");
assert.match(deckCss,/height:clamp\(300px/);
// Project every visible edge through perspective, for short and tall screens.
for(const height of [300,320,360,390,430,470])for(const cardHeight of [205,218])for(let offset=-3.5;offset<=3.5;offset+=.025){
 const g=wheelTransform(offset,wheelRadius(height,cardHeight));if(g.opacity<=0)continue;
 const radians=g.rotate*Math.PI/180;
 for(const edge of [-cardHeight/2,cardHeight/2]){
  const y=g.y+edge*g.scale*Math.cos(radians),z=g.z+edge*g.scale*Math.sin(radians);
  const projected=y*1050/(1050-z);
  assert.ok(Math.abs(projected)<height/2-12,"Visible wheel card stays within stage: "+height+" "+offset);
 }
}
assert.match(deckCss,/body\.kreyvi-wallet-home\{padding-bottom:0\}/,"Do not reserve bottom nav twice");
assert.match(deckCss,/--kreyvi-home-viewport/);
assert.match(read("components/AppFrame.tsx"),/viewport\?\.addEventListener\("resize",update\)/);
assert.match(deck,/new ResizeObserver\(resize\)/);
assert.match(deck,/touchmove",moveTouch,\{passive:false\}/);
assert.match(deckCss,/-webkit-backface-visibility:hidden/);
assert.match(roleCss,/@supports not \(width:1cqw\)/);
console.log("OK: compact viewport, one navigation inset, adaptive unclipped wheel and WebKit fallbacks.");

const orderingModule={exports:{}};runInNewContext(ts.transpileModule(read("lib/customer-card-order.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:orderingModule,exports:orderingModule.exports});
const fixture=[{id:"a",created_at:"2026-11-28",balance:5},{id:"b",created_at:"2026-11-27",customer_favorite:true,balance:8},{id:"c",created_at:"2026-11-26",customer_hidden:true,customer_favorite:true,balance:10}];
assert.deepEqual(Array.from(orderingModule.exports.visibleWalletCards(fixture),c=>c.id),["b","a"]);
assert.equal(fixture[2].balance,10);assert.equal(fixture.length,3);
assert.match(home,/Tarjetas retiradas/);assert.match(home,/customer_hidden:false/);assert.match(read("components/LoyaltyCard.tsx"),/Quitar de Mis tarjetas/);assert.match(read("components/PublicJoinCard.tsx"),/existingHidden&&membershipId\?await db\(\).rpc\("customer_set_card_display"/);assert.match(read("components/CachedCustomerSpace.tsx"),/visibleWalletCards/);
console.log("OK: favorites first, soft hide, re-add existing membership, cached visibility.");

const balanceCode=ts.transpileModule(read("lib/client/balance-pulse.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const balanceModule={exports:{}};runInNewContext(balanceCode,{module:balanceModule,exports:balanceModule.exports,require:()=>({})});
const {earnedIncrease,newStampIndex}=balanceModule.exports;
assert.equal(earnedIncrease(7,9),2);assert.equal(earnedIncrease(9,7),0);assert.equal(earnedIncrease(7,7),0);
assert.deepEqual(Array.from({length:10},(_,i)=>i).filter(i=>newStampIndex(i,7,9)),[7,8]);
const live=read("lib/client/live-card-balances.ts");
assert.match(live,/schedule\(delay\)/);assert.match(live,/document.visibilityState==="hidden"/);assert.match(live,/KREYVI_CARD_CHANGED/);assert.match(live,/\.eq\("customer_id",userId\)/);
assert.match(home,/cardStateChanged\(cards,rows\)\)await load\(true\)/);assert.match(home,/if\(quiet\)return/);
assert.match(read("components/LoyaltyCard.tsx"),/qr-live-balance/);assert.match(read("components/StampMarks.tsx"),/is-newly-earned/);assert.match(read("components/stamp-milestones.css"),/prefers-reduced-motion:no-preference/);
console.log("OK: foreground balance refresh, push invalidation, newly earned stamps only, fullscreen feedback.");

// External wallet: shared wheel, no image storage or merchant membership.
const extModal=read("components/ExternalCardModal.tsx"),extBarcode=read("lib/client/external-barcode.ts"),extClient=read("lib/client/external-cards.ts");
assert.match(home,/className="external-add-link"/);assert.match(home,/external=\{personal\}/);
assert.match(deck,/item\.personal/);assert.match(deck,/<ExternalCardDetail/);
assert.match(extModal,/navigator\.mediaDevices\.getUserMedia\(externalCameraConstraints\(id\)\)/);assert.match(extModal,/element\.srcObject=stream/);assert.match(extModal,/rememberExternalCamera\(cameraSession\.current\)/);assert.match(extModal,/switchCamera/);assert.match(extModal,/scanExternalPhoto\(file\)/);assert.match(extModal,/e\.target\.value=""/);
assert.match(extModal,/element\.addEventListener\("playing",startFrameLoop\)/);
assert.match(extModal,/await element\.play\(\)/);
assert.match(extModal,/ctx\.drawImage\(element,0,0,canvas\.width,canvas\.height\)/);assert.match(extModal,/scanExternalQuick\(element,element\.videoWidth,element\.videoHeight,canvas\)/);assert.match(extModal,/await scanExternalImage\(canvas,canvas\.width,canvas\.height,\(\)=>!abandoned\(\),recoveryRegion\+\+\)/);assert.match(extModal,/if\(missedFrames%3===0\)/);assert.match(extBarcode,/scanExternalImage\(image,image\.naturalWidth,image\.naturalHeight\)/);
assert.match(extBarcode,/verifyCode\(decodeGray\(gray,width,height,true\)\)/);
assert.match(extBarcode,/URL\.revokeObjectURL\(url\)/);assert.match(extBarcode,/decodeCanvas\(canvas,liveRegion===undefined\)/);assert.match(extBarcode,/liveRegion===undefined\?regions:\[regions\[liveRegion%regions\.length\]\]/);assert.match(extBarcode,/verifiedExternalCode\(decodeQuickPixels\(/);
assert.doesNotMatch(extBarcode,/fetch\(|localStorage|toDataURL/);assert.doesNotMatch(extClient,/File|Blob|FormData/);
assert.match(read("components/CachedCustomerSpace.tsx"),/<ExternalCardDetail card=\{chosen\} user=\{account.id\} offline/);
console.log("External card acquisition, local code verification, shared deck and offline access.");

// Decode synthetic anonymous Code128-C fixtures placed away from the center of a screenshot.
const pixelSource=read("lib/external-barcode-pixels.ts");
const pixelModule={exports:{}};
const {createRequire}=await import("node:module");
runInNewContext(ts.transpileModule(pixelSource,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:pixelModule,exports:pixelModule.exports,require:createRequire(import.meta.url),Uint8ClampedArray});
const {decodePixels}=pixelModule.exports;
// Code128 C start 105, pairs 00, 12, 34, checksum 25, stop 106.
const patterns=["211232","212222","112232","131123","321122","2331112"];
for(const y of [130,530,1120]){
 const width=709,height=1536,gray=new Uint8ClampedArray(width*height).fill(238);
 for(let yy=y;yy<y+70;yy++)gray.fill(255,yy*width+70,yy*width+639);
 for(let yy=y+8;yy<y+62;yy++){
  let x=120,black=true;
  for(const pattern of patterns)for(const digit of pattern){const n=Number(digit)*5;if(black)gray.fill(12,yy*width+x,yy*width+x+n);x+=n;black=!black}
 }
 const result=decodePixels(gray,width,height);
 assert.equal(result.getText(),"001234");assert.equal(result.getBarcodeFormat(),createRequire(import.meta.url)("@zxing/library").BarcodeFormat.CODE_128);
}
console.log("Code128 screenshots at different heights preserve leading zeros.");

const independent={exports:{}};runInNewContext(ts.transpileModule(read("lib/external-code128.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:independent,exports:independent.exports,Uint8ClampedArray});
const {readPlainCode128,plainCode128Runs}=independent.exports;
for(const value of ["0001234567890","6000000000000001","9710000000000002","Abc-012345"]){const runs=plainCode128Runs(value);const width=709,height=1536;const gray=new Uint8ClampedArray(width*height).fill(238);for(let y=1100;y<1210;y++){gray.fill(255,y*width+50,y*width+660);let x=100;for(let i=0;i<runs.length;i++){let n=runs[i]*3;if(i%2===0)gray.fill(10,y*width+x,y*width+x+n);x+=n;}}assert.equal(readPlainCode128(gray,width,height),value);}
assert.doesNotMatch(extModal,/type="color"/);assert.match(extModal,/external-color-spectrum/);assert.match(extModal,/onPointerDown=/);assert.match(extModal,/external-neutral-colors/);assert.match(extModal,/Color personalizado/);assert.match(extBarcode,/plainCode128Runs/);
console.log("Independent Code128 checksum, odd/even numeric IDs, ASCII and custom card colors.");

const walletFace=read("components/WalletCardFace.tsx");
assert.match(walletFace,/<StampGrid className="wallet-fitted-stamps"/);
assert.match(read("components/StampMarks.tsx"),/--stamp-rows/);
assert.match(deckCss,/container-type:size/);
assert.match(deckCss,/100cqh - 8px/);
assert.match(deckCss,/grid-auto-rows:var\(--wallet-stamp-side\)/);

assert.match(cardMenu,/<PublicBusinessHours slug=\{business.slug\} embedded publishedText=\{catalogVenue\?catalogVenue.hours:[^\n]+\}\/>\s*<BusinessMenu/,"Hours have their own collapsed section before the menu");
assert.match(cardMenu,/visibleLocations\?\.find\(l=>l.id===preferredLocation\)\?\.published_hours/,"Use the selected branch hours when available");
const publicProfile=read("components/PublicJoinCard.tsx");
assert.match(publicProfile,/<CustomerBusinessInfo key=\{business.id\} business=\{business\} program=\{program\|\|undefined\} publicLocations=\{locations\}/);
assert.ok(publicProfile.indexOf("<CustomerStampRewards")<publicProfile.indexOf("<CustomerBusinessInfo"));
assert.doesNotMatch(publicProfile,/<CustomerRewardsSection/);
assert.doesNotMatch(publicProfile,/Cada visita tiene algo bueno|Descubre negocios, elige tus favoritos|Esta ficha es para tus clientes|Estás dentro con una cuenta de negocio/);
assert.match(publicProfile,/!isBusinessAccount&&<section className="join-action-panel"/);
assert.match(publicProfile,/if\(isBusinessAccount\)/);
assert.match(publicProfile,/balance=\{isBusinessAccount\?0:existingBalance\}/);
assert.doesNotMatch(cardMenu,/Aún no hay premios disponibles/);
assert.doesNotMatch(publicProfile,/deviceCardQr|stamp_milestone_details|kreyvi:milestone:|<GrowthCustomer/);
assert.match(read("components/PublicBusinessHours.tsx"),/dateRanges\(h,today\)/);

const compactProfile=read("app/public-pages.css");
assert.match(css,/\.customer-card-detail-body\{display:flex;flex-direction:column;gap:8px\}/);
assert.match(css,/\.customer-card-accordion>summary\{[^}]*padding:6px 10px;[^}]*min-height:44px/);
assert.match(css,/\.customer-card-accordion>summary \.panel-icon\{[^}]*width:30px;height:30px/);
assert.match(css,/\.customer-card-accordion:not\(\[open\]\)>\.customer-card-accordion-content\{display:none\}/);
assert.match(compactProfile,/\.integrated-address-card \.join-address\{margin:0;padding:0;border:0;gap:2px/);
assert.match(compactProfile,/\.customer-card-hours \.public-business-hours\{margin:0;padding:0;border:0;gap:4px/);
assert.match(read("components/PublicBusinessHours.tsx"),/public-hours-heading"><span className="panel-icon"><Clock3/);
assert.match(publicProfile,/className="customer-card-detail-body"/);
assert.match(cardMenu,/className="customer-card-detail-body"/);
console.log("OK: compact 44px accordion headers, 30px icons, no duplicate address/hour separators, shared customer/public spacing.");

// Earned rewards have a visible label, an expandable QR and their actual expiration.
const prizeQr=read("components/ScanCodeDialog.tsx"),growthCustomer=read("components/GrowthCampaigns.tsx"),loyalty=read("components/LoyaltyCard.tsx");
assert.match(growthCustomer,/cardOffers\.map\(c=>embedded&&c\.entry\?<PrizeQr/);
assert.match(growthCustomer,/expiresAt=\{c\.entry\.expires_at\}/);
assert.match(prizeQr,/heading="TU PREMIO" size=\{160\} hideHint/);
assert.match(prizeQr,/Vence el \{expiry\.toLocaleDateString/);
assert.match(loyalty,/<PrizeQr key=\{g\.id\} value=\{"kreyvi:milestone:"\+g\.id\}/);
assert.match(loyalty,/<PrizeQr value=\{rewardQrUrl\} title=\{voucher\.reward_label\}/);
assert.match(css,/\.customer-card-promotions \.customer-prize-qr\{/);

// Public card keeps the shared mobile body and uses two real content columns on desktop.
assert.match(publicProfile,/className="public-card-primary"/);
assert.match(publicProfile,/className="public-card-secondary"/);
assert.match(compactProfile,/\.public-customer-profile \.public-card-primary,\.public-customer-profile \.public-card-secondary\{display:contents\}/);
assert.match(compactProfile,/@media\(min-width:850px\)\{[\s\S]*?\.public-customer-profile \.customer-card-detail-body\{display:grid;grid-template-columns:minmax\(0, \.9fr\) minmax\(0,1\.1fr\)/);

const desktopCustomer=read("app/customer-entry.css");
assert.match(desktopCustomer,/@media\(min-width:901px\)/);
assert.match(desktopCustomer,/\.workspace-customer>\.sidebar\{display:flex/);
assert.match(desktopCustomer,/\.customer-wallet-stack\.is-desktop-grid\{display:grid/);
assert.match(deck,/desktop\?items\.map/);
assert.match(cardMenu,/className="customer-card-primary-column"/);
assert.match(cardMenu,/className="customer-card-secondary-column"/);

// The desktop menu cannot flash even before the authenticated frame mounts.
assert.match(desktopCustomer,/\.loyalty-global-bottom-nav\.loyalty-nav-customer\{display:none!important\}/);
assert.doesNotMatch(desktopCustomer,/body:has\(\.workspace-customer>\.sidebar\) \.loyalty-global-bottom-nav/);
assert.match(read("components/AppFrame.tsx"),/if\(loading&&area==="customer"\)return <div className="workspace workspace-customer customer-loading-shell">/);
assert.match(desktopCustomer,/\.customer-home-top \.customer-home-compact\{width:100%;max-width:none/);
assert.match(desktopCustomer,/\.workspace-customer \.kreyv-offer-detail\{width:100%;max-width:none/);
assert.match(read("app/app/novedades/[id]/page.tsx"),/className="kreyv-offer-main"/);
assert.match(desktopCustomer,/\.customer-profile-only>\.form-stack\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(read("components/DirectoryMap.tsx"),/map.invalidateSize\(/);

// Regression: a size-contained merchant card must have a definite width, even on a phone.
assert.match(desktopCustomer,/\.customer-card-detail-panel \.merchant-card-detail\{width:100%;min-width:0;max-width:460px/);
assert.match(loyalty,/className="customer-card-qr-title">QR de tu tarjeta/);
assert.match(prizeQr,/className="customer-prize-title"\>\{title\}/);
assert.match(loyalty,/<details className="customer-card-accordion customer-card-location"/);
assert.match(loyalty,/<details className="customer-card-accordion customer-card-history">/);
assert.match(read("components/BusinessMenu.tsx"),/<details className="customer-card-accordion business-menu-public customer-card-menu"/);

assert.match(loyalty,/className="customer-card-accordion customer-card-location" aria-label="Ubicación"/);
assert.match(loyalty,/className="customer-card-accordion-title">Ubicación<\/span>/);

assert.match(read("components/PublicBusinessHours.tsx"),/<details className="customer-card-accordion customer-card-hours" aria-label="Horario"(?:\s+onToggle=\{[^\n]*?\})?><summary>/);
assert.match(read("components/PublicBusinessHours.tsx"),/className="customer-card-accordion-title">Horario<\/span>/);
assert.doesNotMatch(loyalty,/Ubicación y horario/);

const rewardShortcutSource=read("components/RewardsWallet.tsx");
assert.match(rewardShortcutSource,/games=data\.experiences\.filter\(e=>isGameKind\(e\.kind\)\)\.length/);
assert.match(rewardShortcutSource,/if\(loading\|\|error\|\|\(!count&&!games\)\)return null/);
assert.match(rewardShortcutSource,/\.filter\(Boolean\)\.join\(" · "\)/);

// Shared refresh keeps the real wheel and personal cards.
const refresh=read("app/kreyvi-visual-refresh.css");
assert.match(read("app/layout.tsx"),/import "\.\/customer-entry\.css";\s*import "\.\/kreyvi-visual-refresh\.css";/);
assert.ok(refresh.includes("--kreyvi-stamp-glass:rgba(255,253,248,.84)"));
assert.match(refresh,/customer-wallet-card-body\{\s*background:transparent/);
assert.match(refresh,/kreyv-header-bell::before/);
assert.match(walletFace,/showcaseCardPhoto\(b\.slug,b\.card_background\)/);
assert.ok(refresh.includes("width:100%;max-width:none;box-sizing:border-box;border:0"));
assert.ok(refresh.includes("bottom:var(--kreyvi-viewport-bottom,0px)"));
assert.ok(refresh.includes("env(safe-area-inset-bottom,0px)"));
assert.ok(refresh.includes("var(--kreyvi-header-wave)"));
assert.match(home,/Añadir tarjeta externa/);
assert.match(home,/setAddingExternal\(true\)/);
assert.match(deck,/ExternalCardFace card=\{c\} compact/);
assert.match(walletFace,/customer-wallet-progress/);
assert.match(walletFace,/p\.reward_cost-balance/);
console.log("OK: global refresh, full-width safe-area navigation, neutral card panels and real progress.");

// One shared header, real curved waves and consistent detail actions.
assert.doesNotMatch(deckCss,/customer-native-header\{height:54px/);
assert.ok(refresh.includes("height:var(--kreyvi-header-height);min-height:var(--kreyvi-header-height)"));
assert.ok(refresh.includes("width:var(--kreyvi-header-logo-width)"));
assert.ok(refresh.includes(".workspace-customer .qr-modal.customer-card-detail-panel"));
assert.ok(refresh.includes(".customer-card-header-actions :is(.customer-card-favorite,.modal-close)::before"));
assert.ok(refresh.includes("kreyvi-action-wave.svg"));
assert.match(read("public/brand/kreyvi-header-wave-vino.svg"),/<path d="[^"]*C/);
assert.match(read("public/brand/kreyvi-header-wave-tinta.svg"),/<path d="[^"]*C/);
assert.match(read("public/brand/kreyvi-action-wave.svg"),/<path fill="black" d="[^"]*C/);
console.log("OK: unified header geometry, continuous brand wave, shared detail actions.");

// Keep the original workspace DOM and reuse the same native header during loading.
const loadingRoute=read("app/app/loading.tsx"),frameSource=read("components/AppFrame.tsx");
assert.match(loadingRoute,/className="workspace workspace-customer customer-loading-shell"/);
assert.match(loadingRoute,/<CustomerNativeHeader\/>/);
assert.match(frameSource,/customer-loading-shell">\{sidebar\}<div className="workspace-main"><CustomerNativeHeader\/>/);
assert.match(frameSource,/area==="customer"&&<CustomerNativeHeader\/>/);
assert.match(read("components/CustomerNativeHeader.tsx"),/<Brand href="\/app"\/><CustomerInboxBell\/>/);
assert.match(refresh,/customer-card-header-actions>button\{\s*position:relative;inset:auto/);
assert.match(refresh,/\.customer-map-stage \.leaflet-tile-pane\{\s*filter:grayscale\(1\) sepia/);
console.log("OK: shared loading header, aligned actions and warm map without a new navigation layout.");

// Loading remains in the content region; the larger indicator and map tint are isolated.
assert.match(refresh,/kreyvi-loading-brand\{\s*display:block;width:min\(200px,62vw\)/);
assert.doesNotMatch(refresh,/kreyvi-loading-motion|kreyvi-loading-caption/);
assert.match(read("components/KreyviLoading.tsx"),/className="kreyvi-loading-brand"/);
assert.doesNotMatch(read("components/KreyviLoading.tsx"),/kreyvi-loading-motion|kreyvi-loading-caption/);
assert.match(read("app/role-app.css"),/animation:kreyvi-logo-breathe/);
assert.match(refresh,/kreyvi-loading\{\s*display:flex;flex-direction:column;align-items:center;justify-content:center/);
assert.ok(refresh.includes('filter:url("#kreyvi-map-cream-wine")'));
assert.match(read("components/DirectoryMap.tsx"),/id="kreyvi-map-cream-wine"/);
assert.doesNotMatch(refresh,/filter:url\("\/brand\/kreyvi-map-palette/);
assert.match(read("public/brand/kreyvi-header-wave-vino.svg"),/#5E1A2B/);
assert.match(read("public/brand/kreyvi-header-wave-vino.svg"),/#D9A23A/);
assert.ok(JSON.parse(read("lib/showcase-photos.json"))["cafe-noma"].source.includes("images.unsplash.com/"));
assert.match(read("lib/card-images.ts"),/slug==="interno-cafe-noma"/);
console.log("OK: centered brand loading status and rose-stone cartography.");

// External cards open directly; the carousel reserves room for the action.
assert.doesNotMatch(home,/customer-add-menu|customer-add-options/);
assert.match(home, /<CustomerCardDeck cards=\{visibleCards\}/);
assert.match(home, /className="customer-wallet-add"><button type="button" className="external-add-link"[^>]*onClick=\{\(\)=>setAddingExternal\(true\)\}/);
assert.ok(home.indexOf('className="customer-wallet-add"')>home.indexOf("<CustomerCardDeck cards="));
assert.match(refresh, /\.customer-wallet-add>\.external-add-link\{[^}]*min-height:44px/);
assert.match(refresh, /\.loyalty-global-bottom-nav\.loyalty-nav-customer\{background:#fffefd/);
assert.match(refresh,/\.loyalty-global-bottom-nav\.loyalty-nav-customer \.mobile-bottom-link\.active:before\{top:auto;bottom:2px;background:var\(--color-accent\)/);
assert.match(read("components/CustomerCardDeck.tsx"),/bottom-top-10-actionReserve/);
assert.match(read("lib/card-images.ts"),/cafe-noma-latte\.webp/);
assert.ok(JSON.parse(read("lib/showcase-photos.json"))["cafe-noma-latte"].source.includes("photo-1721277000438-488066df7ac8"));
console.log("OK: approved wave treatment, clear external card action, inline map palette and coffee photo.");

// Initial content appears together; do not insert a rewards row after the wheel.
assert.match(home,/const rewardState=useRewards\(account.user.id,30000\)/);
assert.match(home,/if\(loading\|\|rewardState.loading\|\|!personalReady\)return <KreyviLoading/);
assert.match(home,/<RewardsShortcut \{\.\.\.rewardState\}\/>/);
assert.match(refresh,/body:has\(\.loyalty-nav-customer\)\{padding-bottom:0\}/);
assert.match(refresh,/padding-bottom:calc\(80px \+ env\(safe-area-inset-bottom,0px\)\)/);
console.log("OK: stable initial wallet, shared animated wordmark and one bottom inset.");

// The unowned public card is a full-screen detail, not a second branded landing page.
assert.match(publicProfile,/public-card-fullscreen workspace-customer/);
assert.doesNotMatch(publicProfile,/<Brand\b|className="join-top"|Explorar negocios/);
assert.match(publicProfile,/className="modal-close" aria-label="Cerrar"/);
assert.ok(publicProfile.indexOf('className="customer-card-detail-header"')<publicProfile.indexOf('{loading?<div className="join-box"'));
assert.match(refresh,/body:has\(\.public-card-fullscreen\) \.loyalty-global-bottom-nav\{display:none!important\}/);
assert.doesNotMatch(read("components/AppBottomNav.tsx"),/path\.startsWith\("\/unirse\/"\)/);

// Public and saved cards share the same wave anchor and explicit icon paint order.
assert.doesNotMatch(refresh,/\.public-customer-detail \.customer-card-header-actions \.modal-close\{position:static/);
assert.match(refresh,/\.workspace-customer \.customer-card-detail-panel \.customer-card-header-actions>button\{\s*position:relative;inset:auto;display:grid;place-items:center;isolation:isolate/);
assert.match(refresh,/\.workspace-customer \.customer-card-detail-panel \.customer-card-header-actions>button::before\{\s*position:absolute;inset:0;z-index:0/);
assert.match(refresh,/\.workspace-customer \.customer-card-detail-panel \.customer-card-header-actions>button>svg\{\s*position:relative;z-index:1;display:block;width:22px;height:22px/);
