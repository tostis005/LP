"use client";
import {ShareBusinessButton} from "@/components/ShareBusinessButton";
import {CustomerBusinessInfo,CustomerStampRewards,CustomerRewardsSection} from "@/components/LoyaltyCard";
import {ExpandableQr} from "@/components/ScanCodeDialog";
import {growth} from "@/lib/client/growth";
import {KreyviLoading} from "@/components/KreyviLoading";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import {useParams,useRouter} from "next/navigation";
import {ArrowUpRight,Check,ArrowLeft} from "lucide-react";
import {Brand} from "@/components/Brand";
import {MerchantCard} from "@/components/StampCard";
import {publicJoinUrl} from "@/lib/public-url";
import type {MilestoneRule} from "@/lib/milestones";
import type {Business,Location,Program} from "@/lib/types";
import {db,configured} from "@/lib/supabase";
import {cacheCardDisplay} from "@/lib/client/offline";
type PublicProgram=Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;
type Offer={business_id:string;business_name:string;description:string|null;accent_color:string;reward_label:string;program_type:Program["type"];reward_cost:number;cashback_bps:number;points_per_euro:number;category:string|null;logo_url:string|null;card_text:string|null;card_text_color:string;stamp_color:string;stamp_icon:string;public_listing:boolean;locations_json:Location[];currency?:Business["currency"];card_title_font?:string};
export default function JoinPage(){
 const params=useParams<{slug:string}>(),router=useRouter();
 const [offer,setOffer]=useState<Offer|null>(null),[business,setBusiness]=useState<Business|null>(null),[cardBusiness,setCardBusiness]=useState<Business|null>(null),[chainCount,setChainCount]=useState(0);
 const [milestones,setMilestones]=useState<MilestoneRule[]>([]);
 const [program,setProgram]=useState<PublicProgram|null>(null),[locations,setLocations]=useState<Location[]>([]);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [membershipId,setMembershipId]=useState(""),[existingHidden,setExistingHidden]=useState(false),[existingBalance,setExistingBalance]=useState(0);
 const [signed,setSigned]=useState(false),[isBusinessAccount,setIsBusinessAccount]=useState(false),[joined,setJoined]=useState(false),[success,setSuccess]=useState(false);
 useEffect(()=>{let alive=true;async function load(){
  if(!configured()){setError("No se ha podido conectar con KREYVI.");setLoading(false);return}
  const [o,u,assets,rewards,shared]=await Promise.all([db().rpc("public_business_details",{p_slug:params.slug}),db().auth.getUser(),db().rpc("public_business_card_assets",{p_slug:params.slug}),db().rpc("public_stamp_milestones",{p_slug:params.slug}),db().rpc("public_shared_programs")]);
  if(!alive)return;
  setSigned(!!u.data.user);setMilestones((rewards.data||[]) as MilestoneRule[]);
  if(o.error||!o.data?.length){setError("No hemos encontrado un programa disponible con este enlace.");setLoading(false);return}
  const found=o.data[0] as Offer;
  const common=(shared.data||[]).find((s:{location_id:string})=>s.location_id===found.business_id) as {program_business_id:string;program_slug:string}|undefined;
  let cardOffer=found,cardAssets=assets.data?.[0],cardRewards=rewards.data||[],cardSlug=params.slug;
  if(common){
   const [canonical,canonicalAssets,canonicalRewards]=await Promise.all([
    db().rpc("public_business_details",{p_slug:common.program_slug}),db().rpc("public_business_card_assets",{p_slug:common.program_slug}),db().rpc("public_stamp_milestones",{p_slug:common.program_slug})
   ]);
   if(!alive)return;
   if(canonical.error||!canonical.data?.length){setError("El programa compartido no está disponible.");setLoading(false);return;}
   cardOffer=canonical.data[0] as Offer;cardAssets=canonicalAssets.data?.[0];cardRewards=canonicalRewards.data||[];cardSlug=common.program_slug;
  }
  setChainCount((shared.data||[]).filter((s:{program_business_id:string})=>s.program_business_id===cardOffer.business_id).length);
  setMilestones(cardRewards as MilestoneRule[]);
  setOffer(found);
  setBusiness({
   id:found.business_id,name:found.business_name,slug:params.slug,description:found.description,
   category:found.category,accent_color:found.accent_color,logo_url:found.logo_url,
   card_text:found.card_text,card_text_color:found.card_text_color,stamp_color:found.stamp_color,
   stamp_icon:found.stamp_icon,stamp_image_url:assets.data?.[0]?.stamp_image_url||null,card_background:assets.data?.[0]?.card_background||null,card_logo_scale:assets.data?.[0]?.card_logo_scale??100,card_logo_x:assets.data?.[0]?.card_logo_x??0,card_logo_y:assets.data?.[0]?.card_logo_y??0,
   card_title_font:assets.data?.[0]?.card_title_font||found.card_title_font||undefined,currency:found.currency,
   public_listing:found.public_listing,active:true
  });
  setCardBusiness({id:cardOffer.business_id,name:cardOffer.business_name,slug:cardSlug,description:cardOffer.description,
   category:cardOffer.category,accent_color:cardOffer.accent_color,logo_url:cardOffer.logo_url,
   card_text:cardOffer.card_text,card_text_color:cardOffer.card_text_color,stamp_color:cardOffer.stamp_color,stamp_icon:cardOffer.stamp_icon,
   stamp_image_url:cardAssets?.stamp_image_url||null,card_background:cardAssets?.card_background||null,card_logo_scale:cardAssets?.card_logo_scale??100,card_logo_x:cardAssets?.card_logo_x??0,card_logo_y:cardAssets?.card_logo_y??0,
   card_title_font:cardAssets?.card_title_font||cardOffer.card_title_font||undefined,currency:cardOffer.currency,public_listing:cardOffer.public_listing,active:true});
  setProgram({type:cardOffer.program_type,reward_label:cardOffer.reward_label,reward_cost:cardOffer.reward_cost,cashback_bps:cardOffer.cashback_bps,points_per_euro:cardOffer.points_per_euro});
  setLocations(Array.isArray(found.locations_json)?found.locations_json:[]);
  if(u.data.user){
   const [m,roles,admin]=await Promise.all([
    db().from("loyalty_memberships").select("id,customer_hidden,balance").eq("business_id",cardOffer.business_id).eq("customer_id",u.data.user.id).maybeSingle(),
    db().from("business_members").select("id").eq("user_id",u.data.user.id).eq("active",true).limit(1),
    db().from("platform_admins").select("user_id").eq("user_id",u.data.user.id).maybeSingle()
   ]);
   if(alive){setJoined(!!m.data&&!m.data.customer_hidden);setMembershipId(m.data?.id||"");setExistingHidden(!!m.data?.customer_hidden);setExistingBalance(Number(m.data?.balance||0));setIsBusinessAccount(!!admin.data||!!roles.data?.length);}
  }
  if(alive)setLoading(false);
 }load();return()=>{alive=false}},[params.slug]);
 async function join(){
  if(!offer||busy)return;
  if(isBusinessAccount){setError("Para guardar tarjetas necesitas una cuenta de cliente.");return;}
  const ref=new URLSearchParams(window.location.search).get("ref");
  if(!signed){window.localStorage.setItem("lp_pending_join",offer.business_id);router.push("/acceder?next="+encodeURIComponent("/unirse/"+params.slug+"?alta=1"+(ref?"&ref="+encodeURIComponent(ref):"")));return;}
  // New cards use the account-level default; existing individual preferences are never reset.
  setBusy(true);setError("");
  try{
   const result=existingHidden&&membershipId?await db().rpc("customer_set_card_display",{p_membership:membershipId,p_favorite:null,p_hidden:false}):ref&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(ref)?{data:await growth<string>({scope:"join",business:cardBusiness?.id||offer.business_id,code:ref}),error:null}:await db().rpc("join_program_with_notifications",{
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
  {loading?<div className="join-box"><KreyviLoading compact label="Preparando la tarjeta"/></div>:!offer||!business||!program?<div className="join-box"><div className="empty-state"><h2>Este enlace no está disponible</h2><p>{error}</p></div></div>:
   <main className="public-customer-detail customer-card-detail-panel">
    <header className="customer-card-detail-header"><h1>Tu tarjeta</h1><div className="customer-card-header-actions"><ShareBusinessButton slug={business.slug} name={business.name}/></div></header>
    <div className="customer-card-detail-body">
     <div className="public-card-primary">
    <div className="loyally-modal-card-preview merchant-card-detail">
     <MerchantCard business={cardBusiness||business} program={program} milestones={milestones} balance={isBusinessAccount?0:existingBalance}/>
    </div>
     {chainCount>0&&<p className="muted">Tarjeta compartida · válida en {chainCount+1} establecimientos del programa de {cardBusiness?.name||business.name}.</p>}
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
     <CustomerStampRewards program={program} rules={milestones}/>
     <CustomerRewardsSection/>
     </div>
     <div className="public-card-secondary">
     <CustomerBusinessInfo key={business.id} business={business} program={program} publicLocations={locations} hasCard={!isBusinessAccount&&joined}/>
     {!isBusinessAccount&&<section className="public-profile-share" aria-label="Compartir ficha pública"><ExpandableQr value={publicJoinUrl(params.slug)} title={business.name} heading="COMPARTIR FICHA" hint="Compartir ficha pública" help="Escanea este código para abrir la ficha pública del negocio."/></section>}
     </div>
    </div>
   </main>
  }
 </div>;
}
