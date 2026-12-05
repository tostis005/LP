"use client";
import {RichMessageEditor} from "@/components/RichMessageEditor";
import {CampaignMonthlyBudget} from "@/components/CampaignMonthlyBudget";
import {CampaignAudienceBuilder} from "@/components/CampaignAudienceBuilder";
import {emptyAudience,audienceTotal,type AudienceConfig,type AudiencePrice} from "@/lib/campaign-audience";
import {CampaignIncentiveEditor,defaultIncentive,incentivePayload,type Incentive} from "@/components/CampaignIncentiveEditor";
import {useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {offerImageUrl} from "@/lib/offer-images";
import {ArrowUpRight,BellRing,Check,ChevronDown,ImagePlus,Mail,Plus,RefreshCcw,Trash2,Users} from "lucide-react";
import {db} from "@/lib/supabase";
type Channel="email"|"whatsapp"|"push";
type Kind="offer"|"notice";
type StoredKind=Kind|"news";
const contentKinds=[["notice","Aviso o novedad"],["offer","Oferta o promoción"],["coupon","Premio garantizado"],["wheel","Ruleta"],["scratch","Rasca y gana"],["surprise","Caja sorpresa"],["review","Solicitar reseña"],["follow","Seguir en redes"]] as const;
type ContentKind=typeof contentKinds[number][0];
const kindLabels:Record<StoredKind,string>={offer:"Oferta",news:"Aviso",notice:"Aviso"};
type Rate={recipients:number;unit_price_cents:number|null;total_cents:number|null;currency:string;enabled:boolean};
type Price=AudiencePrice;
type Campaign={id:string;channel:Channel;status:string;recipient_count:number;sent_count:number;failed_count:number};
type Offer={id:string;title:string;preview:string;image_url:string|null;kind:StoredKind;valid_from:string|null;valid_until:string|null;
 created_at:string;details?:string;terms?:string;delivered?:number;growth_kind?:string|null;incentive?:(Incentive&{has_history?:boolean;legacy_link?:boolean})|null;campaigns:Campaign[];confirmed_cents:number|string;confirmed_currency:string|null;
 charged_channels:number};
type SendState={campaigns:Campaign[];confirmed:boolean;total_cents:number;currency:string};
const channels:[Channel,string][]=[["email","Correo electrónico"],["whatsapp","WhatsApp"],["push","Notificación push"]];
function money(cents:number,currency:string){
 return new Intl.NumberFormat("es-MX",{style:"currency",currency:currency||"MXN"}).format(cents/100);
}
async function request(path:string,init?:RequestInit){
 const response=await fetch(path,{credentials:"same-origin",cache:"no-store",...init});
 const result=await response.json() as {error?:string;[key:string]:unknown};
 if(!response.ok||result.error)throw new Error(result.error||"No se pudo completar la operación.");
 return result;
}
function post(path:string,body:object){
 return request(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
}
function readyPrice(rate?:Rate){return !!rate?.enabled&&rate.unit_price_cents!==null&&rate.total_cents!==null&&rate.recipients>0;}
function isPending(c:Campaign){return c.status==="queued"||c.status==="sending";}
function CampaignSection({step,title,description,children}:{step:string;title:string;description:string;children:ReactNode}){
 return <details className="kreyv-campaign-section" open>
  <summary className="kreyv-editor-section"><span className="kreyv-editor-step">{step}</span><span className="kreyv-section-copy"><strong>{title}</strong><span>{description}</span></span><ChevronDown className="kreyv-section-chevron" size={20} aria-hidden="true"/></summary>
  <div className="kreyv-section-body">{children}</div>
 </details>;
}
export function BusinessOffersPanel({businessId,programType,onCreated,onCampaignsLoaded,showEditor,onEditorChange}:{
 businessId:string;programType?:string;onCreated:()=>void;onCampaignsLoaded:(ids:string[],count:number)=>void;showEditor:boolean;onEditorChange:(open:boolean)=>void;
}){
 const [incentive,setIncentive]=useState<Incentive|null>(null);
 const [offers,setOffers]=useState<Offer[]>([]),[detailId,setDetailId]=useState<string|null>(null);
 const [inlineUploading,setInlineUploading]=useState(false);
 const [title,setTitle]=useState(""),[preview,setPreview]=useState(""),[details,setDetails]=useState("");
 const [contentKind,setContentKind]=useState<ContentKind>("offer");
 const [kind,setKind]=useState<Kind>("offer"),[terms,setTerms]=useState(""),[validFrom,setValidFrom]=useState(""),[validUntil,setValidUntil]=useState("");
 const [selected,setSelected]=useState<Channel[]>([]);
 const [pricing,setPricing]=useState<Price|null>(null),[priceLoading,setPriceLoading]=useState(true);
 const [campaignLocations,setCampaignLocations]=useState<{id:string;name:string}[]>([]);
 useEffect(()=>{let live=true;setCampaignLocations([]);db().rpc("campaign_shared_locations",{p_business:businessId}).then(r=>{if(live&&!r.error)setCampaignLocations(r.data||[])});return()=>{live=false}},[businessId]);
 const [audience,setAudience]=useState<AudienceConfig>(emptyAudience),[pricingKey,setPricingKey]=useState(""),[priceError,setPriceError]=useState("");
 const quoteVersion=useRef(0),detailVersion=useRef(0);
 const detail=offers.find(o=>o.id===detailId);
 const creating=showEditor;
 const legacyLink=!!detail&&!!detail.incentive?.legacy_link&&(detail.growth_kind==="follow"||detail.growth_kind==="review");
 const locked=!!detail&&(Number(detail.charged_channels||0)>0||(!legacyLink&&(Number(detail.delivered||0)>0||!!detail.incentive?.has_history))||detail.campaigns.some(c=>c.status!=="draft"));
 const pending=!!detail?.campaigns.some(isPending);
 const audienceKey=JSON.stringify(audience),quoteCurrent=pricingKey===audienceKey&&!priceLoading&&!priceError;
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [deletingId,setDeletingId]=useState<string|null>(null);
 const [savedImage,setSavedImage]=useState<string|null>(null),[detailLoading,setDetailLoading]=useState(false);
 const imageRef=useRef<HTMLInputElement>(null);
 const refresh=useCallback(async()=>{
  const r=await request("/api/local/offers?business="+encodeURIComponent(businessId));
  const next=(r.offers||[]) as Offer[];setOffers(next);
  onCampaignsLoaded([...next.flatMap(o=>(o.campaigns||[]).map(c=>c.id)),...((r.hiddenCampaignIds||[]) as string[])],next.length);
  return next;
 },[businessId,onCampaignsLoaded]);
 const loadPricing=useCallback(async(config:AudienceConfig|null,offerId?:string,publish=true)=>{
  const version=publish?++quoteVersion.current:0;
  if(publish){setPriceLoading(true);setPriceError("");}
  try{
   const query=new URLSearchParams({business:businessId});
   if(offerId)query.set("offer_id",offerId);else if(config)query.set("audience",JSON.stringify(config));
   const next=await request("/api/local/offers/pricing?"+query) as unknown as Price;
   if(publish&&version===quoteVersion.current){setPricing(next);setPricingKey(JSON.stringify(config||emptyAudience()));}
   return next;
  }catch(e){if(publish&&version===quoteVersion.current){setPriceError((e as Error).message);setPricing(null);}throw e;}
  finally{if(publish&&version===quoteVersion.current)setPriceLoading(false);}
 },[businessId]);
 useEffect(()=>{
  let alive=true;setOffers([]);setDetailId(null);onEditorChange(false);setError("");setPricing(null);setAudience(emptyAudience());setPricingKey("");
  void Promise.all([refresh(),loadPricing(emptyAudience())]).then(([,p])=>{
   if(alive){
    const available=channels.filter(([ch])=>p.channels[ch].enabled);
    const initial=(available.find(([ch])=>p.channels[ch].recipients>0)||available[0])?.[0];
    const next:Channel[]=initial?[initial]:[];
    setSelected(next);setAudience({...emptyAudience(),channels:next});
   }
  }).catch(e=>{if(alive)setError((e as Error).message)});
  return()=>{alive=false;quoteVersion.current++;detailVersion.current++;};
 },[refresh,loadPricing,onEditorChange]);
 useEffect(()=>{
  if(!creating||detailLoading||locked)return;
  setPriceLoading(true);setPriceError("");quoteVersion.current++;
  const timer=window.setTimeout(()=>void loadPricing(JSON.parse(audienceKey)).catch(()=>{}),280);
  return()=>{window.clearTimeout(timer);quoteVersion.current++;};
 },[audienceKey,creating,detailLoading,locked,loadPricing]);
 function toggle(channel:Channel){
  const next=selected.includes(channel)?selected.filter(c=>c!==channel):[...selected,channel];
  setSelected(next);setAudience(old=>({...old,channels:next}));
 }
 const selectedTotal=useMemo(()=>selected.reduce((sum,ch)=>sum+Number(pricing?.channels[ch]?.total_cents||0),0),[selected,pricing]);
 const currency=pricing?.currency||"MXN";
 const overBudget=audience.budget_cents!==null&&selectedTotal>audience.budget_cents;
 const overMonthly=pricing?.monthly_budget?.remaining_cents!=null&&selectedTotal>pricing.monthly_budget.remaining_cents;
 function totalFor(chs:Channel[],price:Price){
  if(!chs.length||chs.some(ch=>!readyPrice(price.channels[ch])))throw new Error("Selecciona canales disponibles con destinatarios.");
  const codes=new Set(chs.map(ch=>price.channels[ch].currency));
  if(codes.size!==1)throw new Error("Los canales deben utilizar la misma moneda.");
  const total=audienceTotal(price,chs);if(price.config.budget_cents!==null&&total>price.config.budget_cents)throw new Error("La audiencia supera el presupuesto máximo. Ajusta las reglas o los canales.");if(price.monthly_budget?.remaining_cents!=null&&total>price.monthly_budget.remaining_cents)throw new Error("La campaña supera el presupuesto mensual disponible.");return total;
 }
 async function deliver(offerId:string,campaignsToSend:Campaign[]){
  // Enviar lotes acotados: se puede reanudar sin confirmar ni facturar una segunda vez.
  let pending=false;
  for(const campaign of campaignsToSend){
   if(!isPending(campaign))continue;
   let current=campaign;
   for(let n=0;n<100;n++){
    if(!isPending(current))break;
    await post(campaign.channel==="push"?"/api/local/push/send":"/api/local/marketing/send",{campaign_id:campaign.id});
    const status=await request("/api/local/offers/send?offer_id="+encodeURIComponent(offerId)) as unknown as SendState;
    current=status.campaigns.find(c=>c.id===campaign.id)||current;
   }
   if(isPending(current))pending=true;
  }
  const final=await request("/api/local/offers/send?offer_id="+encodeURIComponent(offerId)) as unknown as SendState;
  // The server and worker may have sent deliveries before the browser began.
  const sent=final.campaigns.reduce((total,c)=>total+Number(c.sent_count||0),0);
  const failed=final.campaigns.reduce((total,c)=>total+Number(c.failed_count||0),0);
  const push=final.campaigns.find(c=>c.channel==="push");
  const pushProblems=push&&Number(push.failed_count)>0;
  if(push&&Number(push.recipient_count)===0){
   setError("No había destinatarios push con una tarjeta, consentimiento comercial y una suscripción activa para esta campaña. El envío de prueba del móvil no confirma el consentimiento comercial.");
  }else if(pushProblems&&Number(push.sent_count)===0){
   setError("La campaña se ha procesado, pero el proveedor no ha aceptado ninguna notificación push. Los clientes deben comprobar o reparar sus suscripciones en Ajustes.");
  }else{
   setNotice("Campaña procesada: "+sent+" mensajes aceptados por los proveedores, "+failed+" rechazados."+
    (pending?" Quedan envíos pendientes; el servidor continuará los envíos recientes y también puedes reanudarlos desde la campaña.":"")+
    (pushProblems?" Algunas notificaciones push fueron rechazadas.":"")+
    " La aceptación del proveedor no garantiza que Android haya mostrado el aviso.");
  }
  await refresh();
 }
 function resetContent(){setTitle("");setPreview("");setDetails("");setTerms("");setValidFrom("");setValidUntil("");setKind("offer");setContentKind("offer");setIncentive(null);setSavedImage(null);setAudience({...emptyAudience(),channels:selected});if(imageRef.current)imageRef.current.value="";}
 function closeDetail(){detailVersion.current++;setDetailLoading(false);setPriceLoading(false);setDetailId(null);resetContent();setError("");setNotice("");onEditorChange(false);}
 async function openDetail(offer:Offer){
  const version=++detailVersion.current;setDetailId(offer.id);setError("");setNotice("");setDetailLoading(true);
  setTitle(offer.title);setPreview(offer.campaigns.length?offer.preview:offer.incentive?.action_message?.slice(0,120)||offer.preview);setDetails(offer.campaigns.length?offer.details||offer.preview:offer.incentive?.action_message||offer.details||offer.preview);setTerms(offer.terms||"");setValidFrom(offer.valid_from||"");setValidUntil(offer.valid_until||"");setSavedImage(offer.image_url);
  const k=(offer.growth_kind|| (offer.kind==="offer"?"offer":"notice")) as ContentKind;
  setContentKind(k);setKind(k==="notice"||k==="review"||k==="follow"?"notice":"offer");setIncentive(offer.incentive?{...defaultIncentive(offer.incentive.kind),...offer.incentive}:null);
  onEditorChange(true);
  try{const price=await loadPricing(null,offer.id,false);if(version!==detailVersion.current)return;const chs=offer.campaigns.length?offer.campaigns.map(c=>c.channel):price.config.channels?.length?price.config.channels:selected;const config={...price.config,channels:chs};setSelected(chs);setAudience(config);setPricing(price);setPricingKey(JSON.stringify(config));}
  catch(e){if(version===detailVersion.current){setError((e as Error).message);setPricing(null);}}finally{if(version===detailVersion.current){setDetailLoading(false);setPriceLoading(false);}}
 }
 async function removeDraft(offer:Offer){
  if(busy||inlineUploading||offer.campaigns.some(isPending))return;
  const hasHistory=Number(offer.charged_channels||0)>0||Number(offer.delivered||0)>0||!!offer.incentive?.has_history||offer.campaigns.some(c=>c.status!=="draft");
  if(!window.confirm(hasHistory?"¿Eliminar «"+offer.title+"» de la lista? Los mensajes enviados, premios emitidos y cargos se conservan.":"¿Eliminar el borrador «"+offer.title+"»? No se enviará ningún mensaje."))return;
  setBusy(true);setDeletingId(offer.id);setError("");setNotice("");
  try{
   await post("/api/local/offers",{action:"archive_campaign",business_id:businessId,offer_id:offer.id});
   setOffers(current=>current.filter(o=>o.id!==offer.id));
   if(detailId===offer.id)closeDetail();
   setNotice("Campaña eliminada.");
   try{await refresh();}catch{setError("La campaña se ha eliminado, pero no se ha podido actualizar el listado.");}
   onCreated();
  }catch(e){setError((e as Error).message)}finally{setBusy(false);setDeletingId(null)}
 }
 async function sendOffer(offer:Offer){
  setBusy(true);setError("");setNotice("");
  try{
   const chs=(offer.campaigns||[]).map(c=>c.channel);
   if(!chs.length){
    const fresh=await loadPricing(null,offer.id,false);const amount=totalFor(selected,fresh);
    if(!window.confirm("¿Enviar "+offer.title+" por los canales seleccionados?\n\nPRECIO TOTAL DE LA CAMPAÑA: "+money(amount,fresh.channels[selected[0]].currency)))return;
    const prepared=await post("/api/local/offers",{action:"send_existing",business_id:businessId,offer_id:offer.id,channels:selected,expected_total_cents:amount,audience:fresh.config,audience_hash:fresh.hash}) as unknown as {id:string;campaigns:Campaign[]};
    await deliver(prepared.id,prepared.campaigns);return;
   }
   let state:SendState;
   if(Number(offer.charged_channels||0)===0){
    const fresh=await loadPricing(null,offer.id,false);
    const amount=totalFor(chs,fresh);
    const details=chs.map(ch=>{
     const r=fresh.channels[ch];
     return channels.find(x=>x[0]===ch)?.[1]+": "+r.recipients+" × "+money(Number(r.unit_price_cents),r.currency)+" = "+money(Number(r.total_cents),r.currency);
    });
    const message="¿Confirmar y enviar esta campaña?\n\n"+details.join("\n")+
     "\n\nPRECIO TOTAL DE LA CAMPAÑA: "+money(amount,fresh.channels[chs[0]].currency);
    if(!window.confirm(message))return;
    state=await post("/api/local/offers/send",{action:"confirm",offer_id:offer.id,expected_total_cents:amount,audience_hash:fresh.hash}) as unknown as SendState;
   }else{
    state=await post("/api/local/offers/send",{action:"resume",offer_id:offer.id}) as unknown as SendState;
   }
   await deliver(offer.id,state.campaigns);
  }catch(e){setError((e as Error).message);await refresh().catch(()=>{});}
  finally{setBusy(false)}
 }
 async function create(e:React.FormEvent){
  e.preventDefault();setError("");setNotice("");
  if(busy||inlineUploading||locked||detailLoading)return;
  const saveOnly=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="save";
  if(!selected.length){setError("Selecciona al menos un canal.");return;}
  if(!saveOnly&&(!pricing||!quoteCurrent)){setError("El cálculo de destinatarios debe completarse antes de enviar.");return;}
  setBusy(true);
  try{
   // Actualiza destinatarios, tarifas y presupuesto antes de pedir la confirmación.
   // Los borradores existentes se vuelven a consultar en sendOffer después de guardarlos.
   const fresh=saveOnly||detailId?null:await loadPricing(audience);
   const amount=fresh?totalFor(selected,fresh):0;
   if(fresh){
    const breakdown=selected.map(ch=>{
     const r=fresh.channels[ch];
     return channels.find(x=>x[0]===ch)?.[1]+": "+r.recipients+" × "+
      money(Number(r.unit_price_cents),r.currency)+" = "+money(Number(r.total_cents),r.currency);
    });
    if(!window.confirm("¿Enviar esta campaña ahora?\n\n"+breakdown.join("\n")+
     "\n\nPRECIO TOTAL DE LA CAMPAÑA: "+money(amount,fresh.channels[selected[0]].currency)))return;
   }
   let image=savedImage||"";
   const photo=imageRef.current?.files?.[0];
   if(photo){
    if(photo.size>5*1024*1024||!["image/png","image/jpeg","image/webp"].includes(photo.type))
     throw new Error("La imagen debe ser JPG, PNG o WEBP, de hasta 5 MB.");
    const ext=photo.type==="image/png"?"png":photo.type==="image/webp"?"webp":"jpg";
    const key=businessId+"/oferta-"+crypto.randomUUID()+"."+ext;
    const uploaded=await db().storage.from("business-assets").upload(key,photo,{contentType:photo.type});
    if(uploaded.error)throw uploaded.error;
    image=new URL(db().storage.from("business-assets").getPublicUrl(uploaded.data?.path||key).data.publicUrl).pathname;
   }
   // Alta y confirmación del precio en una transacción: no requiere pulsar enviar otra vez.
   const created=await post("/api/local/offers",{
    action:detailId?"edit":saveOnly?"create":"create_send",offer_id:detailId||undefined,business_id:businessId,title:title.trim(),preview:preview.trim(),
    details:details.trim(),terms:kind==="offer"?terms.trim():"",kind,
    valid_from:kind==="offer"?validFrom||null:null,
    valid_until:kind==="offer"?validUntil||null:null,
    image_url:image||null,channels:selected,audience,expected_total_cents:fresh?amount:undefined,audience_hash:fresh?.hash,incentive:incentivePayload(incentive)
   }) as {id?:string;campaigns?:Campaign[]};
   if(!created.id||(!detailId&&!saveOnly&&!created.campaigns))throw new Error("No se pudo guardar o iniciar el envío.");
   if(detailId){setSavedImage(image||null);if(imageRef.current)imageRef.current.value="";const updated=(await refresh()).find(o=>o.id===detailId);if(!updated)throw new Error("No se pudo recuperar la campaña guardada.");if(!saveOnly){await sendOffer(updated);}else{setNotice("Cambios guardados.");}onCreated();return;}
   setSavedImage(null);setIncentive(null);setTitle("");setPreview("");setDetails("");setTerms("");setValidFrom("");setValidUntil("");setKind("offer");setContentKind("offer");
   if(imageRef.current)imageRef.current.value="";
   onEditorChange(false);setAudience({...emptyAudience(),channels:selected});
   onCreated();
   if(saveOnly){setNotice("Campaña y audiencia guardadas. Todavía no se ha enviado ni cobrado nada.");await refresh();}else if(created.campaigns)await deliver(created.id,created.campaigns);
  }catch(e){setError((e as Error).message);await refresh().catch(()=>{});}
  finally{setBusy(false)}
 }
 return <section className="panel-card kreyv-offers-panel">
  {detailId?<div className="campaign-page-header"><div><button type="button" className="campaign-editor-back" disabled={busy} onClick={closeDetail}>← Todas las campañas</button><h2>{locked?"Detalle de campaña":"Editar campaña"}</h2><p>{locked?"Historial del envío y contenido original.":"Edita los datos de esta campaña."}</p></div></div>:creating?<div className="campaign-page-header"><div><button type="button" className="campaign-editor-back" disabled={busy} onClick={closeDetail}>← Todas las campañas</button><h2>Nueva campaña</h2><p>Selecciona el tipo, el mensaje y los clientes de este establecimiento.</p></div></div>:<>
  <div className="content-heading"><div><h3>Campañas puntuales</h3>
   <p>Crea un mensaje y elige cómo lo reciben tus clientes.</p></div>
   <button type="button" className="button button-dark button-sm" disabled={busy||priceLoading} onClick={()=>{resetContent();onEditorChange(true);setError("");setNotice("");}}>
    Crear campaña <Plus size={16}/></button>
  </div>
  <CampaignMonthlyBudget business={businessId} refreshKey={offers.map(o=>o.confirmed_cents).join(",")} onChanged={()=>void loadPricing(audience).catch(()=>{})}/>
  </>}
  {creating&&<form className="form-stack kreyv-offer-editor kreyv-campaign-form" onSubmit={create} onInvalidCapture={e=>{if(e.target instanceof HTMLElement)e.target.closest("details.kreyv-campaign-section")?.setAttribute("open","");}}>
   {legacyLink&&!locked&&<p className="muted">Invitación existente: conserva su historial. Puedes cambiar el enlace, mensaje y canales de envío.</p>}
   {locked&&<p className="muted">Esta campaña ya tiene actividad registrada. Puedes consultarla o eliminarla sin modificar el historial de envíos, premios ni facturación.</p>}
   {detailLoading&&<p role="status">Cargando campaña…</p>}
   <fieldset className="kreyv-campaign-fields" disabled={busy||inlineUploading||locked||detailLoading}>
   <CampaignSection step="01" title="¿Qué quieres comunicar?" description="Define el tipo de campaña, su mensaje y la imagen.">
   <label>Tipo de campaña
    <select className="kreyv-campaign-kind" disabled={legacyLink} value={contentKind} onChange={e=>{const k=e.target.value as ContentKind;setContentKind(k);setKind(k==="notice"||k==="review"||k==="follow"?"notice":"offer");const next=k==="notice"||k==="offer"?null:defaultIncentive(k);setIncentive(next);if(next?.action_message){setTitle(contentKinds.find(x=>x[0]===k)?.[1]||"");setPreview(next.action_message.slice(0,120));setDetails(next.action_message)}}}>{contentKinds.map(([k,label])=><option key={k} value={k}>{label}</option>)}</select>
   </label>
   <label>Título <small>({title.length}/50)</small>
    <input required minLength={3} maxLength={50} value={title} onChange={e=>setTitle(e.target.value)}
     placeholder="¡2x1 en cafés este viernes!"/></label>
   <label>Texto breve de la notificación <small>({preview.length}/120)</small>
    <textarea required minLength={3} maxLength={120} rows={2} value={preview} onChange={e=>setPreview(e.target.value)}
     placeholder="Ven con un amigo y disfruta de la promoción."/></label>
   <div className="form-stack"><strong>Contenido completo</strong>
    <RichMessageEditor channel="campaign" businessId={businessId} onUploadingChange={setInlineUploading} maxLength={6000} disabled={busy||locked||detailLoading} value={details} onChange={setDetails} placeholder="Explica la oferta para que los clientes puedan consultarla dentro de KREYVI."/></div>
   {incentive&&<CampaignIncentiveEditor fixedKind allowDaily programType={programType} value={incentive} onChange={setIncentive} disabled={busy}/>}
   {savedImage&&<div className="kreyv-existing-image"><img src={offerImageUrl(savedImage,480)} alt="Imagen de la campaña"/>{!locked&&<button type="button" className="button button-outline button-sm" onClick={()=>{setSavedImage(null);if(imageRef.current)imageRef.current.value=""}}>Quitar imagen</button>}</div>}
   <label className="file-input"><ImagePlus size={18}/> Imagen de la campaña (opcional)
    <input ref={imageRef} type="file" accept="image/png,image/jpeg,image/webp"/></label>
   </CampaignSection>
   <CampaignSection step="02" title="Vigencia de la promoción" description="Indica las fechas y condiciones de la oferta.">
   {kind==="offer"?<>
    <div className="kreyv-campaign-dates">
     <label>Fecha de inicio<input type="date" value={validFrom} onChange={e=>setValidFrom(e.target.value)}/></label>
     <label>Fecha de fin<input type="date" min={validFrom||new Date().toISOString().slice(0,10)} value={validUntil} onChange={e=>setValidUntil(e.target.value)}/></label>
    </div>
    <label>Condiciones (opcional)<textarea maxLength={1500} rows={3} value={terms}
     onChange={e=>setTerms(e.target.value)} placeholder="Por ejemplo, no acumulable con otras promociones."/></label>
   </>:<p className="muted">Este tipo de campaña no necesita fechas de vigencia. El mensaje se envía al confirmar.</p>}
   </CampaignSection>
   <CampaignSection step="03" title="Audiencia" description="Elige los clientes de este negocio que quieres alcanzar.">
   {locked?<p className="muted">Destinatarios registrados: {detail?.campaigns.map(c=>channels.find(x=>x[0]===c.channel)?.[1]+": "+c.recipient_count).join(" · ")||"Sin envíos registrados"}.</p>:<CampaignAudienceBuilder locations={campaignLocations} key={detailId||"new"} value={audience} onChange={setAudience} price={quoteCurrent?pricing:null} loading={!quoteCurrent&&!priceError} error={priceError} selected={selected} programType={programType} disabled={busy||detailLoading}/>}
   </CampaignSection>
   <CampaignSection step="04" title="Canales de envío" description="Elige cómo recibirán el mensaje. La audiencia y el precio se actualizan automáticamente.">
   <fieldset className="kreyv-offer-channels" aria-label="Canales de envío">
    {channels.map(([ch,name])=>{
     const r=pricing?.channels[ch];const enabled=readyPrice(r);
     return <label key={ch} className="kreyv-priced-channel">
      <input type="checkbox" checked={selected.includes(ch)} disabled={busy||(!enabled&&!selected.includes(ch)&&(!r?.enabled||r.unit_price_cents===null))}
       onChange={()=>toggle(ch)}/>
      <span className="kreyv-priced-channel-name">{ch==="push"?<BellRing size={18}/>:ch==="email"?<Mail size={18}/>:<Users size={18}/>}
       <strong>{name}</strong>
       <small>{locked?selected.includes(ch)?"Canal registrado":"No utilizado":r?.unit_price_cents==null?"Tarifa no configurada":money(r.unit_price_cents,r.currency)+" por envío"}</small>
       {!locked&&quoteCurrent&&pricing?.base_channels&&<small>{pricing.base_channels[ch]} clientes habilitados en el negocio</small>}
      </span>
      <span className="kreyv-priced-channel-cost">
       {locked?detail?.campaigns.filter(c=>c.channel===ch).map(c=><span key={c.id}>{c.sent_count} aceptados · {c.status==="draft"?"Borrador":isPending(c)?"En proceso":c.status==="sent"?"Enviada":c.status==="partial"?"Parcial":"Fallida"}</span>):!quoteCurrent?priceError?"No disponible":"Actualizando…":r?<>
        <b>{r.recipients} × {r.unit_price_cents!==null?money(r.unit_price_cents,r.currency):"—"}</b>
        <strong>{r.total_cents!==null?money(r.total_cents,r.currency):"—"}</strong>
        {!enabled&&<small>{!r.enabled?"Canal no disponible":r.recipients===0?"Sin destinatarios":""}</small>}
       </>:"Calculando…"}
      </span>
     </label>
    })}
   </fieldset>
   </CampaignSection>
   </fieldset>
   <div className="kreyv-price-summary"><div><span>Precio total de la campaña</span>
    <strong>{locked&&detail?Number(detail.charged_channels)>0?money(Number(detail.confirmed_cents),detail.confirmed_currency||currency):"Sin cargo confirmado":quoteCurrent?money(selectedTotal,currency):priceError?"No disponible":"Calculando…"}</strong></div>
    {!locked&&!!priceError&&<button className="button button-outline button-sm" type="button" disabled={busy||priceLoading||detailLoading}
     onClick={()=>{setError("");void loadPricing(audience).catch(()=>{});}}><RefreshCcw size={15}/>Reintentar cálculo</button>}
   </div>
   {!locked&&quoteCurrent&&overMonthly&&<p role="status" className="audience-over">El importe supera el presupuesto mensual disponible.</p>}
   <div className="kreyv-campaign-actions kreyv-management-actions">
    {detail&&<button type="button" className="button button-outline campaign-delete-action" disabled={busy||inlineUploading||detailLoading||pending} onClick={()=>void removeDraft(detail)}>{locked?"Eliminar campaña":"Eliminar borrador"}</button>}
    {locked&&!pending&&detail&&<button type="button" className="button button-outline" disabled={busy||detailLoading} onClick={()=>{setDetailId(null);setNotice("Copia editable. No se ha enviado ni guardado todavía.");setError("");setPriceLoading(false);}}>Duplicar para editar</button>}
    {pending&&detail&&<button type="button" className="button button-dark" disabled={busy} onClick={()=>void sendOffer(detail)}>Continuar envío</button>}
    {!locked&&<><button type="submit" name="intent" value="save" className="button button-outline" disabled={busy||inlineUploading||detailLoading||!selected.length}>{detailId?"Guardar cambios":"Guardar para más adelante"}</button>
    <button type="submit" name="intent" value="send" className="button button-dark" disabled={busy||inlineUploading||detailLoading||!quoteCurrent||overBudget||overMonthly||!pricing||
     !selected.length||selected.some(ch=>!readyPrice(pricing?.channels[ch]))||
     title.trim().length<3||preview.trim().length<3||details.trim().length<3}>
     {busy?"Enviando campaña…":"Confirmar y enviar"} <ArrowUpRight size={16}/>
    </button></>}
   </div>
  </form>}
  {error&&<div className="alert error" role="alert">{error}</div>}
  {notice&&<div className="alert success" role="status"><Check size={17}/>{notice}</div>}
  {!creating&&!!offers.length&&<div className="kreyv-offers-list">
   {offers.map(offer=>{
    const confirmed=Number(offer.charged_channels||0)>0;
    const pending=(offer.campaigns||[]).some(isPending);
    const done=(offer.campaigns||[]).length>0&&(offer.campaigns||[]).every(c=>["sent","partial","failed"].includes(c.status));
    return <article className="kreyv-offer-campaign" key={offer.id}>
     <div className="kreyv-offer-heading">{offer.image_url&&<img src={offerImageUrl(offer.image_url,480)} alt="" loading="lazy" decoding="async"/>}
      <div><strong>{offer.title}</strong><p>{offer.preview}</p>
       <small>{contentKinds.find(x=>x[0]===offer.growth_kind)?.[1]||kindLabels[offer.kind||"offer"]}{offer.valid_from?" · Desde "+offer.valid_from:""}{offer.valid_until?" · Hasta "+offer.valid_until:""}</small></div></div>
     <div className="kreyv-offer-campaign-channels">{(offer.campaigns||[]).map(c=>
      <span key={c.id}>{channels.find(x=>x[0]===c.channel)?.[1]} ·
       {c.status==="draft"?" Borrador":isPending(c)?" Enviando":c.status==="sent"?" Enviada":c.status==="partial"?" Parcial":" Fallida"}
       {c.status!=="draft"?" ("+Number(c.sent_count)+" aceptados)":""}</span>)}</div>
     {!detailId&&<div className="kreyv-offer-campaign-bottom"><span className="campaign-status">{done?"Finalizada":pending?"En proceso":confirmed?"Confirmada":"Borrador"}</span><div className="kreyv-offer-list-actions"><button type="button" className="button button-outline button-sm campaign-delete-action" disabled={busy||pending} title={pending?"Disponible al finalizar el envío":"Eliminar "+offer.title} aria-label={"Eliminar campaña "+offer.title} onClick={()=>void removeDraft(offer)}><Trash2 size={15}/>{deletingId===offer.id?"Eliminando…":"Eliminar"}</button><button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void openDetail(offer)}>Ver campaña <ArrowUpRight size={15}/></button></div></div>}
    </article>;
   })}
  </div>}
  {!offers.length&&!creating&&!detailId&&<p className="muted">Todavía no hay campañas. Crea una para elegir los canales y consultar su precio.</p>}
 </section>;
}
