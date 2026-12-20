"use client";
import {ShareBusinessButton} from "@/components/ShareBusinessButton";
import {CustomerBusinessInfo,CustomerStampRewards} from "@/components/LoyaltyCard";
import {PublicPointRewardTiers} from "@/components/PointRewardTiers";
import {growth} from "@/lib/client/growth";
import {KreyviLoading} from "@/components/KreyviLoading";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowUpRight,Check,Star,X,EyeOff} from "lucide-react";
import {MerchantCard} from "@/components/StampCard";
import type {MilestoneRule} from "@/lib/milestones";
import type {Business,Location,Program} from "@/lib/types";
import {db,configured} from "@/lib/supabase";
import {cacheCardDisplay} from "@/lib/client/offline";
import {isLegacyFixture} from "@/lib/showcase-directory";
import {existingCustomerCardPath} from "@/lib/public-url";
type PublicProgram=Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;
type Offer={business_id:string;business_name:string;description:string|null;accent_color:string;reward_label:string;program_type:Program["type"];reward_cost:number;cashback_bps:number;points_per_euro:number;category:string|null;logo_url:string|null;card_text:string|null;card_text_color:string;stamp_color:string;stamp_icon:string;public_listing:boolean;locations_json:Location[];currency?:Business["currency"];card_title_font?:string};
export function PublicJoinCard({slug,preferredLocation,onClose}:{slug:string;preferredLocation?:string;onClose?:()=>void}){
 const params={slug},router=useRouter();
 const closeRef=useRef<HTMLButtonElement>(null),panelRef=useRef<HTMLElement>(null);
 const [closing,setClosing]=useState(false);
 const closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const modal=!!onClose;
 useEffect(()=>{
  if(!modal)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const overflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  closeRef.current?.focus({preventScroll:true});
  const keydown=(event:KeyboardEvent)=>{
   if(document.querySelector("dialog[open]"))return;
   if(event.key==="Escape"){event.preventDefault();closeRef.current?.click();}
   if(event.key==="Tab"&&panelRef.current){
    const nodes=Array.from(panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),summary,[tabindex=\"0\"]")).filter(el=>el.getClientRects().length>0);
    if(!nodes.length)return;
    if(event.shiftKey&&document.activeElement===nodes[0]){event.preventDefault();nodes[nodes.length-1].focus();}
    else if(!event.shiftKey&&document.activeElement===nodes[nodes.length-1]){event.preventDefault();nodes[0].focus();}
   }
  };
  window.addEventListener("keydown",keydown);
  return()=>{document.body.style.overflow=overflow;window.removeEventListener("keydown",keydown);if(closeTimer.current!==null)clearTimeout(closeTimer.current);previous?.focus({preventScroll:true});};
 },[modal]);
 const [offer,setOffer]=useState<Offer|null>(null),[business,setBusiness]=useState<Business|null>(null);
 const [milestones,setMilestones]=useState<MilestoneRule[]>([]);
 const [program,setProgram]=useState<PublicProgram|null>(null),[locations,setLocations]=useState<Location[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [favorite,setFavorite]=useState(false),[confirmRemove,setConfirmRemove]=useState(false);
 const [membershipId,setMembershipId]=useState(""),[existingHidden,setExistingHidden]=useState(false),[existingBalance,setExistingBalance]=useState(0);
 const [signed,setSigned]=useState(false),[isBusinessAccount,setIsBusinessAccount]=useState(false),[joined,setJoined]=useState(false),[success,setSuccess]=useState(false);
 useEffect(()=>{let alive=true;async function load(){
  if(!configured()){setError("No se ha podido conectar con KREYVI.");setLoading(false);return}
  const resolved=await db().rpc("resolve_business_slug",{p_slug:params.slug});
  const slug=typeof resolved.data==="string"?resolved.data:params.slug;
  const [o,u,assets,rewards,photo]=await Promise.all([db().rpc("public_business_details",{p_slug:slug}),db().auth.getUser(),db().rpc("public_business_card_assets",{p_slug:slug}),db().rpc("public_stamp_milestones",{p_slug:slug}),db().rpc("public_business_photo",{p_slug:slug})]);
  if(!alive)return;
  setSigned(!!u.data.user);setMilestones((rewards.data||[]) as MilestoneRule[]);
  if(isLegacyFixture(params.slug)||o.error||!o.data?.length){setError("No hemos encontrado un programa disponible con este enlace.");setLoading(false);return}
  const found=o.data[0] as Offer;setOffer(found);
  setBusiness({
   id:found.business_id,name:found.business_name,slug,description:found.description,card_photo_url:typeof photo.data==="string"?photo.data:undefined,
   category:found.category,accent_color:found.accent_color,logo_url:found.logo_url,
   card_text:found.card_text,card_text_color:found.card_text_color,stamp_color:found.stamp_color,
   stamp_icon:found.stamp_icon,stamp_image_url:assets.data?.[0]?.stamp_image_url||null,card_background:assets.data?.[0]?.card_background||null,card_logo_scale:assets.data?.[0]?.card_logo_scale??100,card_logo_x:assets.data?.[0]?.card_logo_x??0,card_logo_y:assets.data?.[0]?.card_logo_y??0,
   card_title_font:assets.data?.[0]?.card_title_font||found.card_title_font||undefined,currency:found.currency,
   public_listing:found.public_listing,active:true
  });
  setProgram({type:found.program_type,reward_label:found.reward_label,reward_cost:found.reward_cost,cashback_bps:found.cashback_bps,points_per_euro:found.points_per_euro});
  setLocations(Array.isArray(found.locations_json)?found.locations_json:[]);
  if(u.data.user){
   const [m,roles,admin]=await Promise.all([
    db().from("loyalty_memberships").select("id,customer_hidden,balance,customer_favorite").eq("business_id",found.business_id).eq("customer_id",u.data.user.id).maybeSingle(),
    db().from("business_members").select("id").eq("user_id",u.data.user.id).eq("active",true).limit(1),
    db().from("platform_admins").select("user_id").eq("user_id",u.data.user.id).maybeSingle()
   ]);
   if(!alive)return;
   const businessAccount=!!admin.data||!!roles.data?.length;
   const cardPath=existingCustomerCardPath(m.data,{modal,businessAccount:businessAccount||!!m.error||!!roles.error||!!admin.error});
   if(cardPath){
    // Already enrolled: do not show the public subscription screen or enroll again.
    if(window.localStorage.getItem("lp_pending_join")===found.business_id)window.localStorage.removeItem("lp_pending_join");
    router.replace(cardPath);
    return;
   }
   setJoined(!!m.data&&!m.data.customer_hidden);setFavorite(!!m.data?.customer_favorite);setMembershipId(m.data?.id||"");setExistingHidden(!!m.data?.customer_hidden);setExistingBalance(Number(m.data?.balance||0));setIsBusinessAccount(businessAccount);
  }
  if(alive)setLoading(false);
 }setLoading(true);setOffer(null);setBusiness(null);setProgram(null);setMembershipId("");setExistingHidden(false);setExistingBalance(0);setFavorite(false);setConfirmRemove(false);setJoined(false);setSuccess(false);setError("");void load().catch(()=>{if(alive){setError("No hemos podido cargar la ficha.");setLoading(false);}});return()=>{alive=false}},[params.slug,modal,router]);
 async function changeDisplay(next:{favorite?:boolean;hidden?:boolean}){
  if(!membershipId||busy||isBusinessAccount)return;
  setBusy(true);setError("");
  try{const r=await db().rpc("customer_set_card_display",{p_membership:membershipId,p_favorite:next.favorite??null,p_hidden:next.hidden??null});if(r.error)throw r.error;
   cacheCardDisplay(membershipId,{...(next.favorite===undefined?{}:{customer_favorite:next.favorite}),...(next.hidden===undefined?{}:{customer_hidden:next.hidden})});
   if(next.favorite!==undefined)setFavorite(next.favorite);
   if(next.hidden){setJoined(false);setConfirmRemove(false);router.replace("/app");}
  }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 async function join(){
  if(!offer||busy)return;
  if(isBusinessAccount){setError("Para guardar tarjetas necesitas una cuenta de cliente.");return;}
  const paramsQuery=new URLSearchParams(modal?"":window.location.search),ref=paramsQuery.get("ref"),location=preferredLocation||paramsQuery.get("location");
  const validLocation=location&&locations.some(l=>l.id===location)?location:null;
  if(!signed){window.localStorage.setItem("lp_pending_join",offer.business_id);router.push("/acceder?next="+encodeURIComponent("/unirse/"+params.slug+"?alta=1"+(ref?"&ref="+encodeURIComponent(ref):"")+(validLocation?"&location="+encodeURIComponent(validLocation):"")));return;}
  // New cards use the account-level default; existing individual preferences are never reset.
  setBusy(true);setError("");
  try{
   const result=existingHidden&&membershipId?await db().rpc("customer_set_card_display",{p_membership:membershipId,p_favorite:null,p_hidden:false}):ref&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(ref)?{data:await growth<string>({scope:"join",business:offer.business_id,code:ref}),error:null}:await db().rpc("join_program_with_notifications",{
    p_business:offer.business_id,p_opted_in:true,p_location:validLocation
   });
   if(result.error)throw result.error;
   if(existingHidden&&membershipId)cacheCardDisplay(membershipId,{customer_hidden:false});
   window.localStorage.removeItem("lp_pending_join");
   setJoined(true);setSuccess(true);
   const id=String(result.data||"");
   router.replace("/app"+(/^[a-f0-9-]{36}$/i.test(id)?"?card="+encodeURIComponent(id):""));
  }catch(e){setError((e as Error).message);}
  finally{setBusy(false);}
 }
 const autoJoinAttempted=useRef(false);
 useEffect(()=>{
  if(modal||loading||!offer||!signed||isBusinessAccount||joined||busy||autoJoinAttempted.current)return;
  if(new URLSearchParams(window.location.search).get("alta")!=="1")return;
  // A scanned URL alone must never create a membership. The prior explicit click is required.
  if(window.localStorage.getItem("lp_pending_join")!==offer.business_id)return;
  autoJoinAttempted.current=true;
  window.localStorage.removeItem("lp_pending_join");
  void join();
 },[modal,loading,offer,signed,isBusinessAccount,joined,busy]);
 function close(){
  if(!onClose){router.push(joined?"/app":"/app/descubrir");return;}
  if(closing)return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){onClose();return;}
  setClosing(true);if(panelRef.current)panelRef.current.scrollTop=0;
  closeTimer.current=setTimeout(onClose,240);
 }
 const content=<>
    <header className="customer-card-detail-header"><h1>Tu tarjeta</h1><div className="customer-card-header-actions">{business&&<ShareBusinessButton slug={business.slug} name={business.name}/>}
    {joined&&membershipId&&!isBusinessAccount&&<button type="button" className={"customer-card-favorite"+(favorite?" is-favorite":"")} disabled={busy} aria-label={favorite?"Quitar de favoritos":"Añadir a favoritos"} aria-pressed={favorite} onClick={()=>void changeDisplay({favorite:!favorite})}><Star size={22} fill={favorite?"currentColor":"none"}/></button>}
    <button ref={closeRef} type="button" className="modal-close" aria-label="Cerrar" onClick={close}><X size={20}/></button></div></header>
    {loading?<div className="join-box"><KreyviLoading compact label="Preparando la tarjeta"/></div>:(!offer||!program)||!business?<div className="join-box"><div className="empty-state"><h2>Este enlace no está disponible</h2><p>{error}</p></div></div>:
    <div className="customer-card-detail-body">
     <div className="public-card-primary">
    <div className="loyally-modal-card-preview merchant-card-detail">
     <MerchantCard business={business} program={program||undefined} milestones={milestones} balance={isBusinessAccount?0:existingBalance}/>
    </div>
     {!isBusinessAccount&&<section className="join-action-panel" aria-label="Conseguir mi tarjeta">
      {success||joined?<div className="join-subscribed"><Check size={20}/><div><strong>¡Ya tienes tu tarjeta!</strong><p>La encontrarás junto a tus demás tarjetas. Puedes abrirla, enseñarla en el negocio o guardarla en tu dispositivo.</p></div><div className="join-subscribed-links"><Link href={"/app"+(membershipId?"?card="+encodeURIComponent(membershipId):"")} className="button button-dark">Abrir mi tarjeta <ArrowUpRight size={16}/></Link></div></div>:
      <div className="join-subscribe">
       <h2>{existingHidden?"Recupera tu tarjeta":"Tu tarjeta, en el móvil"}</h2>
       <p>{existingHidden?"Tu saldo, premios e historial siguen intactos.":"Consíguela gratis y empieza a disfrutar de tus recompensas."}</p>
       {!existingHidden&&<p className="tiny-note">No te pierdas las promociones y regalos de este negocio. Puedes desactivarlos en Ajustes.</p>}
       {error&&<div className="alert error" role="alert">{error}</div>}
       <button disabled={busy} onClick={()=>void join()} className="button button-dark button-full">{busy?"Preparando tu tarjeta...":existingHidden?"Recuperar tarjeta":signed?"Añadir tarjeta":"Conseguir mi tarjeta gratis"} <ArrowUpRight size={17}/></button>
      </div>}
     </section>}
     {joined&&membershipId&&!isBusinessAccount&&<div className="catalog-card-management">{confirmRemove?<div className="customer-card-hide-confirm"><strong>¿Quitar esta tarjeta de Mis tarjetas?</strong><p>Conservarás tu saldo e historial.</p><div><button type="button" className="button button-outline" disabled={busy} onClick={()=>setConfirmRemove(false)}>Cancelar</button><button type="button" className="button button-dark" disabled={busy} onClick={()=>void changeDisplay({hidden:true})}>Quitar tarjeta</button></div></div>:<button type="button" className="customer-card-hide-action" disabled={busy} onClick={()=>setConfirmRemove(true)}><EyeOff size={17}/> Quitar de Mis tarjetas</button>}</div>}{joined&&error&&<p role="alert" className="alert error">{error}</p>}
     {program.type==="points"?<PublicPointRewardTiers slug={business.slug} program={program} hasCard={joined&&!isBusinessAccount}/>:<CustomerStampRewards program={program||undefined} rules={milestones}/>}
     </div>
     <div className="public-card-secondary">
     <CustomerBusinessInfo key={business.id} business={business} program={program||undefined} publicLocations={locations} hasCard={!isBusinessAccount&&joined} preferredLocation={preferredLocation}/>
     
     </div>
    </div>
    }
 </>;
 if(modal)return <div className={"modal-backdrop qr-modal-backdrop customer-card-detail-backdrop"+(closing?" is-closing":"")} onMouseDown={close}>
  <section ref={panelRef} className="modal-card qr-modal customer-card-detail-panel public-customer-profile public-card-modal" role="dialog" aria-modal="true" aria-label={business?"Tarjeta de "+business.name:"Tu tarjeta"} onMouseDown={event=>event.stopPropagation()}>{content}</section>
 </div>;
 return <div className="join-page join-page-rich public-customer-profile public-card-fullscreen workspace-customer"><main className="public-customer-detail customer-card-detail-panel">{content}</main></div>;
}
