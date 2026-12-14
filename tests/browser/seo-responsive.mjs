import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium,webkit} from "playwright";

const origin=process.env.SEO_AUDIT_ORIGIN||"http://127.0.0.1:3000";
const source=await readFile(new URL("../../lib/seo-landings.ts",import.meta.url),"utf8");
const marker="export const seoLandings:SeoLanding[]=";
const start=source.indexOf(marker)+marker.length;
const entries=JSON.parse(source.slice(start,source.indexOf(";\nexport const seoPath",start)));
const routes=entries.map(e=>({path:(e.category==="guide"?"/recursos/":"/soluciones/")+e.slug,...e}));
assert.equal(routes.length,40,"Expected all forty SEO landings");
assert.equal(new Set(routes.map(e=>e.path)).size,routes.length);
const quick=process.env.SEO_AUDIT_MODE==="quick";
const smokeSlugs=new Set(["tarjetas-sellos-digitales","sistema-puntos-recompensas","programa-cashback-comercios","fidelizacion-cafeterias","menu-digital-qr","campanas-notificaciones-clientes","tarjetas-papel-vs-digitales","sellos-puntos-cashback","wifi-clientes-negocio"]);
const checkedRoutes=quick?routes.filter(e=>smokeSlugs.has(e.slug)):routes;
if(quick)assert.equal(checkedRoutes.length,smokeSlugs.size,"All representative SEO routes must exist");
const engine=process.env.SEO_AUDIT_BROWSER==="webkit"?"webkit":"chromium";
const viewports=quick?[{width:320,height:640},{width:390,height:844},{width:1440,height:900}]:engine==="webkit"?[{width:390,height:844},{width:768,height:1024},{width:1440,height:900}]:[{width:320,height:640},{width:390,height:844},{width:600,height:900},{width:768,height:1024},{width:844,height:390},{width:1024,height:768},{width:1440,height:900},{width:1920,height:1080}];
const out="artifacts/seo-responsive/"+engine;
await mkdir(out,{recursive:true});
const browser=await (engine==="webkit"?webkit:chromium).launch({headless:true});
const context=await browser.newContext({viewport:viewports[0],serviceWorkers:"block",reducedMotion:"reduce",deviceScaleFactor:1});
const page=await context.newPage();
const errors=[],results=[];
let currentPath="";
page.on("pageerror",error=>errors.push({path:currentPath,error:error.message}));
async function settle(){
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
}
async function inspect(){
 return page.evaluate(()=>{
  const problems=[];
  const root=document.querySelector(".seo-main,.seo-resource-index");
  const tolerance=2;
  const rect=el=>el.getBoundingClientRect();
  const shown=el=>{const r=rect(el);return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=="hidden"};
  const within=(a,b)=>a.left>=b.left-tolerance&&a.right<=b.right+tolerance&&a.top>=b.top-tolerance&&a.bottom<=b.bottom+tolerance;
  const visible=(el)=>shown(el)&&getComputedStyle(el).display!=="none";
  if(!root)return {problems:["Missing SEO content"],cards:0};
  if(document.documentElement.scrollWidth>innerWidth+tolerance)problems.push("Document width "+document.documentElement.scrollWidth+" > "+innerWidth);
  for(const el of root.querySelectorAll(".seo-container,.seo-demo,.seo-feature,.seo-aside,.seo-cta,.seo-benefits article,.seo-step-grid article,.seo-related>div>a,.seo-index-grid>a,.seo-actions>a,.seo-feature button,.seo-feature input:not([type=checkbox]),.seo-feature select,.kg-card-builder button")){
   if(!visible(el))continue;const r=rect(el);
   if(r.left< -tolerance||r.right>innerWidth+tolerance)problems.push("Viewport clipping: "+el.className+" "+el.textContent?.trim().slice(0,40));
   const panel=el.closest(".seo-demo,.seo-aside,.seo-feature,.kg-card-builder");
   if(panel&&panel!==el&&!within(r,rect(panel)))problems.push("Panel clipping: "+el.tagName+" "+el.textContent?.trim().slice(0,40));
  }
  const cards=[...root.querySelectorAll(".wallet-card-static")];
  for(const card of cards){
   const box=rect(card),parent=card.closest(".seo-card-preview,.kg-builder-preview");
   if(!parent||!within(box,rect(parent)))problems.push("Card exceeds preview");
   if(box.left< -tolerance||box.right>innerWidth+tolerance)problems.push("Card exceeds viewport");
   if(card.scrollHeight>card.clientHeight+tolerance||card.scrollWidth>card.clientWidth+tolerance)problems.push("Card content exceeds dimensions");
   const sections=[...card.querySelectorAll(".customer-wallet-card-head,.customer-wallet-progress,.customer-wallet-card-body,.customer-wallet-card-foot")];
   for(let i=0;i<sections.length;i++){
    const section=sections[i],r=rect(section);
    if(!within(r,box)||!visible(section))problems.push("Cut or hidden card section: "+section.className);
    if(i>0&&rect(sections[i-1]).bottom>r.top+tolerance)problems.push("Overlapping card sections: "+section.className);
   }
   for(const node of card.querySelectorAll(".wallet-face-title strong,.wallet-face-title small,.customer-wallet-progress strong,.customer-wallet-progress small,.customer-wallet-card-foot>span,.customer-wallet-card-foot>img,.customer-wallet-balance,.stamp-slot")){
    if(!within(rect(node),box))problems.push("Clipped card content: "+node.className+" "+node.textContent?.trim().slice(0,40));
    if(node.classList.contains("stamp-slot")){const b=rect(node);if(b.width<12||b.height<12||Math.abs(b.width-b.height)>2)problems.push("Invalid stamp dimensions "+b.width+"x"+b.height);}
    else if(node.tagName!=="IMG"){
     if(node.scrollWidth>node.clientWidth+tolerance||node.scrollHeight>node.clientHeight+tolerance)problems.push("Truncated label: "+node.textContent?.trim().slice(0,60));
     const range=document.createRange();range.selectNodeContents(node);
     for(const line of range.getClientRects())if(line.width>0&&line.height>0&&!within(line,box))problems.push("Text outside card: "+node.textContent?.trim().slice(0,60));
    }
   }
   const artwork=card.querySelector(".card-artwork");
   if(artwork&&!within(rect(artwork),box))problems.push("Card artwork outside card");
   if(artwork?.dataset.artworkState==="error")problems.push("Card artwork could not load");
  }
  return {problems:[...new Set(problems)],cards:cards.length};
 });
}
async function readyCards(){
 // Scroll each example into view so both lazy artwork and lower cards can settle.
 const cards=page.locator(".seo-main .wallet-card-static");
 for(let i=0;i<await cards.count();i++){
  const card=cards.nth(i);await card.scrollIntoViewIfNeeded();
  const artwork=card.locator(".card-artwork");
  if(await artwork.count())await card.locator('.card-artwork[data-artwork-state="ready"],.card-artwork[data-artwork-state="error"]').waitFor({state:"attached",timeout:30000});
 }
 await page.evaluate(()=>window.scrollTo(0,0));await settle();
}
async function check(path,width,variant="default"){
 const result=await inspect();results.push({path,width,variant,...result});
 if(result.problems.length)console.error("SEO_LAYOUT_FAIL",path,width,variant,JSON.stringify(result.problems));
 return result;
}
try{
 for(const entry of checkedRoutes){
  currentPath=entry.path;
  try{
   await page.setViewportSize(viewports[0]);
   const response=await page.goto(origin+entry.path,{waitUntil:"domcontentloaded",timeout:90000});
   assert.equal(response?.status(),200);
   await page.locator(".seo-main h1").waitFor();
   assert.equal(await page.locator(".seo-main h1").innerText(),entry.title);
   assert.equal(await page.locator(".seo-main h1").count(),1);
   assert.ok(await page.locator('.seo-main a[href="/demo"]').count()>=2);
   await readyCards();
   for(const viewport of viewports){
    await page.setViewportSize(viewport);await settle();
    const result=await check(entry.path,viewport.width);
    if(!result.cards)result.problems.push("Missing loyalty card demonstration");
    // Capture mobile, tablet and desktop screenshots plus any viewport with a defect.
    if((!quick&&[320,390,768,1440].includes(viewport.width))||result.problems.length)
     await page.screenshot({path:out+"/"+entry.slug+"-"+viewport.width+".png",fullPage:true,animations:"disabled",timeout:30000});
   }
   // The two comparison pages and the stamp configurator contain alternate card faces.
   await page.setViewportSize({width:320,height:640});
   const variants=entry.visual==="paperdigital"?["Digital"]:entry.visual==="models"?["Puntos","Cashback","Sellos"]:[];
   for(const variant of variants){
    await page.locator(".seo-feature").getByRole("button",{name:variant,exact:true}).click();
    await readyCards();await check(entry.path,320,variant);
    if(!quick)await page.screenshot({path:out+"/"+entry.slug+"-320-"+variant+".png",fullPage:true,animations:"disabled"});
   }
   if(entry.interactive){
    for(const variant of ["Café","Pastelería","Burgers","Helados"]){
     await page.locator(".kg-builder-backgrounds").getByRole("button",{name:variant,exact:true}).click();
     await readyCards();await check(entry.path,320,variant);
    }
   }
   console.log("SEO_LAYOUT_CHECKED",entry.path,viewports.length,"viewports");
  }catch(error){results.push({path:entry.path,variant:"navigation",problems:[String(error)]});console.error("SEO_LAYOUT_FAIL",entry.path,String(error));}
 }
 currentPath="/recursos";
 await page.goto(origin+currentPath,{waitUntil:"domcontentloaded"});
 await page.locator(".seo-resource-index h1").waitFor();
 assert.equal(await page.locator(".seo-index-grid>a").count(),40);
 for(const viewport of viewports){await page.setViewportSize(viewport);await settle();await check(currentPath,viewport.width);}
}finally{
 await writeFile(out+"/report.json",JSON.stringify({engine,routeCount:checkedRoutes.length,totalPublishedRoutes:routes.length,quick,viewports,results,errors},null,2));
 await browser.close();
}
const failed=results.filter(r=>r.problems.length);
console.log("SEO_LAYOUT_SUMMARY",JSON.stringify({engine,pages:checkedRoutes.length,quick,checks:results.length,failed:failed.length,clientErrors:errors.length}));
assert.equal(errors.length,0,"SEO client errors: "+JSON.stringify(errors));
assert.equal(failed.length,0,"SEO layout failures: "+JSON.stringify(failed));
