"use client";
import {KreyviLoading} from "@/components/KreyviLoading";
import {ShareBusinessButton} from "@/components/ShareBusinessButton";
import {BusinessMenu} from "@/components/BusinessMenu";
import {PublicBusinessProfile} from "@/components/PublicBusinessProfile";
import {trackProfile} from "@/lib/business-profile";
import {PublicBusinessHours} from "@/components/PublicBusinessHours";
import type {DemoVenue} from "@/lib/demo-city-venues";
import {catalogInterestLinks} from "@/lib/catalog-profile";
import type {PublicMenu} from "@/lib/business-menu";
import {GrowthCustomer} from "@/components/GrowthCampaigns";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {QRCodeSVG} from "qrcode.react";
import {ScanCodeDialog,PrizeQr} from "@/components/ScanCodeDialog";
import {animateCardDetail,cardCloseDuration} from "@/lib/client/card-detail-transition";
import {Download, Maximize2, QrCode, X, Star, EyeOff, Eye, CheckCircle2, Gift, MapPin, ArrowUpRight, ChevronDown, Bell, Stamp, History, Store} from "lucide-react";
import type {Business,Program,Membership,Location} from "@/lib/types";
import {programPromise,displayRewardLabel,isPreviewReward} from "@/lib/program-presentation";
import {money,units,formatManualCardCode} from "@/lib/format";
import {db} from "@/lib/supabase";
import {emptyMilestones,type MilestoneDetails,type MilestoneRule} from "@/lib/milestones";
import {MerchantCard} from "@/components/StampCard";
import {deviceCardQr} from "@/lib/client/device-card-qr";
import {cacheCardDisplay} from "@/lib/client/offline";
import {useBalancePulse} from "@/lib/client/balance-pulse";
import {StampGrid} from "@/components/StampMarks";
import {PointRewardTiers,type PointVoucher} from "@/components/PointRewardTiers";
import {MembershipProgress} from "@/components/MembershipProgress";
import {membershipRate} from "@/lib/membership-levels";
import {StampMilestoneIcon} from "@/components/StampMilestoneIcon";
const DirectoryMapView=dynamic(()=>import("@/components/DirectoryMap"),{ssr:false,loading:()=> <div className="kreyvi-map-placeholder"><KreyviLoading compact label="Preparando el mapa"/></div>});

/** Información comercial de la ficha pública, sin duplicar la tarjeta ni su QR. */
export function CustomerBusinessInfo({business,program,publicLocations,hasCard=true,catalogVenue,preferredLocation}:{business:Business;preferredLocation?:string;catalogVenue?:DemoVenue;program?:Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;publicLocations?:Location[];hasCard?:boolean}){
 const [locations,setLocations]=useState<Location[]|null>(null);
 const [locationOpen,setLocationOpen]=useState(false);
 useEffect(()=>{
  if(publicLocations!==undefined||catalogVenue)return;
  let live=true;setLocations(null);
  db().rpc("public_business_details",{p_slug:business.slug}).then(({data,error})=>{
   if(!live)return;
   if(error||!Array.isArray(data)||data[0]?.business_id!==business.id)return;
   const rows=data[0].locations_json;
   setLocations(Array.isArray(rows)?rows.filter((l:Location)=>l.business_id===business.id):[]);
  }).catch(()=>{});
  return()=>{live=false};
 },[business.id,business.slug,publicLocations,catalogVenue]);
 const visibleLocations=publicLocations??locations;
 const sections=catalogVenue?.menuSections?.length?catalogVenue.menuSections:catalogVenue?.dishes?.length?[{name:"Especialidades",items:catalogVenue.dishes.map(name=>({name,priceCents:catalogVenue.menuPrices?.[name],description:undefined,photo:undefined}))}]:[];
 const catalogMenu:PublicMenu|null=sections.length?{currency:business.currency||"USD",languages:["es"],default_language:"es",categories:sections.map((section,i)=>({id:"seccion-"+i,translations:{es:{name:section.name}},items:section.items.map((dish,j)=>({id:"plato-"+i+"-"+j,translations:{es:{name:dish.name,description:dish.description}},price_cents:catalogVenue?.menuPriceNote?null:dish.priceCents??null,image_url:dish.photo??null}))}))}:null;
 const pins=(visibleLocations||[]).filter(l=>typeof l.lat==="number"&&typeof l.lng==="number"&&Number.isFinite(l.lat)&&Number.isFinite(l.lng)&&Math.abs(l.lat)<=90&&Math.abs(l.lng)<=180);
 return <>
  {business.description?.trim()&&<section className="customer-business-about" aria-label="Sobre el negocio"><div className="customer-business-about-heading"><span className="panel-icon"><Store size={21}/></span><h3>Sobre el negocio</h3></div><p className="customer-business-description">{business.description.trim()}</p></section>}
  {!!visibleLocations?.length&&<details className="customer-card-accordion customer-card-location" aria-label="Ubicación" onToggle={e=>{setLocationOpen(e.currentTarget.open);if(e.currentTarget.open&&!catalogVenue)trackProfile(business.slug,"location")}}><summary className="integrated-address-heading"><span className="panel-icon"><MapPin size={21}/></span><span className="customer-card-accordion-title">Ubicación</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content integrated-address-card">
  {locationOpen&&pins.length>0&&<div className="join-mini-map" style={{isolation:"isolate",flexShrink:0}}><DirectoryMapView locations={pins.map(l=>({...l,businesses:{name:business.name,category:business.category,slug:business.slug,accent_color:business.accent_color,stamp_icon:business.stamp_icon,stamp_color:business.stamp_color},offerText:catalogVenue?undefined:programPromise(program),hasCard}))} center={[pins[0].lat,pins[0].lng]} fitAll/></div>}
   {visibleLocations.map(l=><div className="join-address" key={l.id}>
    <strong>{l.name}</strong>{l.address&&<span>{l.address}</span>}{l.published_hours&&<span>{l.published_hours}</span>}{(l.city||l.country)&&<span>{[l.city,l.country].filter(Boolean).join(", ")}</span>}
    {pins.some(pin=>pin.id===l.id)&&<a target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(l.lat+","+l.lng)}>Cómo llegar <ArrowUpRight size={14}/></a>}
   </div>)}
  </div></details>}
  <PublicBusinessHours slug={business.slug} embedded publishedText={catalogVenue?catalogVenue.hours:business.slug.startsWith("mty-demo-")?(visibleLocations?.find(l=>l.id===preferredLocation)?.published_hours||visibleLocations?.find(l=>l.published_hours)?.published_hours||null):undefined}/>
  <BusinessMenu slug={business.slug} publishedMenu={catalogVenue?catalogMenu:undefined}/>
  <PublicBusinessProfile key={business.slug} slug={business.slug} preferredLocation={preferredLocation} publishedGallery={catalogVenue?(catalogVenue.photos||[]):undefined} publishedLinks={catalogVenue?catalogInterestLinks(catalogVenue):undefined}/>
 </>;
}
/** Shared customer/public detail sections. Only the real membership supplies claimable rewards. */
export function CustomerStampRewards({program,rules}:{program?:Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;rules:MilestoneRule[]}){
 const visibleRules=rules.filter(r=>r.kind!=="review"&&r.kind!=="follow");
 if(!program||(program.type==="stamps"&&!visibleRules.length&&!(program.reward_cost>0)))return null;
 return <details className="customer-card-accordion customer-card-milestones"><summary><span className="panel-icon"><Stamp size={21}/></span><span className="customer-card-accordion-title">Premios y sellos</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content">
 {program?.type==="stamps"?<div className="customer-stamp-reward-list">{visibleRules.sort((a,b)=>a.position-b.position).map(r=><div className="customer-stamp-reward-row" key={r.position}><span className="customer-stamp-reward-icon"><StampMilestoneIcon kind={r.kind}/></span><div className="customer-stamp-reward-copy"><strong>{r.label}</strong></div><small className="customer-stamp-reward-position">Sello {r.position}</small></div>)}{program.reward_cost>0&&<div className="customer-stamp-reward-row is-final"><span className="customer-stamp-reward-icon"><Gift size={20}/></span><div className="customer-stamp-reward-copy"><strong>{displayRewardLabel(program.reward_label,"Tu recompensa final")}</strong><small>Recompensa de la tarjeta</small></div><small className="customer-stamp-reward-position">Sello {program.reward_cost}</small></div>}</div>:<p>{programPromise(program)}</p>}
 </div></details>;
}
export function LoyaltyCard({membership,business,program,offersCount=0,compact=false,autoOpen=false,modalOnly=false,onClose,milestones=emptyMilestones,transitionFrom,transitionTarget,preferredLocation}:{membership:Membership;preferredLocation?:string;business:Business;program?:Program;offersCount?:number;compact?:boolean;autoOpen?:boolean;modalOnly?:boolean;onClose?:()=>void;milestones?:MilestoneDetails;transitionFrom?:DOMRect;transitionTarget?:()=>HTMLElement|null}){
 const [open,setOpen]=useState(autoOpen),[consentError,setConsentError]=useState(""),[voucher,setVoucher]=useState<PointVoucher|null>(null);
 const voucherVersion=useRef(0);
 const [pointTierMode,setPointTierMode]=useState(false);
 useEffect(()=>{voucherVersion.current++;setVoucher(null);setPointTierMode(false)},[membership.id]);
 const [expandedQr,setExpandedQr]=useState<"card"|null>(null);
 const pulse=useBalancePulse(membership.balance,open,membership.id);
 const [liveMilestones,setLiveMilestones]=useState<MilestoneDetails|null>(null);
 const currentMilestones=liveMilestones||milestones;
 useEffect(()=>{if(!open)return;let live=true;const refresh=()=>{if(document.visibilityState==="hidden"||!navigator.onLine)return;void db().rpc("stamp_milestone_details",{p_membership:membership.id}).then(({data,error})=>{if(live&&!error&&data)setLiveMilestones(data as MilestoneDetails);});};refresh();const t=window.setInterval(refresh,15000);window.addEventListener("focus",refresh);return()=>{live=false;clearInterval(t);window.removeEventListener("focus",refresh);};},[open,membership.id,membership.balance,membership.total_earned]);
 const [displayBusy,setDisplayBusy]=useState(false),[confirmHide,setConfirmHide]=useState(false);
 const [favorite,setFavorite]=useState(!!membership.customer_favorite),[hidden,setHidden]=useState(!!membership.customer_hidden);
 useEffect(()=>{setFavorite(!!membership.customer_favorite);setHidden(!!membership.customer_hidden);},[membership.id,membership.customer_favorite,membership.customer_hidden]);
 async function changeDisplay(patch:Partial<Pick<Membership,"customer_favorite"|"customer_hidden">>){
  if(displayBusy)return;
  setDisplayBusy(true);setConsentError("");
  try{
   const result=await db().rpc("customer_set_card_display",{p_membership:membership.id,p_favorite:patch.customer_favorite??null,p_hidden:patch.customer_hidden??null});
   if(result.error)throw result.error;
   if(patch.customer_favorite!==undefined)setFavorite(patch.customer_favorite);
   if(patch.customer_hidden!==undefined)setHidden(patch.customer_hidden);
   setConfirmHide(false);cacheCardDisplay(membership.id,patch);
   if(patch.customer_hidden!==undefined)closeCard(true);
   window.dispatchEvent(new CustomEvent("kreyvi:card-display-changed",{detail:{id:membership.id,...patch}}));
  }catch(e){setConsentError((e as Error).message||"No se pudo guardar la preferencia.");}
  finally{setDisplayBusy(false);}
 }
 const [deviceToken,setDeviceToken]=useState<string|null>(null),[deviceQrPending,setDeviceQrPending]=useState(autoOpen);
 useEffect(()=>{
  if(!open)return;
  let live=true;
  setDeviceToken(null);setDeviceQrPending(true);
  const refresh=()=>{void deviceCardQr(membership.id).then(token=>{if(live)setDeviceToken(token);}).catch(()=>{}).finally(()=>{if(live)setDeviceQrPending(false);});};
  const timer=window.setTimeout(()=>{if(live)setDeviceQrPending(false);},2500);
  refresh();window.addEventListener("online",refresh);window.addEventListener("focus",refresh);
  return()=>{live=false;clearTimeout(timer);window.removeEventListener("online",refresh);window.removeEventListener("focus",refresh);};
 },[open,membership.id]);
 type HistoryRow={id:string;kind:string;amount_delta:number;created_at:string;reversed:boolean;reward_label:string|null;purchase_cents:number|null};
 const [visits,setVisits]=useState<HistoryRow[]>([]),[historyPage,setHistoryPage]=useState(0),[historyMore,setHistoryMore]=useState(false),[historyError,setHistoryError]=useState(""),[historyLoading,setHistoryLoading]=useState(false);
 const detailCloseRef=useRef<HTMLButtonElement>(null),previewRef=useRef<HTMLDivElement>(null),merchantRef=useRef<HTMLDivElement>(null);
 const animationRef=useRef<Animation|null>(null),closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),closingRef=useRef(false);
 const [closing,setClosing]=useState(false);
 function source(){return transitionTarget?.()||merchantRef.current;}
 useLayoutEffect(()=>{
  if(!open)return;
  closingRef.current=false;setClosing(false);
  const preview=previewRef.current,from=transitionFrom||source()?.getBoundingClientRect();
  if(preview)animationRef.current=animateCardDetail(preview,from);
  detailCloseRef.current?.focus({preventScroll:true});
  return()=>{animationRef.current?.cancel();if(closeTimer.current!==null)clearTimeout(closeTimer.current);};
 },[open,membership.id]);
 useEffect(()=>{
  if(!open||expandedQr)return;
  const onEscape=(event:KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();closeCard();}};
  window.addEventListener("keydown",onEscape);return()=>window.removeEventListener("keydown",onEscape);
 },[open,expandedQr,membership.id]);
 useEffect(()=>{
  if(!open)return;
  let live=true;
  setHistoryLoading(true);setHistoryError("");
  db().rpc("customer_card_history",{p_membership:membership.id,p_limit:21,p_offset:historyPage*20})
   .then(({data,error})=>{if(!live)return;if(error){setHistoryError(error.message);setVisits([]);setHistoryMore(false)}else{const rows=(data||[]) as HistoryRow[];setVisits(rows.slice(0,20));setHistoryMore(rows.length>20)}setHistoryLoading(false)})
   .catch(()=>{if(live){setHistoryError("No se pudo cargar el historial.");setHistoryLoading(false)}});
  return()=>{live=false};
 },[open,membership.id,historyPage,membership.balance,membership.total_earned]);

 useEffect(()=>{
  // Solo se abre la tarjeta cuya membresía pertenece al usuario y aparece en su listado.
  if(new URLSearchParams(window.location.search).get("card")===membership.id)setOpen(true);
 },[membership.id]);
 useEffect(()=>{
  const onOpen=(event:Event)=>{if((event as CustomEvent<string>).detail===membership.id)setOpen(true)};
  window.addEventListener("kreyv:open-card",onOpen);
  return()=>window.removeEventListener("kreyv:open-card",onOpen);
 },[membership.id]);
 useEffect(()=>{if(!open)return;let active=true;
  const refresh=()=>{if(document.visibilityState==="hidden"||!navigator.onLine)return;const version=++voucherVersion.current;void db().from("reward_vouchers").select("token,reward_label,point_expires_at").eq("membership_id",membership.id).eq("status","issued").maybeSingle().then(({data,error})=>{if(active&&!error&&version===voucherVersion.current)setVoucher(data as PointVoucher|null)});};refresh();const t=window.setInterval(refresh,15000);window.addEventListener("focus",refresh);
  return()=>{active=false;clearInterval(t);window.removeEventListener("focus",refresh)};
 },[open,membership.id,membership.balance,membership.total_earned]);
 function finishClose(){
  setExpandedQr(null);setHistoryPage(0);setOpen(false);setClosing(false);onClose?.();
  const target=source();if(target instanceof HTMLElement){const focusTarget=target.matches("button")?target:target.querySelector("button");focusTarget?.focus({preventScroll:true});}
  const url=new URL(window.location.href);
  if(url.pathname==="/app"&&url.searchParams.get("card")===membership.id){
   url.searchParams.delete("card");
   window.history.replaceState(window.history.state,"",url.pathname+url.search+url.hash);
  }
 }
 function closeCard(immediate=false){
  if(closingRef.current&&!immediate)return;
  if(immediate||window.matchMedia("(prefers-reduced-motion: reduce)").matches){finishClose();return;}
  closingRef.current=true;setClosing(true);
  const preview=previewRef.current,target=source()?.getBoundingClientRect();
  const panel=preview?.closest<HTMLElement>(".customer-card-detail-panel");
  if(panel)panel.scrollTop=0;
  if(preview){animationRef.current?.cancel();animationRef.current=animateCardDetail(preview,target,true);}
  closeTimer.current=setTimeout(finishClose,cardCloseDuration);
 }
 async function downloadCard(){
  const qr=document.querySelector('[data-card-qr="'+membership.id+'"] svg');
  if(!qr){setConsentError("No se pudo preparar el QR de esta tarjeta.");return}
  const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1270;
  const context=canvas.getContext("2d");if(!context){setConsentError("El navegador no puede crear la imagen.");return}
  const ctx=context,bg=/^#[a-fA-F0-9]{6}$/.test(business.accent_color)?business.accent_color:"#571c32";
  const rounded=(x:number,y:number,w:number,h:number,r:number)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
  try{
   ctx.fillStyle="#fbf6fa";ctx.fillRect(0,0,1080,1270);
   ctx.fillStyle=bg;rounded(64,62,952,1140,40);ctx.fill();
   ctx.fillStyle="rgba(255,255,255,.08)";ctx.beginPath();ctx.arc(960,135,270,0,Math.PI*2);ctx.fill();
   ctx.fillStyle="#ffffff";ctx.font="bold 35px Arial,sans-serif";ctx.fillText("KREYVI",118,146);
   ctx.fillStyle="rgba(255,255,255,.80)";ctx.font="bold 20px Arial,sans-serif";ctx.fillText("MI TARJETA DE FIDELIZACIÓN",118,212);
   ctx.fillStyle="#ffffff";ctx.font="bold 59px Arial,sans-serif";ctx.fillText(business.name.slice(0,45),118,316,840);
   ctx.font="29px Arial,sans-serif";ctx.fillText(displayRewardLabel(program?.reward_label,"Mis próximos premios").slice(0,85),118,383,840);
   ctx.fillStyle="#ffffff";rounded(249,438,582,582,5);ctx.fill();
   const svgXml=new XMLSerializer().serializeToString(qr);
   const url=URL.createObjectURL(new Blob([svgXml],{type:"image/svg+xml;charset=utf-8"}));
   try{
    const image=new Image();image.src=url;await image.decode();
    ctx.drawImage(image,249,438,582,582);
   }finally{URL.revokeObjectURL(url)}
   ctx.fillStyle="#ffffff";ctx.textAlign="center";
   ctx.font="bold 27px Arial,sans-serif";ctx.fillText("Enseña tu QR en el establecimiento",540,1091);
   ctx.font="20px Arial,sans-serif";if(!isPreviewReward(program?.reward_label))ctx.fillText("El saldo y los sellos se consultan actualizados en KREYVI",540,1132);
   ctx.textAlign="start";
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));
   if(!blob)throw new Error("No se pudo crear la imagen");
   const link=document.createElement("a"),downloadUrl=URL.createObjectURL(blob);
   link.href=downloadUrl;link.download="kreyv-"+(business.slug||"tarjeta").replace(/[^a-z0-9-]/gi,"-")+".png";
   document.body.appendChild(link);link.click();link.remove();
   window.setTimeout(()=>URL.revokeObjectURL(downloadUrl),1500);
  }catch{setConsentError("No se pudo guardar la imagen. Puedes seguir utilizando el QR desde la app.");}
 }
 const origin="https://kreyviapp.com";
 const qrUrl=origin+"/t/"+(deviceToken||membership.card_token);
 const exportQrUrl=origin+"/t/"+membership.card_token;
 const manualCode=formatManualCardCode(membership.manual_code||"");
 const manualCodeLabel=manualCode?<div className="customer-card-manual-code" style={{display:"grid",gap:4,textAlign:"center",margin:"12px auto"}}><small>Código de tarjeta · sin escanear</small><strong style={{fontFamily:"monospace",letterSpacing:".12em",fontSize:manualCode.length===4?"1.5rem":"1.1rem",userSelect:"all"}}>{manualCode}</strong></div>:null;
 const rewardQrUrl=voucher?origin+"/p/"+voucher.token:"";
 const cardVisual=<MerchantCard business={business} program={program} balance={membership.balance} milestones={milestones.rules}/>;
 const detailVisual=<MerchantCard business={business} program={program} balance={membership.balance} milestones={currentMilestones.rules} animateEarned/>;
 const earnedText=pulse?"¡Has ganado "+(program?.type==="stamps"?(pulse.to-pulse.from)+((pulse.to-pulse.from)===1?" sello":" sellos"):program?.type==="points"?(pulse.to-pulse.from)+((pulse.to-pulse.from)===1?" punto":" puntos"):money(pulse.to-pulse.from,business.currency)+" de cashback")+"!":"";
 const rewardReached=!!pulse&&!!program&&program.type!=="cashback"&&program.reward_cost>0&&pulse.from<program.reward_cost&&pulse.to>=program.reward_cost;
 const feedback=pulse?<div key={pulse.key} className="customer-live-earned" role="status" aria-live="polite"><CheckCircle2 size={23}/><div><strong>{earnedText}</strong><small>{rewardReached?"¡Premio disponible!":"Nuevo saldo: "+units(membership.balance,program?.type,business.currency)}</small></div></div>:null;
 return <>{!modalOnly&&<div className={"loyalty-card-item"+(compact?" customer-deck-item":"")}>
 <div className="merchant-card-button" ref={merchantRef}>{cardVisual}<button type="button" className="merchant-card-hitbox" onClick={()=>setOpen(true)} aria-label={"Ver tarjeta de "+business.name}/></div>
 {!compact&&<button type="button" className="loyalty-wallet-open" onClick={()=>setOpen(true)}><QrCode size={17}/> Ver tarjeta y QR</button>}
 {offersCount>0&&<Link className="kreyv-loyalty-offers" href={"/app/novedades?business="+business.id}>Ver ofertas de este negocio ({offersCount})</Link>}
 </div>}
 {open&&<div className={"modal-backdrop qr-modal-backdrop customer-card-detail-backdrop"+(closing?" is-closing":"")} onMouseDown={()=>closeCard()}><div className="modal-card qr-modal customer-card-detail-panel" role="dialog" aria-modal="true" aria-label={"Tarjeta y QR de "+business.name} onMouseDown={e=>e.stopPropagation()}>
 <div className="customer-card-detail-header"><h2>Tu tarjeta</h2><div className="customer-card-header-actions"><ShareBusinessButton slug={business.slug} name={business.name}/><button type="button" className={"customer-card-favorite"+(favorite?" is-favorite":"")} disabled={displayBusy||hidden} aria-label={favorite?"Quitar de destacadas":"Destacar tarjeta"} aria-pressed={favorite} title={favorite?"Quitar de destacadas":"Destacar tarjeta"} onClick={()=>void changeDisplay({customer_favorite:!favorite})}><Star size={22} fill={favorite?"currentColor":"none"}/></button><button ref={detailCloseRef} type="button" className="modal-close" aria-label="Cerrar" onClick={()=>closeCard()}><X size={20}/></button></div></div>
 <div className="customer-card-detail-body">
 <div className="customer-card-primary-column">
 <div ref={previewRef} className="loyally-modal-card-preview merchant-card-detail">{detailVisual}</div>
 {!expandedQr&&feedback}
 {program?.type==="points"&&<MembershipProgress membershipId={membership.id} config={program.membership_levels} earned={membership.total_earned} attained={membership.membership_level} currency={business.currency||"MXN"}/>}
 <section className="customer-card-qr-section" aria-label="QR personal"><h3 className="customer-card-qr-title">QR de tu tarjeta</h3><p className="customer-card-qr-caption">{business.name} · Para registrar compras y acumular saldo</p>
  <button type="button" className="qr-enlarge-button" disabled={deviceQrPending} onClick={()=>setExpandedQr("card")} aria-label={"Mostrar QR en caja de "+business.name}>
   <span className="qr-box">{deviceQrPending?<span role="status" style={{display:"grid",placeItems:"center",aspectRatio:"1",padding:12}}>Preparando QR…</span>:<QRCodeSVG value={qrUrl} size={200} level="M" marginSize={2}/>}</span>
   <span className="qr-enlarge-hint"><Maximize2 size={16}/> <span>Mostrar QR</span></span>
  </button>
 {manualCodeLabel}
 {/* The export uses a separate standards-compliant QR, not the compact preview. */}
 <span hidden data-card-qr={membership.id}><QRCodeSVG value={exportQrUrl} size={582} level="M" marginSize={4}/></span>
 <button type="button" className="button button-outline download-card-action" onClick={downloadCard}><Download size={17}/> Guardar imagen con QR</button>

 </section>
 {program?.type==="points"?<PointRewardTiers key={membership.id} businessId={business.id} membershipId={membership.id} balance={membership.balance} rate={membershipRate(program.membership_levels,program.points_per_euro,membership.total_earned,membership.membership_level)} currency={business.currency||"MXN"} voucher={voucher} origin={origin} onSelected={v=>{voucherVersion.current++;setVoucher(v)}} onMode={setPointTierMode}/>:<CustomerStampRewards program={program} rules={currentMilestones.rules}/>}
 <GrowthCustomer membership={membership.id} slug={business.slug} progressVersion={membership.total_earned} embedded hasOtherRewards={!!voucher||currentMilestones.grants.some(g=>g.available&&!g.redeemed)}>
 {currentMilestones.grants.filter(g=>g.available&&!g.redeemed).map(g=><PrizeQr key={g.id} value={"kreyvi:milestone:"+g.id} title={g.label}/>)}
 {voucher&&!voucher.point_expires_at&&!pointTierMode&&<PrizeQr value={rewardQrUrl} title={voucher.reward_label}/>}
 </GrowthCustomer>
 </div>
 <div className="customer-card-secondary-column">
 <CustomerBusinessInfo key={business.id} business={business} program={program} preferredLocation={preferredLocation}/>
 {(visits.length>0||historyPage>0||!!historyError)&&<details className="customer-card-accordion customer-card-history"><summary><span className="panel-icon"><History size={21}/></span><span className="customer-card-accordion-title">Historial de movimientos</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content"><section className="customer-card-visits">
  {historyLoading?<p role="status">Cargando historial…</p>:historyError?<p role="alert">{historyError}</p>:visits.length===0?<p className="muted">Aún no hay movimientos.</p>:<div>{visits.map(visit=><div key={visit.id} className="customer-card-visit">
   <span><strong>{visit.kind==="earn"?"Compra registrada":visit.kind==="redeem"?"Recompensa canjeada":visit.kind==="bonus"?"Premio de campaña":"Corrección"}{visit.reversed?" · Revertida":""}</strong><br/>{visit.amount_delta>0?"+":""}{units(visit.amount_delta,program?.type,business.currency)}{visit.reward_label?" · "+visit.reward_label:""}{visit.purchase_cents!=null?" · "+money(visit.purchase_cents,business.currency):""}</span>
   <span>{new Date(visit.created_at).toLocaleString("es-ES",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}</span>
  </div>)}</div>}
  {(historyPage>0||historyMore)&&<div className="owner-data-pagination"><button type="button" className="button button-outline button-sm" disabled={historyPage===0||historyLoading} onClick={()=>setHistoryPage(n=>n-1)}>Anterior</button><span>Página {historyPage+1}</span><button type="button" className="button button-outline button-sm" disabled={!historyMore||historyLoading} onClick={()=>setHistoryPage(n=>n+1)}>Siguiente</button></div>}
 </section></div></details>}
 <div className="customer-card-visibility">
  {hidden?<button className="button button-outline button-full" disabled={displayBusy} type="button" onClick={()=>void changeDisplay({customer_hidden:false})}><Eye size={18}/> Volver a añadir tarjeta</button>:
   confirmHide?<div className="customer-card-hide-confirm" role="group" aria-label="Confirmar retirar tarjeta"><strong>¿Quitar esta tarjeta de Mis tarjetas?</strong><p>Conservarás tus sellos, puntos, cashback, premios e historial. Puedes recuperarla cuando quieras.</p><div><button type="button" className="button button-outline" disabled={displayBusy} onClick={()=>setConfirmHide(false)}>Cancelar</button><button type="button" className="button button-dark" disabled={displayBusy} onClick={()=>void changeDisplay({customer_hidden:true})}>Quitar tarjeta</button></div></div>:
   <button type="button" className="customer-card-hide-action" disabled={displayBusy} onClick={()=>setConfirmHide(true)}><EyeOff size={18}/> Quitar de Mis tarjetas</button>}
 </div>
 {consentError&&<div className="alert error">{consentError}</div>}
 <Link className="customer-card-notifications-action button button-outline button-full" href={"/app/ajustes?business="+encodeURIComponent(business.id)} onClick={()=>closeCard(true)}><Bell size={18}/> Gestionar notificaciones de esta tarjeta</Link>
 </div></div></div></div>}
 {open&&expandedQr&&<ScanCodeDialog title={business.name} heading="TU TARJETA" live={!!pulse} onClose={()=>setExpandedQr(null)} extra={expandedQr==="card"&&<div className="qr-live-balance">{manualCodeLabel}<div className="qr-live-balance-summary" aria-live={pulse?"off":"polite"}>{program?.type==="stamps"&&program.reward_cost>0?Math.min(membership.balance,program.reward_cost)+" de "+program.reward_cost+" sellos":units(membership.balance,program?.type,business.currency)}</div>{feedback}{pulse&&program?.type==="stamps"&&program.reward_cost<=12&&<StampGrid total={program.reward_cost} earned={membership.balance} kind={business.stamp_icon} imageUrl={business.stamp_image_url} color={business.stamp_color} milestones={currentMilestones.rules} animateFrom={pulse.from}/>}</div>}>
    <QRCodeSVG value={qrUrl} size={480} level="M" marginSize={4}/>
 </ScanCodeDialog>}
 </>;
}
