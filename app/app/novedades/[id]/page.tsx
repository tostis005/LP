"use client";
import {useCallback,useEffect,useState} from "react";
import Link from "next/link";
import {parseAction,type ActionLink} from "@/lib/action-links";
import {ArrowLeft,CalendarDays,Gift,ExternalLink} from "lucide-react";
import {usePathname} from "next/navigation";
import {AppFrame} from "@/components/AppFrame";
import {GrowthCustomer} from "@/components/GrowthCampaigns";
import {offerImageUrl} from "@/lib/offer-images";
type Offer={id:string;business_id:string;business_name:string;business_slug?:string;membership_id?:string;growth_managed?:boolean;title:string;preview:string;details:string;terms:string;
 action_link?:ActionLink|null;image_url:string|null;kind:"offer"|"news"|"notice";valid_from:string|null;valid_until:string|null;received_at:string;seen_at:string|null};
export default function OfferDetailPage(){
 const pathname=usePathname(),id=pathname.split("/").filter(Boolean).at(-1)||"";
 const [offer,setOffer]=useState<Offer|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{
   const r=await fetch("/api/local/offers?id="+encodeURIComponent(id),{cache:"no-store",credentials:"same-origin"});
   const v=await r.json() as {offer?:Offer;error?:string};
   if(!r.ok||!v.offer)throw new Error(v.error||"La oferta no está disponible.");
   setOffer(v.offer);
   await fetch("/api/local/offers",{method:"POST",credentials:"same-origin",
    headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"read",offer_id:id})}).then(()=>window.dispatchEvent(new Event("kreyv:inbox-read"))).catch(()=>{});
  }catch(e){setError((e as Error).message)}finally{setLoading(false)}
 },[id]);
 useEffect(()=>{void load()},[load]);
 let action:ActionLink|null=null;try{action=parseAction(offer?.action_link)}catch{}
 const expired=!!offer?.valid_until&&offer.valid_until<new Date().toISOString().slice(0,10);
 return <AppFrame area="customer" title="Detalle del aviso" subtitle="Toda la información en un mismo lugar.">
  {()=> <div className="kreyv-offer-detail">
   <Link className="button button-outline button-sm" href="/app/novedades"><ArrowLeft size={16}/> Volver a Avisos</Link>
   {loading&&<div className="soft-panel">Cargando oferta...</div>}
   {error&&<div className="alert error" role="alert">{error}</div>}
   {offer&&<article className="panel-card">
    {offer.image_url&&<img src={offerImageUrl(offer.image_url,960)} alt="" className="kreyv-offer-hero" decoding="async"/>}
    <span className="page-eyebrow">{offer.business_name}</span>
    <h2>{offer.title}</h2><p className="kreyv-offer-lead">{offer.preview}</p>
    {offer.kind==="offer"&&offer.valid_from&&<p className="kreyv-offer-validity">Disponible desde {new Date(offer.valid_from+"T12:00:00").toLocaleDateString("es-ES")}</p>}
    {offer.valid_until&&<div className="kreyv-offer-validity"><CalendarDays size={17}/>
     {expired?"Esta oferta ha caducado":"Válida hasta el "+new Date(offer.valid_until+"T12:00:00").toLocaleDateString("es-ES")}</div>}
    <h3>{offer.kind==="offer"?"Detalle de la promoción":offer.kind==="news"?"La novedad":"Información"}</h3><p className="kreyv-offer-copy">{offer.details}</p>
    {action&&<a className="button button-dark" href={action.url} target="_blank" rel="noopener noreferrer">{action.label} <ExternalLink size={17}/></a>}
    {offer.terms&&<><h3>Condiciones</h3><p className="kreyv-offer-copy">{offer.terms}</p></>}
    {offer.growth_managed&&offer.membership_id&&offer.business_slug&&<GrowthCustomer membership={offer.membership_id} slug={offer.business_slug} offerId={offer.id}/>}
    <Link className="button button-dark" href={offer.growth_managed&&offer.membership_id?"/app?card="+encodeURIComponent(offer.membership_id):"/app"}><Gift size={17}/> Ver mis tarjetas</Link>
   </article>}
  </div>}
 </AppFrame>;
}
