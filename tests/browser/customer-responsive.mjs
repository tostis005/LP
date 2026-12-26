import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
const origin="http://127.0.0.1:3000";
const uuid=n=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const now=new Date().toISOString(),customer=uuid(1),offerId=uuid(91);
const user={id:customer,email:"cliente@example.test",email_verified:true,created_at:now,user_metadata:{full_name:"Cliente de prueba con nombre largo",whatsapp:"+525512345678"}};
const businesses=Array.from({length:5},(_,i)=>({id:uuid(10+i),name:["Cafetería de especialidad con un nombre largo","Panadería artesanal","Restaurante de barrio","Heladería","Negocio disponible"][i],slug:"fixture-"+i,description:"Información del negocio y sus recompensas.",logo_url:null,category:"Cafetería",accent_color:"#762344",card_background:null,card_text:null,currency:"MXN",public_listing:true,active:true}));
const programs=businesses.map((b,i)=>({id:uuid(20+i),business_id:b.id,type:"stamps",reward_cost:10,reward_label:"Una recompensa especial por tus compras",cashback_bps:0,points_per_euro:1}));
const memberships=businesses.slice(0,4).map((b,i)=>({id:uuid(30+i),business_id:b.id,customer_id:customer,card_token:uuid(40+i),balance:4,total_earned:4,created_at:now,businesses:b,customer_favorite:i===0,customer_hidden:false}));
const locations=businesses.map((b,i)=>({id:uuid(50+i),business_id:b.id,name:b.name,address:"Avenida de prueba número 123",city:"Tijuana",country:"México",lat:32.5149+i*.004,lng:-117.0382+i*.004,businesses:b,visible:true}));
const offers=Array.from({length:4},(_,i)=>({id:i===0?offerId:uuid(92+i),business_id:businesses[0].id,business_name:businesses[0].name,title:"Promoción de prueba "+(i+1),preview:"Una promoción para nuestros clientes.",details:"Detalle de la promoción. ".repeat(12),terms:"Consulta las condiciones de la promoción.",kind:"offer",image_url:null,valid_from:null,valid_until:null,received_at:now,seen_at:null}));
const rewards={prizes:businesses.slice(0,3).map((b,i)=>({id:uuid(70+i),membership:memberships[i].id,business:b.name,slug:b.slug,logo:null,kind:"coupon",label:"Premio de prueba",title:"Premio de prueba",source:"milestone",status:"available",issued_at:now,expires_at:null,redeemed_at:null})),experiences:[]};
let walletResponse=rewards;
let emptyCard=false;
let publicCardTest=false;
let pointCardBalance=null;
const pointTestPhoto="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="#fdcf5e"/><circle cx="80" cy="60" r="44" fill="#ab273e"/></svg>');
const pointChoices=[{id:uuid(111),label:"Café disponible",points_cost:200,tiered:true,image_url:pointTestPhoto},{id:uuid(112),label:"Café especial",points_cost:300,tiered:true,image_url:pointTestPhoto},{id:uuid(113),label:"Regalo sorpresa",points_cost:450,tiered:true,image_url:null}];
const browser=await chromium.launch({headless:true});
await mkdir("artifacts/customer-responsive",{recursive:true});
try{
 // Exercise the real public card builder, not just static source strings.
 const demoContext=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
 try{
  const demoPage=await demoContext.newPage(),demoErrors=[];
  demoPage.on("pageerror",error=>demoErrors.push(error.message));
  await demoPage.goto(origin+"/para-negocios?lang=es",{waitUntil:"load",timeout:90000});
  const demo=demoPage.locator("#demo"),preview=demo.locator(".kg-builder-preview"),backgrounds=demo.locator(".kg-builder-backgrounds"),stamps=demo.locator(".kg-builder-stamps");
  await demo.waitFor({state:"visible",timeout:45000});
  await demoPage.waitForFunction(()=>!!document.querySelector("#demo .card-artwork-image"),null,{timeout:45000});
  assert.equal(await backgrounds.getByRole("button").count(),4);
  assert.equal(await stamps.getByRole("button").count(),6);
  assert.equal(await preview.locator(".stamp-slot.is-filled").count(),2);
  await backgrounds.getByRole("button",{name:"Café",exact:true}).click();
  await preview.getByText("Lúmora Café",{exact:true}).waitFor();
  assert.equal(await backgrounds.getByRole("button",{name:"Café",exact:true}).getAttribute("aria-pressed"),"true");
  await stamps.getByRole("button",{name:"Estrella",exact:true}).click();
  assert.equal(await stamps.getByRole("button",{name:"Estrella",exact:true}).getAttribute("aria-pressed"),"true");
  await demo.getByRole("button",{name:"Añadir sello",exact:true}).click();
  await demoPage.waitForFunction(()=>document.querySelectorAll("#demo .stamp-slot.is-filled").length===3);
  await demo.getByRole("button",{name:"Quitar sello",exact:true}).click();
  await demoPage.waitForFunction(()=>document.querySelectorAll("#demo .stamp-slot.is-filled").length===2);
  for(let n=2;n<8;n++)await demo.getByRole("button",{name:"Añadir sello",exact:true}).click();
  await demo.getByText("¡Premio conseguido!",{exact:true}).waitFor();
  assert.equal(await preview.locator(".stamp-slot.is-filled").count(),8);
  await demo.getByRole("button",{name:"Simular canje",exact:true}).click();
  await demoPage.waitForFunction(()=>document.querySelectorAll("#demo .stamp-slot.is-filled").length===0);
  assert.ok(await demo.getByRole("button",{name:"Quitar sello",exact:true}).isDisabled());
  for(const width of [1440,390,320]){
   await demoPage.setViewportSize({width,height:900});
   const layout=await demo.evaluate(el=>{const frame=el.getBoundingClientRect();return {left:frame.left,right:frame.right,viewport:innerWidth,controls:[...el.querySelectorAll("button")].every(b=>{const r=b.getBoundingClientRect();return r.left>=frame.left-1&&r.right<=frame.right+1;})}});
   assert.ok(layout.left>=-1&&layout.right<=width+1&&layout.controls,"Card builder overflow: "+JSON.stringify(layout));
   const product=demoPage.locator("#personalizacion");
   const style=await product.evaluate(el=>{
    const intro=el.querySelector(".loi-product-intro"),preview=el.querySelector(".loi-design-preview"),actions=el.querySelector(".loi-product-actions");
    const lum=color=>{const [r,g,b]=color.match(/[\d.]+/g).slice(0,3).map(v=>{const s=Number(v)/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
    const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
    const bg=getComputedStyle(el).backgroundColor;
    const texts=[...el.querySelectorAll(".loi-product-intro h2,.loi-product-intro h2 em,.loi-product-intro>p,.loi-compact-steps h3,.loi-compact-steps p")];
    const cta=actions.querySelector(".loi-button"),ctaStyle=getComputedStyle(cta);
    return {introBg:getComputedStyle(intro).backgroundImage,introPadding:parseFloat(getComputedStyle(intro).paddingTop),minContrast:Math.min(...texts.map(t=>contrast(getComputedStyle(t).color,bg))),ctaContrast:contrast(ctaStyle.color,ctaStyle.backgroundColor),ordered:intro.getBoundingClientRect().bottom<=preview.getBoundingClientRect().top+1&&preview.getBoundingClientRect().bottom<=actions.getBoundingClientRect().top+1};
   });
   assert.equal(style.introBg,"none","No legacy dark background on the introduction");
   assert.equal(style.introPadding,0,"No duplicated section padding");
   assert.ok(style.minContrast>=4.5&&style.ctaContrast>=4.5,"Readable public product text and CTA: "+JSON.stringify(style));
   if(width<=900)assert.ok(style.ordered,"Mobile intro, interactive card and instructions follow reading order");
   await product.screenshot({path:"artifacts/customer-responsive/public-demo-"+width+".png"});
  }
  // Public footer remains compact and fits even the narrowest mobile viewport.
  const footer=demoPage.locator(".shared-public-footer");
  for(const width of [1440,390,320]){
   await demoPage.setViewportSize({width,height:900});
   assert.equal(await footer.locator(".shared-public-footer-main a").count(),5);
   assert.equal(await footer.locator(".shared-public-footer-legal a").count(),2);
   assert.ok(await footer.evaluate(el=>[...el.querySelectorAll("a")].every(a=>{const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;})),"Footer links fit "+width);
  }
  // Public merchant workspace: every tab is usable, filters work and no panels leave the viewport.
  const owner=demoPage.locator("[data-owner-preview]");
  await owner.waitFor({state:"visible"});
  await owner.getByLabel("Periodo",{exact:true}).selectOption("7");
  await owner.locator(".klp-kpi").filter({hasText:"Compras registradas"}).getByText("315",{exact:true}).waitFor();
  await owner.getByLabel("Periodo",{exact:true}).selectOption("30");
  await owner.locator(".klp-kpi").filter({hasText:"Compras registradas"}).getByText("1,286",{exact:true}).waitFor();
  for(const width of [1440,390,320]){
   await demoPage.setViewportSize({width,height:900});
   for(const name of ["Resumen","Clientes","Horas y visitas","Campañas","Informes","Equipo","Sucursales"]){
    await owner.getByRole("tab",{name,exact:true}).click();
    const fit=await owner.evaluate(el=>{const box=el.getBoundingClientRect();return box.left>=-1&&box.right<=innerWidth+1&&[...el.querySelectorAll(".klp-content,.klp-panel,.klp-kpi")].every(p=>{const r=p.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1;});});
    assert.ok(fit,"Merchant preview panel fits "+name+" at "+width);
   }
   await owner.getByRole("tab",{name:"Clientes",exact:true}).click();
   await owner.getByRole("button",{name:"En riesgo",exact:true}).click();
   await owner.getByRole("button",{name:/Diego V\./}).click();
   await owner.locator(".klp-profile").getByText("Diego V.",{exact:true}).waitFor();
   await owner.getByRole("button",{name:"En riesgo",exact:true}).click();
   await owner.getByRole("tab",{name:"Resumen",exact:true}).click();
   await owner.screenshot({path:"artifacts/customer-responsive/owner-preview-"+width+".png"});
  }
  // The business installation section must not render a QR-only empty card on mobile.
  for(const width of [1440,390,320]){
   await demoPage.setViewportSize({width,height:900});
   const install=demoPage.locator(".loi-business-install"),finalCard=demoPage.locator("#empezar .loi-final-card");
   await install.locator(".loi-install-primary").waitFor({state:"visible"});
   if(width<=650){
    assert.equal(await install.locator(".loi-install-app-preview").isVisible(),false,"No empty desktop QR panel on mobile");
    assert.equal(await finalCard.locator(".loi-final-deco").isVisible(),false,"No decorative overlay over mobile CTA");
    const spacing=await demoPage.evaluate(()=>{const a=document.querySelector(".loi-business-install .loi-install-intro").getBoundingClientRect(),b=document.querySelector("#empezar .loi-final-card").getBoundingClientRect();return b.top-a.bottom;});
    assert.ok(spacing<=48,"Compact space between installation and final CTA: "+spacing);
   }else{
    await install.locator(".loi-qr-box svg").waitFor({state:"visible"});
   }
   assert.ok(await finalCard.locator('a[href="/demo"]').isVisible(),"Final demo CTA retained");
   assert.ok(await demoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Install and CTA fit viewport");
   await install.screenshot({path:"artifacts/customer-responsive/business-install-"+width+".png"});
   await finalCard.screenshot({path:"artifacts/customer-responsive/business-final-"+width+".png"});
  }
  // SEO pages share the real card renderer and responsive public visual system.
  for(const slug of ["fidelizacion-cafeterias","tarjetas-sellos-digitales"]){
   await demoPage.goto(origin+"/soluciones/"+slug,{waitUntil:"domcontentloaded",timeout:90000});
   await demoPage.locator(".seo-main h1").waitFor({state:"visible",timeout:45000});
   for(const width of [1440,390,320]){
    await demoPage.setViewportSize({width,height:900});
    const measure=await demoPage.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,hero:document.querySelector(".seo-hero-grid").getBoundingClientRect().right}));
    assert.ok(measure.scroll<=width+2&&measure.hero<=width+1,"SEO landing overflow: "+slug+" "+JSON.stringify(measure));
    await demoPage.screenshot({path:"artifacts/customer-responsive/seo-"+slug+"-"+width+".png",fullPage:true});
   }
   assert.ok(await demoPage.locator('a[href="/demo"]').count()>=2,"SEO demo CTA");
  }
  await demoPage.setViewportSize({width:390,height:900});
  await demoPage.goto(origin+"/soluciones/menu-digital-multidioma",{waitUntil:"load",timeout:90000});
  const menu=demoPage.locator(".seo-feature");
  await menu.getByRole("button",{name:"English",exact:true}).click();
  await menu.getByText("Margherita pizza",{exact:true}).waitFor();
  await menu.getByRole("button",{name:"Español",exact:true}).click();
  await menu.getByText("Pizza margarita",{exact:true}).waitFor();
  await demoPage.goto(origin+"/soluciones/campanas-notificaciones-clientes",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByRole("button",{name:"Novedades",exact:true}).click();
  await demoPage.locator(".seo-notification").getByText("Descubre algo nuevo",{exact:true}).waitFor();
  await demoPage.goto(origin+"/soluciones/fidelizacion-cadenas-franquicias",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-location-list").getByRole("button",{name:"+1 visita",exact:true}).first().click();
  await demoPage.locator(".seo-franchise-count").getByText("5 / 8",{exact:true}).waitFor();
  await demoPage.getByRole("button",{name:"Reiniciar ejemplo",exact:true}).click();
  await demoPage.locator(".seo-franchise-count").getByText("4 / 8",{exact:true}).waitFor();
  await demoPage.goto(origin+"/soluciones/juegos-premios-negocios",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByRole("button",{name:"Caja sorpresa",exact:true}).click();
  await demoPage.locator(".seo-game-preview").getByText("Caja sorpresa",{exact:true}).waitFor();
  assert.ok(await demoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"SEO feature fits mobile width");
  await demoPage.goto(origin+"/soluciones/automatizar-campanas-fidelizacion",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByRole("button",{name:"Inactividad",exact:true}).click();
  await demoPage.locator(".seo-mini-flow").getByText("Tras 30 días sin volver",{exact:true}).waitFor();
  await demoPage.goto(origin+"/soluciones/medir-visitas-fidelidad-clientes",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByRole("button",{name:"30 días",exact:true}).click();
  await demoPage.locator(".seo-metric-grid").getByText("340",{exact:true}).waitFor();
  await demoPage.goto(origin+"/soluciones/wifi-clientes-negocio",{waitUntil:"load",timeout:90000});
  await demoPage.getByRole("button",{name:"Mostrar contraseña de ejemplo",exact:true}).click();
  await demoPage.locator(".seo-feature").getByText("Ejemplo-1234",{exact:true}).waitFor();
  await demoPage.goto(origin+"/recursos/estrategias-para-fidelizar-clientes",{waitUntil:"load",timeout:90000});
  await demoPage.getByRole("checkbox",{name:"Calidad constante",exact:true}).check();
  await demoPage.locator(".seo-check-progress").getByText("1 de 10",{exact:true}).waitFor();
  await demoPage.goto(origin+"/recursos/aumentar-ventas-negocio-local",{waitUntil:"load",timeout:90000});
  await demoPage.getByLabel("Clientes que regresan",{exact:true}).fill("100");
  await demoPage.locator(".seo-sales-fields select").selectOption("MXN");
  await demoPage.waitForFunction(()=>document.querySelector(".seo-sales-result strong")?.textContent===new Intl.NumberFormat("es",{style:"currency",currency:"MXN",maximumFractionDigits:2}).format(1000));
  assert.ok(await demoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"SEO guide fits mobile width");
  await demoPage.goto(origin+"/recursos/rentabilidad-programa-fidelizacion",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByLabel("Ventas adicionales",{exact:true}).fill("2000");
  await demoPage.waitForFunction(()=>document.querySelector(".seo-sales-result strong")?.textContent===new Intl.NumberFormat("es",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(650));
  await demoPage.goto(origin+"/recursos/sellos-puntos-cashback",{waitUntil:"load",timeout:90000});
  await demoPage.locator(".seo-feature").getByRole("button",{name:"Puntos",exact:true}).click();
  await demoPage.locator(".seo-feature .seo-profile-tab").getByText("Un punto por unidad monetaria elegible. Objetivo de 300 puntos.",{exact:true}).waitFor();
  await demoPage.goto(origin+"/recursos/errores-programa-recompensas",{waitUntil:"load",timeout:90000});
  await demoPage.getByRole("checkbox",{name:"Compras elegibles definidas",exact:true}).check();
  await demoPage.locator(".seo-check-progress").getByText("1 de 9",{exact:true}).waitFor();
  assert.ok(await demoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Final SEO guide fits mobile width");
  assert.deepEqual(demoErrors,[],"Public demo client errors");
  console.log("OK: public demo background, stamp selection, purchase, redemption and responsive controls.");
 }finally{await demoContext.close();}
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
 await context.route("**/api/local/**",async route=>{
  const url=new URL(route.request().url()),path=url.pathname;
  let input={};try{input=route.request().postDataJSON()||{}}catch{}
  let response={};
  if(path.endsWith("/auth")){await new Promise(r=>setTimeout(r,600));response={data:{user}};}
  else if(path.endsWith("/admin/marketing-users"))response={marketing:false};
  else if(path.endsWith("/query")){
   let data=[];
   if(input.table==="loyalty_memberships")data=publicCardTest?null:pointCardBalance===null?memberships:memberships.map((m,i)=>i===0?{...m,balance:pointCardBalance,total_earned:pointCardBalance}:m);
   if(input.table==="loyalty_programs")data=pointCardBalance===null?programs:programs.map((p,i)=>i===0?{...p,type:"points",reward_cost:200,points_per_euro:10}:p);
   if(input.table==="business_locations")data=locations;
   if(input.table==="businesses")data=businesses;
   if(input.table==="profiles")data={full_name:user.user_metadata.full_name,birth_date:"1990-01-01",gender:"other"};
   if(input.table==="platform_admins"||input.table==="reward_vouchers")data=null;
   if(input.table==="marketing_consents")data=businesses.map(b=>({business_id:b.id,opted_in:true,whatsapp_opted_in:true,push_opted_in:true}));
   response={data,count:Array.isArray(data)?data.length:1};
  }else if(path.endsWith("/rpc")){
   let data=[];
   if(input.name==="customer_external_cards")data={id:null,cards:[]};
   if(input.name==="reward_catalog_choices"&&pointCardBalance!==null)data=pointChoices;
   if(input.name==="stamp_milestone_details")data={rules:[{position:2,label:"Café gratis"},{position:4,label:"Postre gratis"}],grants:[{id:uuid(71),position:2,label:"Café gratis",available:true,redeemed:false},{id:uuid(72),position:4,label:"Postre gratis",available:true,redeemed:false}]};
   if(emptyCard&&input.name==="stamp_milestone_details")data={rules:[],grants:[]};
   if(input.name==="customer_card_history"&&!emptyCard)data=[{id:uuid(83),kind:"earn",amount_delta:1,created_at:now}];
   if(input.name==="public_business_details")data=publicCardTest?[{business_id:businesses[4].id,business_name:businesses[4].name,description:businesses[4].description,accent_color:businesses[4].accent_color,reward_label:programs[4].reward_label,program_type:"stamps",reward_cost:10,cashback_bps:0,points_per_euro:1,category:businesses[4].category,currency:"MXN",public_listing:true,locations_json:[locations[4]]}]:[{business_id:businesses[0].id,locations_json:emptyCard?[]:[locations[0]]}];
   response={data};
  }else if(path.endsWith("/offers"))response=url.searchParams.has("id")?{offer:offers[0]}:{items:offers,unread:4};
  else if(path.endsWith("/business-hours"))response={hours:emptyCard?null:{timezone:"America/Mexico_City",weekly:Array.from({length:7},()=>[{start:540,end:1080}]),exceptions:{}}};
  else if(path.endsWith("/business-menu"))response={menu:{default_language:"es",languages:["es"],currency:"MXN",categories:emptyCard?[{id:uuid(81),items:[]}]:[{id:uuid(81),translations:{es:{name:"Bebidas"}},items:[{id:uuid(82),translations:{es:{name:"Café",description:"Café de prueba"}},price_cents:5000,image_url:null}]}]}};
  else if(path.endsWith("/growth")){
   if(input.scope==="wallet")await new Promise(r=>setTimeout(r,450));
   response={value:input.scope==="wallet"?walletResponse:[]};
  }
  else if(path.endsWith("/push/config"))response={enabled:false,publicKey:""};
  else if(path.endsWith("/push/preferences"))response={businesses:[]};
  await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(response)});
 });
 // No external tile requests or live business/customer data.
 await context.route("https://*.tile.openstreetmap.org/**",r=>r.abort());
 await context.addInitScript(()=>{
  window.__mobileNavFlash=false;
  const sample=()=>{
   if(innerWidth>=901){
    const nav=document.querySelector(".loyalty-nav-customer");
    if(nav&&getComputedStyle(nav).display!=="none"&&nav.getBoundingClientRect().height>0)window.__mobileNavFlash=true;
   }
   requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 const page=await context.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const routes=[
  ["/app",".customer-wallet-stack","wallet"],
  ["/app/descubrir",".directory-card-premium","discover"],
  ["/app/novedades",".kreyv-news-item","news"],
  ["/app/novedades/"+offerId,".kreyv-offer-main","news-detail"],
  ["/app/ajustes",".customer-channel-business","settings"],
  ["/app/perfil",".customer-profile-fields","profile"],
  ["/app/premios",".rewards-item","rewards"]
 ];
 async function check(width,name){
  await page.waitForFunction(()=>!document.querySelector(".customer-loading-shell"));
  await page.waitForFunction(w=>innerWidth===w,width);
  const metrics=await page.evaluate(()=>{
   const box=el=>el?.getBoundingClientRect();
   const side=document.querySelector(".workspace-customer>.sidebar"),main=document.querySelector(".workspace-main"),content=document.querySelector(".workspace-content"),nav=document.querySelector(".loyalty-nav-customer");
   return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,side:side&&getComputedStyle(side).display,main:box(main)?.width,content:box(content)?.width,nav:nav&&getComputedStyle(nav).display,flash:window.__mobileNavFlash};
  });
  assert.ok(metrics.scroll<=width+2,name+" horizontal document overflow: "+JSON.stringify(metrics));
  if(width>=901){
   assert.equal(metrics.side,"flex",name+" desktop sidebar");
   assert.ok(metrics.nav===null||metrics.nav==="none",name+" mobile nav visible");
   assert.equal(metrics.flash,false,name+" mobile nav flashed while loading");
   assert.ok(metrics.main>width-300&&metrics.content>=metrics.main-2,name+" workspace is unnecessarily constrained: "+JSON.stringify(metrics));
  }else{
   assert.equal(metrics.side,"none",name+" mobile sidebar");
   await page.locator(".loyalty-nav-customer").waitFor({state:"visible",timeout:15000});
   assert.equal(await page.locator(".loyalty-nav-customer").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 254, 253)",name+" shared light navigation");
   const insets=await page.evaluate(()=>({body:parseFloat(getComputedStyle(document.body).paddingBottom),content:parseFloat(getComputedStyle(document.querySelector(".workspace-content")).paddingBottom)}));
   assert.equal(insets.body,0,name+" must not reserve the navigation twice");
   if(!await page.locator(".customer-wallet-home").count())assert.ok(insets.content>=64&&insets.content<=105,name+" excess bottom padding: "+JSON.stringify(insets));
  }
 }
 for(const [path,selector,name] of routes){
  await page.setViewportSize({width:1440,height:900});
  await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:90000});
  await page.locator(selector).first().waitFor({state:"visible",timeout:45000});
  for(const width of [1440,1024,901,1920,390]){
   await page.setViewportSize({width,height:width===390?844:900});
   if(name==="wallet"&&width>=901)await page.locator(".customer-wallet-stack.is-desktop-grid").waitFor({state:"visible"});
   if(name==="wallet"&&width===390)await page.waitForFunction(()=>!document.querySelector(".customer-wallet-stack.is-desktop-grid"));
   await page.waitForTimeout(120);
   await check(width,name);
   if(width===1440||width===390)await page.screenshot({path:"artifacts/customer-responsive/"+name+"-"+width+".png",fullPage:true});
  }
  console.log("OK responsive "+path);
 }
 // Real client-side navigation while authentication requests are deliberately delayed.
 await page.setViewportSize({width:1440,height:900});
 await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
 await page.locator(".customer-wallet-stack.is-desktop-grid").waitFor({state:"visible",timeout:45000});
 for(const path of ["/app/descubrir","/app/novedades","/app/ajustes","/app/perfil","/app"]){
  await page.locator('.sidebar a[href="'+path+'"]').click();
  await page.waitForURL(origin+path);
  await page.waitForFunction(()=>!!document.querySelector(".workspace-customer:not(.customer-loading-shell) .workspace-content"));
  await check(1440,path);
 }
 // Compare all loading phases on the same mobile viewport, including delayed artwork.
 await page.addInitScript(()=>{
  window.__loadingPositions=[];
  const sample=()=>{
   const node=document.querySelector(".workspace-customer .workspace-content>.kreyvi-loading.compact, .workspace-customer .customer-wallet-artwork-loader>.kreyvi-loading.compact");
   if(node){
    const text=node.querySelector(".kreyvi-loading-brand");
    if(text&&getComputedStyle(text).display!=="none"){
     const r=text.getBoundingClientRect(),phase=node.closest(".customer-loading-shell")?"session":node.closest(".customer-wallet-artwork-loader")?"artwork":"data";
     window.__loadingPositions.push({phase,x:r.x+r.width/2,y:r.y+r.height/2});
    }
   }
   requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 businesses[0].card_background="/brand/card-designs/showcase-brunch-club.svg";
 await context.route("**/brand/card-designs/showcase-brunch-club.svg",async route=>{await new Promise(r=>setTimeout(r,900));await route.continue();});
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
 const loadingLogo=page.locator(".customer-loading-shell .customer-native-header .brand");
 await loadingLogo.waitFor({state:"visible",timeout:15000});
 const before=await loadingLogo.boundingBox();
 const loadingStatus=page.locator(".customer-loading-shell .workspace-content>.kreyvi-loading");
 const loadingBox=await loadingStatus.boundingBox();
 assert.ok(loadingBox&&Math.abs(loadingBox.x+loadingBox.width/2-195)<2&&Math.abs(loadingBox.y+loadingBox.height/2-422)<50,"Loading centered within mobile content: "+JSON.stringify(loadingBox));
 assert.equal(await loadingStatus.locator(".kreyvi-loading-motion i").count(),0);
 await loadingStatus.locator(".kreyvi-loading-brand").waitFor({state:"visible"});
 assert.equal(await loadingStatus.locator(".kreyvi-loading-wine").isVisible(),true);
 await page.screenshot({path:"artifacts/customer-responsive/loading-390.png"});
 await page.locator(".customer-wallet-stack").waitFor({state:"visible",timeout:45000});
 await page.waitForFunction(()=>!document.querySelector(".customer-wallet-deck.is-preparing-artwork"),{},{timeout:45000});
 const positions=await page.evaluate(()=>window.__loadingPositions);
 assert.ok(positions.some(p=>p.phase==="session")&&positions.some(p=>p.phase==="artwork"),"Exercise session and delayed artwork loaders");
 assert.ok(Math.max(...positions.map(p=>p.x))-Math.min(...positions.map(p=>p.x))<=2,"Loading wordmark must not move horizontally: "+JSON.stringify(positions.slice(-8)));
 assert.ok(Math.max(...positions.map(p=>p.y))-Math.min(...positions.map(p=>p.y))<=2,"Loading wordmark must not jump between phases: "+JSON.stringify(positions.slice(-8)));
 businesses[0].card_background=null;
 await context.unroute("**/brand/card-designs/showcase-brunch-club.svg");
 const after=await page.locator(".workspace-customer .customer-native-header .brand").boundingBox();
 assert.ok(before&&after&&["x","y","width","height"].every(key=>Math.abs(before[key]-after[key])<2),"Logo moves while loading: "+JSON.stringify({before,after}));
 // Exercise the installed launch path with the same mobile viewport and account.
 const installed=await context.newPage();
 try{
  await installed.setViewportSize({width:390,height:844});
  await installed.addInitScript(()=>{
   Object.defineProperty(navigator,"standalone",{configurable:true,get:()=>true});
   const real=window.matchMedia.bind(window);
   window.matchMedia=query=>query==="(display-mode: standalone)"?new Proxy(real(query),{get(target,key){if(key==="matches")return true;const value=Reflect.get(target,key,target);return typeof value==="function"?value.bind(target):value;}}):real(query);
  });
  await installed.goto(origin+"/entrar",{waitUntil:"domcontentloaded"});
  await installed.waitForURL(origin+"/app",{timeout:45000});
  await installed.locator(".customer-wallet-stack").waitFor({state:"visible",timeout:45000});
  const nav=installed.locator(".loyalty-nav-customer");
  await nav.waitFor({state:"visible",timeout:15000});
  assert.equal(await nav.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 254, 253)");
  assert.equal(await nav.locator(".mobile-bottom-link.active").evaluate(el=>getComputedStyle(el).color),"rgb(94, 26, 43)");
  assert.equal(await nav.locator(".mobile-bottom-link").count(),5);
  await installed.screenshot({path:"artifacts/customer-responsive/installed-wallet-390.png"});
 }finally{await installed.close();}
 // Open the actual card modal on a phone and desktop, not just the wallet grid.
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
  await page.locator(".customer-wallet-stack .customer-wallet-tab.is-front").first().click({timeout:45000});
  const detail=page.locator(".customer-card-detail-panel");
  await detail.waitFor({state:"visible"});
  await detail.locator(".wallet-card-static").waitFor({state:"visible"});
  const about=detail.getByRole("region",{name:"Sobre el negocio"});await about.waitFor({state:"visible"});assert.equal(await about.locator(".customer-business-description").innerText(),businesses[0].description);assert.equal(await about.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 255, 255)");
  const buttons=await detail.locator(".customer-card-header-actions>button").evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));
  assert.equal(buttons.length,3,"Share, favorite and close");
  assert.ok(buttons.every(r=>Math.abs(r.y-buttons[0].y)<1&&Math.abs(r.w-44)<1&&Math.abs(r.h-44)<1),"Card actions aligned: "+JSON.stringify(buttons));
  const icons=await detail.locator(".customer-card-header-actions>button").evaluateAll(nodes=>nodes.map(el=>{
   const icon=el.querySelector("svg"),b=el.getBoundingClientRect(),r=icon?.getBoundingClientRect(),s=getComputedStyle(el),i=icon?getComputedStyle(icon):null,w=getComputedStyle(el,"::before");
   return {position:s.position,isolated:s.isolation,iconLayer:i?.zIndex,waveLayer:w.zIndex,waveColor:w.backgroundImage,stroke:i?.stroke,color:s.color,iconWidth:r?.width,iconHeight:r?.height,dx:r?Math.abs(r.x+r.width/2-b.x-b.width/2):999,dy:r?Math.abs(r.y+r.height/2-b.y-b.height/2):999};
  }));
  assert.ok(icons.every(i=>i.position==="relative"&&i.isolated==="isolate"&&i.iconLayer==="1"&&i.waveLayer==="0"&&i.waveColor.includes("gradient")&&i.stroke===i.color&&Math.abs(i.iconWidth-22)<1&&Math.abs(i.iconHeight-22)<1&&i.dx<1&&i.dy<1),"Card action icons centered above their own wave: "+JSON.stringify(icons));
  const bounds=await detail.locator(".wallet-card-static").boundingBox();
  assert.ok(bounds&&bounds.width>=Math.min(width-60,240)&&bounds.height>=130,"Actual merchant card must not collapse: "+JSON.stringify(bounds));
  await detail.locator(".customer-card-menu").waitFor({state:"visible"});
  for(const section of ["promotions","hours","location","history"])await detail.locator(".customer-card-"+section).waitFor({state:"visible"});
  const accordions=detail.locator("details.customer-card-accordion");
  assert.equal(await accordions.count(),6);
  assert.equal(await detail.locator("details.customer-card-accordion[open]").count(),0,"All detail sections start collapsed");
  await detail.locator(".customer-card-promotions>summary").click();
  await detail.getByText("Café gratis",{exact:true}).filter({visible:true}).waitFor({state:"visible"});
  assert.equal(await detail.locator(".customer-prize-title").count(),2);
  await detail.locator(".customer-card-promotions>summary").click();
  for(const section of ["location","hours","menu","history"]){
   const row=detail.locator(".customer-card-"+section);
   await row.locator("summary").click();
   assert.ok(await row.evaluate(el=>el.open));
   if(section==="location"){await row.locator(".join-address").first().waitFor({state:"visible"});assert.equal(await row.locator(".public-business-hours").count(),0);}
   if(section==="hours"){await row.locator(".public-hours-row").first().waitFor({state:"visible"});assert.equal(await row.locator(".public-hours-row").count(),7);assert.equal(await row.locator(".join-mini-map").count(),0);assert.equal(await detail.locator(".customer-card-location").evaluate(el=>el.open),false);}

   await row.locator("summary").click();
  }
  await page.screenshot({path:"artifacts/customer-responsive/card-detail-"+width+".png",fullPage:true});
  await detail.getByRole("button",{name:"Cerrar",exact:true}).click();
 }
 // Real points cards: available photos stay in colour, locked photos have an overlay.
 for(const [width,balance] of [[390,200],[1440,200],[390,300]]){
  pointCardBalance=balance;
  await page.setViewportSize({width,height:900});
  await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
  await page.locator(".customer-wallet-stack .customer-wallet-tab.is-front").first().click({timeout:45000});
  const detail=page.locator(".customer-card-detail-panel");
  const pointRewards=detail.getByRole("region",{name:"Premios por puntos"});
  await pointRewards.waitFor({state:"visible",timeout:45000});
  await pointRewards.locator(".point-rewards-choice").first().waitFor({state:"visible"});
  assert.equal(await pointRewards.locator(".point-rewards-choice").count(),3);
  assert.equal(await pointRewards.locator(".point-rewards-choice.is-locked").count(),balance===200?2:1);
  for(const prize of pointChoices){
   const choice=pointRewards.locator(".point-rewards-choice").filter({hasText:prize.label});
   const unlocked=balance>=prize.points_cost;
   const photo=choice.locator(".point-rewards-photo");
   const icon=photo.locator(".point-rewards-lock");
   assert.equal(await choice.isEnabled(),unlocked,prize.label+" availability");
   assert.equal(await icon.count(),unlocked?0:1,prize.label+" lock overlay");
   const picture=photo.locator(prize.image_url?"img":":scope > svg");
   if(prize.image_url){await picture.scrollIntoViewIfNeeded();assert.ok(await picture.evaluate(async el=>{await el.decode();return el.complete&&el.naturalWidth>0}),"Colour fixture must load before checking the filter");}
   assert.equal(await picture.evaluate(el=>getComputedStyle(el).filter),unlocked?"none":"grayscale(1)",prize.label+" colour");
   if(!unlocked){
    assert.ok((await choice.getAttribute("aria-label")).includes("Faltan "+(prize.points_cost-balance)+" puntos"));
    const bounds=await photo.evaluate(el=>{const p=el.getBoundingClientRect(),l=el.querySelector(".point-rewards-lock").getBoundingClientRect();return {dx:Math.abs(p.x+p.width/2-l.x-l.width/2),dy:Math.abs(p.y+p.height/2-l.y-l.height/2),w:l.width,h:l.height}});
    assert.ok(bounds.dx<=1&&bounds.dy<=1&&bounds.w>=30&&bounds.h>=30,"Lock must be centered on each photo");
   }
  }
  await pointRewards.screenshot({path:"artifacts/customer-responsive/point-rewards-"+width+"-"+balance+".png"});
  await detail.getByRole("button",{name:"Cerrar",exact:true}).click();
 }
 pointCardBalance=null;
 console.log("OK: available point rewards retain colour; locked prizes use grayscale and a visible lock, including rewards without photos.");
 // Public, unowned cards have the same detail header without the global logo or navigation.
 for(const width of [390,1440]){
  publicCardTest=true;
  await page.setViewportSize({width,height:900});
  await page.goto(origin+"/unirse/fixture-4",{waitUntil:"domcontentloaded"});
  const detail=page.locator(".public-card-fullscreen .customer-card-detail-panel");
  await detail.locator(".wallet-card-static").waitFor({state:"visible",timeout:45000});
  await detail.getByRole("button",{name:"Añadir tarjeta",exact:false}).waitFor({state:"visible"});
  assert.equal(await page.locator(".join-top,.customer-native-header,.workspace-header").count(),0,"No global header in a public card");
  assert.equal(await page.locator(".loyalty-global-bottom-nav").count(),0,"No global navigation in a public card");
  const rect=await detail.locator(".customer-card-detail-header").boundingBox();
  assert.ok(rect&&rect.y<32,"Detail starts at the top of the screen");
  // Reset the pointer after closing the previous modal; :hover uses a solid wave fill.
  await page.mouse.move(1,300);
  const buttons=await detail.locator(".customer-card-header-actions>button").evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return {w:r.width,h:r.height,y:r.y}}));
  assert.equal(buttons.length,2,"Share and close");
  assert.ok(buttons.every(r=>Math.abs(r.w-44)<1&&Math.abs(r.h-44)<1&&Math.abs(r.y-buttons[0].y)<1));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"No public card horizontal overflow");
  const icons=await detail.locator(".customer-card-header-actions>button").evaluateAll(nodes=>nodes.map(el=>{
   const icon=el.querySelector("svg"),b=el.getBoundingClientRect(),r=icon?.getBoundingClientRect(),s=getComputedStyle(el),i=icon?getComputedStyle(icon):null,w=getComputedStyle(el,"::before");
   return {position:s.position,isolated:s.isolation,iconLayer:i?.zIndex,waveLayer:w.zIndex,waveColor:w.backgroundImage,stroke:i?.stroke,color:s.color,iconWidth:r?.width,iconHeight:r?.height,dx:r?Math.abs(r.x+r.width/2-b.x-b.width/2):999,dy:r?Math.abs(r.y+r.height/2-b.y-b.height/2):999};
  }));
  assert.ok(icons.every(i=>i.position==="relative"&&i.isolated==="isolate"&&i.iconLayer==="1"&&i.waveLayer==="0"&&i.waveColor.includes("gradient")&&i.stroke===i.color&&Math.abs(i.iconWidth-22)<1&&Math.abs(i.iconHeight-22)<1&&i.dx<1&&i.dy<1),"Card action icons centered above their own wave: "+JSON.stringify(icons));
  await page.screenshot({path:"artifacts/customer-responsive/public-card-"+width+".png",fullPage:true});
  publicCardTest=false;
  await detail.getByRole("button",{name:"Cerrar",exact:true}).click();
  await page.waitForURL(origin+"/app/descubrir");
 }
 // Unowned cards open in-place, preserving the current search and map.
 for(const width of [390,1440]){
  publicCardTest=false;
  await page.setViewportSize({width,height:900});
  await page.goto(origin+"/app/descubrir",{waitUntil:"domcontentloaded"});
  const search=page.getByRole("textbox",{name:"Buscar negocios"});
  await search.fill(businesses[4].name);
  const target=page.getByRole("button",{name:"Conseguir tarjeta de "+businesses[4].name,exact:true});
  await target.waitFor({state:"visible",timeout:45000});
  publicCardTest=true;
  await target.click();
  const detail=page.locator(".public-card-modal[role=dialog]");
  await detail.locator(".wallet-card-static").waitFor({state:"visible",timeout:45000});
  assert.equal(new URL(page.url()).pathname,"/app/descubrir");
  assert.equal(await search.inputValue(),businesses[4].name);
  await detail.getByRole("button",{name:"Añadir tarjeta",exact:false}).waitFor({state:"visible"});
  const buttons=await detail.locator(".customer-card-header-actions>button").evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect(),icon=el.querySelector("svg"),i=icon?.getBoundingClientRect();return {w:r.width,h:r.height,dx:i?Math.abs(i.x+i.width/2-r.x-r.width/2):999,dy:i?Math.abs(i.y+i.height/2-r.y-r.height/2):999};}));
  assert.equal(buttons.length,2);
  assert.ok(buttons.every(r=>Math.abs(r.w-44)<1&&Math.abs(r.h-44)<1&&r.dx<1&&r.dy<1),"Public modal icons centered");
  publicCardTest=false;
  await detail.getByRole("button",{name:"Cerrar",exact:true}).click();
  await detail.waitFor({state:"detached"});
  assert.equal(new URL(page.url()).pathname,"/app/descubrir");
  assert.equal(await search.inputValue(),businesses[4].name);
 }
 // Empty optional sections disappear once the card data resolves.
 emptyCard=true;
 await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
 const emptyTab=page.locator(".customer-wallet-stack .customer-wallet-tab.is-front").first();
 await emptyTab.waitFor();
 const endOfRequest=predicate=>page.waitForResponse(predicate).then(response=>response.finished());
 const settled=[
  ...["business-hours","business-menu"].map(path=>endOfRequest(r=>r.url().includes("/api/local/"+path))),
  ...["customer_card_history","public_business_details"].map(name=>endOfRequest(r=>r.url().endsWith("/rpc")&&r.request().postDataJSON()?.name===name)),
  endOfRequest(r=>r.url().endsWith("/growth")&&r.request().postDataJSON()?.scope==="customer")
 ];
 await emptyTab.click();
 await Promise.all(settled);
 const emptyDetail=page.locator(".customer-card-detail-panel");
 await emptyDetail.locator(".wallet-card-static").waitFor({state:"visible"});
 for(const section of ["promotions","hours","location","menu","history"]){
  assert.equal(await emptyDetail.locator(".customer-card-"+section).count(),0,section+" must be omitted for an empty card");
 }
 await emptyDetail.getByRole("button",{name:"Cerrar",exact:true}).click();
 emptyCard=false;
 // The shortcut displays only non-zero available categories.
 await page.setViewportSize({width:390,height:900});
 const game={id:uuid(95),membership:memberships[0].id,business:businesses[0].name,slug:businesses[0].slug,kind:"wheel",title:"Ruleta",prize:"Regalo",prize_options:[],win_percent:100,entry:null};
 const prize=rewards.prizes[0];
 for(const [fixture,expected] of [
  [{prizes:[],experiences:[]},null],
  [{prizes:[prize],experiences:[]},"1 premio"],
  [{prizes:[],experiences:[game]},"1 juego"],
  [{prizes:rewards.prizes,experiences:[game,{...game,id:uuid(96)}]},"3 premios · 2 juegos"],
  [{prizes:[{...prize,status:"redeemed"},{...prize,id:uuid(97),expires_at:"2000-01-01T00:00:00Z"}],experiences:[]},null],
  [{prizes:[],experiences:[{...game,kind:"coupon"}]},null]
 ]){
  walletResponse=fixture;
  const loaded=page.waitForResponse(r=>r.url().endsWith("/api/local/growth")&&r.request().postDataJSON()?.scope==="wallet");
  await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
  await loaded;
  await page.locator(".customer-wallet-stack").waitFor({state:"visible"});
  const shortcut=page.locator(".rewards-shortcut");
  if(expected===null){assert.equal(await shortcut.count(),0);}
  else{assert.equal(await shortcut.isVisible(),true,"Rewards must already be visible when the wallet first appears");assert.equal(await shortcut.locator("small").innerText(),expected);}
 }
 // Real camera-path regression with a synthetic video stream, no native
 // BarcodeDetector: the shared photo decoder alone must advance automatically.
 await page.goto(origin+"/app",{waitUntil:"domcontentloaded"});
 const externalAction=page.locator(".customer-wallet-add .external-add-link");
 await externalAction.waitFor({state:"visible",timeout:45000});
 assert.equal(await page.locator(".customer-add-menu").count(),0,"No intermediary add menu");
 assert.equal(await page.locator(".customer-wallet-stack").isVisible(),true,"Vertical carousel remains available");
 assert.equal(await externalAction.isEnabled(),true,"External card can be added directly");
 await page.evaluate(()=>{
  Object.defineProperty(window,"BarcodeDetector",{configurable:true,value:undefined});
  const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;
  const ctx=canvas.getContext("2d");
  const draw=()=>{
   ctx.fillStyle="#ddd";ctx.fillRect(0,0,1280,720);
   ctx.fillStyle="#fff";ctx.fillRect(270,270,740,180);
   ctx.fillStyle="#111";let x=370,black=true;
   for(const word of ["211232","212222","112232","131123","321122","2331112"]){
    for(const n of word){const w=Number(n)*7;if(black)ctx.fillRect(x,300,w,120);x+=w;black=!black}
   }
  };
  draw();
  Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async()=>{
   const stream=canvas.captureStream(15),track=stream.getVideoTracks()[0];
   const timer=setInterval(()=>{if(track.readyState==="ended")clearInterval(timer);else draw()},60);
   return stream;
  }});
  Object.defineProperty(navigator.mediaDevices,"enumerateDevices",{configurable:true,value:async()=>[]});
 });
 await externalAction.click();
 const external=page.locator(".external-card-dialog");
 await external.locator(".external-design-preview").waitFor({state:"visible",timeout:30000});
 assert.equal(await external.locator(".external-code-view small").innerText(),"001234","Video scan must preserve leading zeros");
 await external.getByRole("button",{name:"Cerrar",exact:true}).click();
 console.log("OK: automatic external card scan from video, using shared photo decoder.");
 // Actual administrative merchant routes must not paint an extra canvas.
 const adminContext=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
 const adminUser={...user,id:uuid(601),email:"admin@example.test"};
 let ownerMode=false;
 await adminContext.route("**/api/local/**",async route=>{
  const path=new URL(route.request().url()).pathname;let input={};try{input=route.request().postDataJSON()||{}}catch{}
  let data=[],response={data},status=200;
  if(path.endsWith("/auth"))response={data:{user:adminUser}};
  else if(path.endsWith("/admin/marketing-users"))response={marketing:false};
  else if(path.endsWith("/query")){
   if(input.table==="platform_admins")data=ownerMode?null:{user_id:adminUser.id};
   if(input.table==="business_members"&&ownerMode)data=[{business_id:businesses[0].id,role:"owner",active:true,businesses:businesses[0]}];
   if(input.table==="businesses")data={...businesses[0],name:"El Pollo Loco"};
   if(input.table==="loyalty_programs")data={...programs[0],max_stamps_per_action:1,max_ticket_cents:100000,min_seconds_between_awards:300,max_daily_awards_per_employee:100,require_ticket_reference:false,require_purchase_amount:false};
   if(input.table==="business_locations")data=[locations[0]];
   response={data,count:Array.isArray(data)?data.length:1};
  }else if(path.endsWith("/rpc"))response={data:[]};
  else if(path.endsWith("/reports/heatmap")){status=400;response={error:"Sin actividad"}}
  else if(path.endsWith("/reports/campaigns"))response={rows:[]};
  else if(path.endsWith("/business-profile"))response={totals:[],daily:[]};
  else if(path.endsWith("/growth"))response={value:[]};
  await route.fulfill({status,contentType:"application/json",body:JSON.stringify(response)});
 });
 const adminPage=await adminContext.newPage();
 for(const section of ["reports","team"]){
  await adminPage.goto(origin+"/admin/negocios/"+businesses[0].id+"/"+section,{waitUntil:"domcontentloaded",timeout:90000});
  await adminPage.locator(section==="reports"?".owner-kpi-grid":".team-list-panel").first().waitFor({state:"visible",timeout:45000});
  assert.equal(await adminPage.locator(".sidebar-caption").count(),0,"No redundant navigation title");
  if(section==="reports"){const campaigns=adminPage.locator(".panel-card").filter({has:adminPage.getByRole("heading",{name:"Rendimiento de campañas",exact:true})});await campaigns.getByText("No hay campañas en este periodo.",{exact:true}).waitFor();assert.equal(await campaigns.locator("p").count(),1,"Empty campaign report contains only its short empty message");}
  for(const width of [1440,390]){
   await adminPage.setViewportSize({width,height:900});
   const paint=await adminPage.evaluate(()=>{
    const selectors=[".admin-merchant-support",".admin-merchant-context",".admin-merchant-tabs",".business-workspace",".workspace-section-layout",".workspace-section-body",".owner-reports-stack",".owner-data-dashboard",".owner-data-tabs",".report-toolbar",".team-section"];
    const surfaces=selectors.flatMap(s=>{const el=document.querySelector(s);if(!el)return [];const c=getComputedStyle(el);return [{s,color:c.backgroundColor,image:c.backgroundImage,shadow:c.boxShadow}]});
    const card=document.querySelector(".business-workspace .owner-kpi,.team-list-panel");
    return {surfaces,card:card&&getComputedStyle(card).backgroundColor,scroll:document.documentElement.scrollWidth,width:innerWidth};
   });
   for(const surface of paint.surfaces){assert.equal(surface.color,"rgba(0, 0, 0, 0)",section+" extra background: "+surface.s);assert.equal(surface.image,"none",section+" extra background image: "+surface.s);assert.equal(surface.shadow,"none",section+" extra container shadow: "+surface.s)}
   assert.equal(paint.card,"rgb(255, 255, 255)","Only individual cards retain white surfaces");
   assert.ok(paint.scroll<=width+2,section+" horizontal overflow "+JSON.stringify(paint));
   await adminPage.screenshot({path:"artifacts/customer-responsive/admin-"+section+"-"+width+".png",fullPage:true});
  }
 }
 // Owner's Material page keeps the same card tabs and opens the selected editor.
 ownerMode=true;
 await adminPage.setViewportSize({width:1440,height:900});
 await adminPage.goto(origin+"/negocio/poster",{waitUntil:"domcontentloaded",timeout:90000});
 const cardNav=adminPage.getByRole("navigation",{name:"Secciones de tu tarjeta"});
 await cardNav.waitFor({state:"visible",timeout:45000});
 assert.equal(await cardNav.getByRole("link",{name:"Material",exact:true}).getAttribute("aria-current"),"page");
 await cardNav.getByRole("button",{name:"Reglas",exact:true}).click();
 await adminPage.locator(".award-interval-controls").waitFor({state:"visible",timeout:45000});
 for(const width of [1440,390]){
  await adminPage.setViewportSize({width,height:900});
  const fields=await adminPage.locator(".award-limit-row").evaluate(el=>{const amount=el.querySelector("#award-interval-value").getBoundingClientRect(),unit=el.querySelector("select").getBoundingClientRect(),parent=el.getBoundingClientRect();return {delta:Math.abs(amount.y-unit.y),heightDelta:Math.abs(amount.height-unit.height),inside:unit.right<=parent.right+1&&amount.left>=parent.left-1,scroll:document.documentElement.scrollWidth,width:innerWidth}});
  assert.ok(fields.delta<=1&&fields.heightDelta<=1&&fields.inside&&fields.scroll<=width+2,"Aligned purchase wait controls: "+JSON.stringify(fields));
  await adminPage.screenshot({path:"artifacts/customer-responsive/owner-rules-"+width+".png",fullPage:true});
 }
 // Changing the points program must not collapse a column or stretch the scan fields.
 await adminPage.locator(".program-type").filter({hasText:"Puntos por importe gastado"}).click();
 const rules=adminPage.locator(".program-form"),rate=rules.locator(".program-rule-points input").first();
 const toggle=rules.locator("#membership-levels-enabled");
 await toggle.waitFor({state:"visible"});
 await rate.fill("10");
 const ruleWidths=[320,390,768,1024,1440], disabledLayout=new Map();
 async function ruleGeometry(){
  return rules.evaluate(el=>{
   const rect=node=>{const r=node.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
   const fields=el.querySelector(".program-rule-fields"),membership=el.querySelector(".membership-settings"),scan=el.querySelector(".scan-settings-group");
   const points=[...el.querySelectorAll(".program-rule-points input")].map(rect),scanRows=[...scan.querySelectorAll(".kreyvi-setting-row")].map(rect);
   const tierRows=[...membership.querySelectorAll(".membership-level-box")].map(box=>({box:rect(box),inputs:[...box.querySelectorAll("input")].map(rect)}));
   const bounds=rect(el),content=rect(fields);
   return {bounds,content,membership:rect(membership),scan:rect(scan),points,scanRows,tierRows,viewport:innerWidth,scroll:document.documentElement.scrollWidth,inputsFit:[...el.querySelectorAll("input,select")].every(input=>{const r=rect(input);return r.left>=content.left-1&&r.right<=content.right+1;})};
  });
 }
 for(const width of ruleWidths){
  await adminPage.setViewportSize({width,height:900});
  disabledLayout.set(width,await ruleGeometry());
 }
 await toggle.check();
 assert.ok(await rate.evaluate(input=>input.readOnly),"Base rate stays visible but cannot conflict with the initial level");
 const levelRate=rules.locator(".membership-level-rate input").first();
 await levelRate.fill("11");
 assert.equal(await rate.inputValue(),"11","Base rate reflects the initial membership level");
 for(let i=0;i<5;i++)await rules.getByRole("button",{name:"Añadir nivel",exact:true}).click();
 assert.equal(await rules.locator(".membership-level-box").count(),6);
 for(const width of ruleWidths){
  await adminPage.setViewportSize({width,height:900});
  const after=await ruleGeometry(),before=disabledLayout.get(width);
  assert.ok(after.bounds.left>=-1&&after.bounds.right<=width+1&&after.scroll<=width+2&&after.inputsFit,"Responsive rules overflow at "+width+": "+JSON.stringify(after));
  assert.equal(after.points.length,2,"Both points fields remain visible");
  after.points.forEach((point,i)=>{
   assert.ok(Math.abs(point.left-before.points[i].left)<=1&&Math.abs(point.width-before.points[i].width)<=1,"Points columns stay stable at "+width);
  });
  assert.ok(Math.abs(after.membership.width-after.content.width)<=2&&Math.abs(after.scan.width-after.content.width)<=2&&after.scan.top>=after.membership.bottom-1,"Membership and scan settings occupy separate full-width rows at "+width);
  assert.ok(Math.abs(after.scan.height-before.scan.height)<=2,"Scan settings do not stretch when levels are added at "+width);
  if(width===1440){
   assert.ok(Math.abs(after.points[0].top-after.points[1].top)<=1,"Points fields align on desktop");
   assert.ok(after.scanRows.every(row=>row.height<100),"Scan setting rows remain compact on desktop");
   assert.ok(after.tierRows.every(row=>row.inputs.every(input=>Math.abs(input.top-row.inputs[0].top)<=1)),"Each level has one aligned row of editable fields on desktop");
  }
  if(width<=390)assert.ok(after.points[1].top>=after.points[0].bottom,"Points fields stack on mobile");
  assert.ok(after.tierRows.every(row=>row.inputs.every(input=>input.left>=row.box.left-1&&input.right<=row.box.right+1)),"All level fields fit their own card at "+width);
  await adminPage.screenshot({path:"artifacts/customer-responsive/owner-rules-levels-"+width+".png",fullPage:true});
 }
 await toggle.uncheck();
 assert.ok(await rate.isEditable(),"Base rate is editable again when membership levels are disabled");
 assert.equal(await rate.inputValue(),"11","Disabling membership levels preserves the initial rate");
 console.log("OK: points rules, six membership levels and compact scan fields at five viewport widths.");
 await cardNav.getByRole("link",{name:"Material",exact:true}).click();
 await adminPage.locator(".material-hub").waitFor({state:"visible",timeout:45000});
 await cardNav.waitFor({state:"visible"});
 await cardNav.getByRole("button",{name:"Diseño",exact:true}).click();
 await adminPage.locator(".owner-start-card-preview").first().waitFor({state:"visible",timeout:45000});
 await adminContext.close();
 console.log("OK: actual admin report and team screens share the page canvas on desktop and mobile.");
 assert.deepEqual(errors,[],"Unhandled page errors");
 console.log("OK: all seven customer routes at five widths; no desktop bottom-nav flash during SPA navigation.");
}finally{await browser.close()}
