"use client";
import {CustomerBusinessInfo} from "@/components/CustomerBusinessInfo";
import {CardRewardRules,CardPromotions} from "@/components/CardRewardSections";
import {ExpandableQr} from "@/components/ScanCodeDialog";
import {growth} from "@/lib/client/growth";
import {KreyviLoading} from "@/components/KreyviLoading";
import {useEffect,useState,useRef} from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import {useParams,useRouter} from "next/navigation";
import {ArrowUpRight,Check,ArrowLeft,QrCode} from "lucide-react";
import {Brand} from "@/components/Brand";
import {MerchantCard} from "@/components/StampCard";
import {publicJoinUrl} from "@/lib/public-url";
import type {MilestoneRule} from "@/lib/milestones";
import type {Business,Location,Program} from "@/lib/types";
import {db,configured} from "@/lib/supabase";
import {cacheCardDisplay} from "@/lib/client/offline";
type PublicProgram=Pick<Program,"type"|"reward_label"|"reward_cost"|"cashback_bps"|"points_per_euro">;
type Offer={business_id:string;business_name:string;description:string|null;accent_color:string;reward_label:string;program_type:Program["type"];reward_cost:number;cashback_bps:number;points_per_euro:number;category:string|null;logo_url:string|null;card_text:string|null;card_text_color:string;stamp_color:string;stamp_icon:string;public_listing:boolean;locations_json:Location[]};
export default function JoinPage(){
 const params=useParams<{slug:string}>(),router=useRouter();
 const [offer,setOffer]=useState<Offer|null>(null),[business,setBusiness]=useState<Business|null>(null);
 const [milestones,setMilestones]=useState<MilestoneRule[]>([]);
 const [program,setProgram]=useState<PublicProgram|null>(null);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [membershipId,setMembershipId]=useState(""),[existingHidden,setExistingHidden]=useState(false),[existingBalance,setExistingBalance]=useState(0);
 const [signed,setSigned]=useState(false),[isBusinessAccount,setIsBusinessAccount]=useState(false),[joined,setJoined]=useState(false),[success,setSuccess]=useState(false),[preview,setPreview]=useState(false);
 useEffect(()=>{setPreview(new URLSearchParams(window.location.search).get("preview")==="1")},[]);
 useEffect(()=>{let alive=true;async function load(){
  if(!configured()){setError("No se ha podido conectar con KREYVI.");setLoading(false);return}
  const [o,u,assets,rewards]=await Promise.all([db().rpc("public_business_details",{p_slug:params.slug}),db().auth.getUser(),db().rpc("public_business_card_assets",{p_slug:params.slug}),db().rpc("public_stamp_milestones",{p_slug:params.slug})]);
  if(!alive)return;
  setSigned(!!u.data.user);setMilestones((rewards.data||[]) as MilestoneRule[]);
  if(o.error||!o.data?.length){setError("No hemos encontrado un programa disponible con este enlace.");setLoading(false);return}
  const found=o.data[0] as Offer;setOffer(found);
  setBusiness({
   id:found.business_id,name:found.business_name,slug:params.slug,description:found.description,
   category:found.category,accent_color:found.accent_color,logo_url:found.logo_url,
   card_text:found.card_text,card_text_color:found.card_text_color,stamp_color:found.stamp_color,
   stamp_icon:found.stamp_icon,stamp_image_url:assets.data?.[0]?.stamp_image_url||null,card_background:assets.data?.[0]?.card_background||null,card_logo_scale:assets.data?.[0]?.card_logo_scale??100,card_logo_x:assets.data?.[0]?.card_logo_x??0,card_logo_y:assets.data?.[0]?.card_logo_y??0,
   public_listing:found.public_listing,active:true
  });
  setProgram({type:found.program_type,reward_label:found.reward_label,reward_cost:found.reward_cost,cashback_bps:found.cashback_bps,points_per_euro:found.points_per_euro});
  if(u.data.user){
   const [m,roles,admin]=await Promise.all([
    db().from("loyalty_memberships").select("id,customer_hidden,balance").eq("business_id",found.business_id).eq("customer_id",u.data.user.id).maybeSingle(),
    db().from("business_members").select("id").eq("user_id",u.data.user.id).eq("active",true).limit(1),
    db().from("platform_admins").select("user_id").eq("user_id",u.data.user.id).maybeSingle()
   ]);
   if(alive){setJoined(!!m.data&&!m.data.customer_hidden);setMembershipId(m.data?.id||"");setExistingHidden(!!m.data?.customer_hidden);setExistingBalance(Number(m.data?.balance||0));setIsBusinessAccount(!!admin.data||!!roles.data?.length);}
  }
  if(alive)setLoading(false);
 }load();return()=>{alive=false}},[params.slug]);
 async function join(){
  if(!offer||busy||preview)return;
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
  if(loading||!offer||!signed||isBusinessAccount||preview||joined||busy||autoJoinAttempted.current)return;
  if(new URLSearchParams(window.location.search).get("alta")!=="1")return;
  // A scanned URL alone must never create a membership. The prior explicit click is required.
  if(window.localStorage.getItem("lp_pending_join")!==offer.business_id)return;
  autoJoinAttempted.current=true;
  window.localStorage.removeItem("lp_pending_join");
  void join();
 },[loading,offer,signed,isBusinessAccount,preview,joined,busy]);
 const readOnly=preview||isBusinessAccount;
 return <div className="join-page join-page-rich join-customer-ficha">
  <div className="join-top"><Brand/>{!readOnly&&<Link href="/app/descubrir" className="text-link"><ArrowLeft size={16}/> Explorar negocios</Link>}</div>
  {loading?<div className="join-box"><KreyviLoading compact label="Cargando tarjeta"/></div>:!offer||!business||!program?<div className="join-box"><div className="empty-state"><h2>Este enlace no está disponible</h2><p>{error}</p></div></div>:
   <main className="join-ficha-main" aria-label={"Tarjeta de "+business.name}>
    <div className="join-ficha-heading"><h1>Tu tarjeta</h1></div>
    <div className="loyally-modal-card-preview merchant-card-detail"><MerchantCard business={business} program={program} milestones={milestones} balance={readOnly?0:existingBalance}/></div>
    <div className="customer-card-detail-body">
     {readOnly?<section className="customer-card-qr-section join-ficha-preview-qr"><div className="join-preview-qr" aria-label="Vista previa del QR personal; no es un código canjeable"><QrCode size={76}/></div><span className="qr-enlarge-hint">QR personal del cliente</span></section>:
      <section className="customer-card-qr-section join-ficha-actions" aria-label="Conseguir mi tarjeta">
      {success||joined?<Link href={"/app"+(membershipId?"?card="+encodeURIComponent(membershipId):"")} className="button button-dark button-full"><Check size={18}/> Abrir mi tarjeta <ArrowUpRight size={16}/></Link>:<>
       {error&&<div className="alert error" role="alert">{error}</div>}
       <button disabled={busy} onClick={()=>void join()} className="button button-dark button-full">{busy?"Preparando tu tarjeta...":existingHidden?"Recuperar tarjeta":signed?"Añadir tarjeta":"Conseguir mi tarjeta gratis"} <ArrowUpRight size={17}/></button>
       {!existingHidden&&<p className="join-ficha-consent">Puedes recibir promociones y avisos del negocio. Puedes desactivarlos en Ajustes.</p>}
      </>}
      <ExpandableQr value={publicJoinUrl(params.slug)} title={business.name} hint="Compartir acceso a la tarjeta" heading="ACCEDER A LA TARJETA"/>
      </section>}
     <CardRewardRules program={program} rules={milestones}/>
     <CardPromotions/>
     <CustomerBusinessInfo key={business.id} business={business} program={program} hasCard={!readOnly&&joined}/>
     {readOnly&&<section className="customer-card-visits"><h3>Historial de movimientos</h3><p className="muted">Aún no hay movimientos.</p></section>}
    </div>
   </main>}
 </div>;
}
