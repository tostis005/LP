"use client";
import {ShareBusinessButton} from "@/components/ShareBusinessButton";
import {CustomerBusinessInfo,CustomerStampRewards} from "@/components/LoyaltyCard";
import {ExpandableQr} from "@/components/ScanCodeDialog";
import {growth} from "@/lib/client/growth";
import {KreyviLoading} from "@/components/KreyviLoading";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import {useParams,useRouter} from "next/navigation";
import {ArrowUpRight,Check,ArrowLeft,Star,X,Gift,EyeOff} from "lucide-react";
import {Brand} from "@/components/Brand";
import {MerchantCard} from "@/components/StampCard";
import {publicJoinUrl} from "@/lib/public-url";
import type {MilestoneRule} from "@/lib/milestones";
import type {Business,Location,Program} from "@/lib/types";
import {db,configured} from "@/lib/supabase";
import {cacheCardDisplay} from "@/lib/client/offline";
import {refreshCatalogCards,setCatalogCard,setCatalogFavorite} from "@/lib/client/catalog-wallet";
import {showcaseById,showcaseLocationById,showcaseEntries,proposedProgramByBusiness,isLegacyFixture,getShowcaseCards} from "@/lib/showcase-directory";
type PublicProgram=Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;
type Offer={business_id:string;business_name:string;description:string|null;accent_color:string;reward_label:string;program_type:Program["type"];reward_cost:number;cashback_bps:number;points_per_euro:number;category:string|null;logo_url:string|null;card_text:string|null;card_text_color:string;stamp_color:string;stamp_icon:string;public_listing:boolean;locations_json:Location[];currency?:Business["currency"];card_title_font?:string};
export default function JoinPage(){
 const params=useParams<{slug:string}>(),router=useRouter();
 const catalogVenue=showcaseById.get(params.slug)||showcaseLocationById.get(params.slug);
 const [catalogUser,setCatalogUser]=useState<string|null>(null),[favorite,setFavorite]=useState(false),[confirmRemove,setConfirmRemove]=useState(false);
 const [offer,setOffer]=useState<Offer|null>(null),[business,setBusiness]=useState<Business|null>(null);
 const [milestones,setMilestones]=useState<MilestoneRule[]>([]);
 const [program,setProgram]=useState<PublicProgram|null>(null),[locations,setLocations]=useState<Location[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [membershipId,setMembershipId]=useState(""),[existingHidden,setExistingHidden]=useState(false),[existingBalance,setExistingBalance]=useState(0);
 const [signed,setSigned]=useState(false),[isBusinessAccount,setIsBusinessAccount]=useState(false),[joined,setJoined]=useState(false),[success,setSuccess]=useState(false);
 useEffect(()=>{let alive=true;async function load(){
  if(catalogVenue){
   const entry=showcaseEntries.find(e=>e.id===params.slug)||showcaseEntries.find(e=>e.business_id===params.slug&&e.city==="Monterrey")||showcaseEntries.find(e=>e.business_id===params.slug);if(!entry){if(alive)setLoading(false);return;}
   const u=await db().auth.getUser().catch(()=>null);if(!alive)return;
   const user=u?.data?.user;
   let businessAccount=false;
   if(user){const [admin,roles]=await Promise.all([db().from("platform_admins").select("user_id").eq("user_id",user.id).maybeSingle(),db().from("business_members").select("id").eq("user_id",user.id).eq("active",true).limit(1)]);businessAccount=!!admin.data||!!roles.data?.length;}
   const saved=user&&!businessAccount?await refreshCatalogCards(user.id).catch(()=>getShowcaseCards(user.id)):[];
   if(!alive)return;
   setBusiness(entry.businesses);setLocations([entry,...showcaseEntries.filter(e=>e.business_id===entry.business_id&&e.id!==entry.id)]);setSigned(!!user);setIsBusinessAccount(businessAccount);setCatalogUser(user&&!businessAccount?user.id:null);setJoined(saved.some(c=>c.business_id===entry.business_id));setFavorite(!!saved.find(c=>c.business_id===entry.business_id)?.customer_favorite);setProgram(proposedProgramByBusiness.get(entry.business_id)||null);setLoading(false);return;
  }
  if(!configured()){setError("No se ha podido conectar con KREYVI.");setLoading(false);return}
  const [o,u,assets,rewards]=await Promise.all([db().rpc("public_business_details",{p_slug:params.slug}),db().auth.getUser(),db().rpc("public_business_card_assets",{p_slug:params.slug}),db().rpc("public_stamp_milestones",{p_slug:params.slug})]);
  if(!alive)return;
  setSigned(!!u.data.user);setMilestones((rewards.data||[]) as MilestoneRule[]);
  if(isLegacyFixture(params.slug)||o.error||!o.data?.length){setError("No hemos encontrado un programa disponible con este enlace.");setLoading(false);return}
  const found=o.data[0] as Offer;setOffer(found);
  setBusiness({
   id:found.business_id,name:found.business_name,slug:params.slug,description:found.description,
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
    db().from("loyalty_memberships").select("id,customer_hidden,balance").eq("business_id",found.business_id).eq("customer_id",u.data.user.id).maybeSingle(),
    db().from("business_members").select("id").eq("user_id",u.data.user.id).eq("active",true).limit(1),
    db().from("platform_admins").select("user_id").eq("user_id",u.data.user.id).maybeSingle()
   ]);
   if(alive){setJoined(!!m.data&&!m.data.customer_hidden);setMembershipId(m.data?.id||"");setExistingHidden(!!m.data?.customer_hidden);setExistingBalance(Number(m.data?.balance||0));setIsBusinessAccount(!!admin.data||!!roles.data?.length);}
  }
  if(alive)setLoading(false);
 }setLoading(true);setOffer(null);setBusiness(null);setProgram(null);setCatalogUser(null);setFavorite(false);setConfirmRemove(false);setJoined(false);setSuccess(false);setError("");void load().catch(()=>{if(alive){setError("No hemos podido cargar la ficha.");setLoading(false);}});return()=>{alive=false}},[params.slug]);
 async function join(){
  if(catalogVenue){
   if(!business||busy||isBusinessAccount)return;
   if(!signed){router.push("/acceder?next="+encodeURIComponent("/unirse/"+params.slug));return;}
   if(!catalogUser)return;
   setBusy(true);setError("");
   try{await setCatalogCard(catalogUser,business.id,true);setJoined(true);router.replace("/app");}catch(e){setError((e as Error).message);}finally{setBusy(false);}return;
  }
  if(!offer||busy)return;
  if(isBusinessAccount){setError("Para guardar tarjetas necesitas una cuenta de cliente.");return;}
  const ref=new URLSearchParams(window.location.search).get("ref");
  if(!signed){window.localStorage.setItem("lp_pending_join",offer.business_id);router.push("/acceder?next="+encodeURIComponent("/unirse/"+params.slug+"?alta=1"+(ref?"&ref="+encodeURIComponent(ref):"")));return;}
  // New cards use the account-level default; existing individual preferences are never reset.
  setBusy(true);setError("");
  try{
   const result=existingHidden&&membershipId?await db().rpc("customer_set_card_display",{p_membership:membershipId,p_favorite:null,p_hidden:false}):ref&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(ref)?{data:await growth<string>({scope:"join",business:offer.business_id,code:ref}),error:null}:await db().rpc("join_program_with_notifications",{
    p_business:offer.business_id,p_opted_in:true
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
  if(loading||!offer||!signed||isBusinessAccount||joined||busy||autoJoinAttempted.current)return;
  if(new URLSearchParams(window.location.search).get("alta")!=="1")return;
  // A scanned URL alone must never create a membership. The prior explicit click is required.
  if(window.localStorage.getItem("lp_pending_join")!==offer.business_id)return;
  autoJoinAttempted.current=true;
  window.localStorage.removeItem("lp_pending_join");
  void join();
 },[loading,offer,signed,isBusinessAccount,joined,busy]);
 return <div className="join-page join-page-rich public-customer-profile">
  <div className="join-top"><Brand/>{!isBusinessAccount&&<Link href="/app/descubrir" className="text-link"><ArrowLeft size={16}/> Explorar negocios</Link>}</div>
  {loading?<div className="join-box"><KreyviLoading compact label="Preparando la tarjeta"/></div>:(!catalogVenue&&(!offer||!program))||!business?<div className="join-box"><div className="empty-state"><h2>Este enlace no está disponible</h2><p>{error}</p></div></div>:
   <main className="public-customer-detail customer-card-detail-panel">
    <header className="customer-card-detail-header"><h1>Tu tarjeta</h1><div className="customer-card-header-actions"><ShareBusinessButton slug={business.slug} name={business.name}/>{catalogVenue&&!isBusinessAccount&&<button type="button" className={"customer-card-favorite"+(favorite?" is-favorite":"")} disabled={busy} aria-label={favorite?"Quitar de favoritos":"Añadir a favoritos"} aria-pressed={favorite} title={favorite?"Quitar de favoritos":"Añadir a favoritos"} onClick={async()=>{if(!catalogUser){router.push("/acceder?next="+encodeURIComponent("/unirse/"+params.slug));return;}setBusy(true);setError("");try{const cards=await setCatalogFavorite(catalogUser,business.id,!favorite);setFavorite(!!cards.find(c=>c.business_id===business.id)?.customer_favorite);setJoined(cards.some(c=>c.business_id===business.id));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}><Star size={22} fill={favorite?"currentColor":"none"}/></button>}<button type="button" className="modal-close" aria-label="Cerrar" onClick={()=>router.push(joined?"/app":"/app/descubrir")}><X size={20}/></button></div></header>
    <div className="customer-card-detail-body">
     <div className="public-card-primary">
    <div className="loyally-modal-card-preview merchant-card-detail">
     <MerchantCard business={business} program={program||undefined} milestones={milestones} balance={isBusinessAccount?0:existingBalance}/>
    </div>
     {!isBusinessAccount&&<section className="join-action-panel" aria-label="Conseguir mi tarjeta">
      {success||joined?<div className="join-subscribed"><Check size={20}/><div><strong>¡Ya tienes tu tarjeta!</strong><p>{catalogVenue?"La encontrarás junto a tus demás tarjetas.":"La encontrarás junto a tus demás tarjetas. Puedes abrirla, enseñarla en el negocio o guardarla en tu dispositivo."}</p></div><div className="join-subscribed-links"><Link href={"/app"+(membershipId?"?card="+encodeURIComponent(membershipId):"")} className="button button-dark">Abrir mi tarjeta <ArrowUpRight size={16}/></Link></div></div>:
      <div className="join-subscribe">
       <h2>{existingHidden?"Recupera tu tarjeta":"Tu tarjeta, en el móvil"}</h2>
       <p>{existingHidden?"Tu saldo, premios e historial siguen intactos.":catalogVenue?"Guárdala gratis en Mis tarjetas.":"Consíguela gratis y empieza a disfrutar de tus recompensas."}</p>
       {!existingHidden&&!catalogVenue&&<p className="tiny-note">No te pierdas las promociones y regalos de este negocio. Puedes desactivarlos en Ajustes.</p>}
       {error&&<div className="alert error" role="alert">{error}</div>}
       <button disabled={busy} onClick={()=>void join()} className="button button-dark button-full">{busy?"Preparando tu tarjeta...":existingHidden?"Recuperar tarjeta":signed?"Añadir tarjeta":"Conseguir mi tarjeta gratis"} <ArrowUpRight size={17}/></button>
      </div>}
     </section>}
     {catalogVenue&&joined&&catalogUser&&<div className="catalog-card-management">{confirmRemove?<div className="customer-card-hide-confirm" role="group" aria-label="Confirmar retirada"><strong>¿Quitar esta tarjeta de Mis tarjetas?</strong><p>Podrás volver a añadirla desde Descubrir.</p><div><button type="button" className="button button-outline" disabled={busy} onClick={()=>setConfirmRemove(false)}>Cancelar</button><button type="button" className="button button-dark" disabled={busy} onClick={async()=>{if(!business)return;setBusy(true);setError("");try{await setCatalogCard(catalogUser,business.id,false);setJoined(false);setFavorite(false);setConfirmRemove(false);router.replace("/app");}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>Quitar tarjeta</button></div></div>:<button type="button" className="customer-card-hide-action" disabled={busy} onClick={()=>setConfirmRemove(true)}><EyeOff size={17}/> Quitar de Mis tarjetas</button>}</div>}
     {catalogVenue&&program&&<section className="catalog-reward-detail"><Gift size={22}/><div><small>Objetivo personal de fidelización</small><strong>{program.reward_label}</strong><p>{program.type==="stamps"?program.reward_cost+" sellos":program.type==="points"?program.reward_cost+" puntos":"Cashback" }</p><p className="catalog-reward-origin">Objetivo personal, independiente del establecimiento.</p></div></section>}{catalogVenue&&joined&&error&&<p role="alert" className="alert error">{error}</p>}
     <CustomerStampRewards program={catalogVenue?undefined:program||undefined} rules={milestones}/>
     </div>
     <div className="public-card-secondary">
     <CustomerBusinessInfo key={business.id} business={business} program={program||undefined} publicLocations={locations} hasCard={!isBusinessAccount&&joined} catalogVenue={catalogVenue}/>
     
     {!isBusinessAccount&&!catalogVenue&&<section className="public-profile-share" aria-label="Compartir ficha pública"><ExpandableQr value={publicJoinUrl(params.slug)} title={business.name} heading="COMPARTIR FICHA" hint="Compartir ficha pública" help="Escanea este código para abrir la ficha pública del negocio."/></section>}
     </div>
    </div>
   </main>
  }
 </div>;
}
