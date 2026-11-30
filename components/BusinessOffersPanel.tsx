"use client";
import {CampaignMonthlyBudget} from "@/components/CampaignMonthlyBudget";
import {CampaignAudienceBuilder} from "@/components/CampaignAudienceBuilder";
import {emptyAudience,audienceTotal,type AudienceConfig,type AudiencePrice} from "@/lib/campaign-audience";
import {CampaignIncentiveEditor,defaultIncentive,incentivePayload,type Incentive} from "@/components/CampaignIncentiveEditor";
import {useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {offerImageUrl} from "@/lib/offer-images";
import {ArrowUpRight,BellRing,Check,ChevronDown,ImagePlus,Mail,Plus,RefreshCcw,Users} from "lucide-react";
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
 created_at:string;details?:string;delivered?:number;growth_kind?:string|null;campaigns:Campaign[];confirmed_cents:number|string;confirmed_currency:string|null;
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
 const [title,setTitle]=useState(""),[preview,setPreview]=useState(""),[details,setDetails]=useState("");
 const [contentKind,setContentKind]=useState<ContentKind>("offer");
 const [kind,setKind]=useState<Kind>("offer"),[terms,setTerms]=useState(""),[validFrom,setValidFrom]=useState(""),[validUntil,setValidUntil]=useState("");
 const [selected,setSelected]=useState<Channel[]>([]);
 const [pricing,setPricing]=useState<Price|null>(null),[priceLoading,setPriceLoading]=useState(true);
 const [audience,setAudience]=useState<AudienceConfig>(emptyAudience),[pricingKey,setPricingKey]=useState(""),[priceError,setPriceError]=useState("");
 const [draftAudience,setDraftAudience]=useState<{id:string;config:AudienceConfig;price:Price|null;priceKey:string;channels:Channel[]}|null>(null),[draftLoading,setDraftLoading]=useState(false),[draftError,setDraftError]=useState("");
 const quoteVersion=useRef(0),draftVersion=useRef(0);
 const detail=offers.find(o=>o.id===detailId);
 const creating=showEditor&&!detailId;
 const audienceKey=JSON.stringify(audience),quoteCurrent=pricingKey===audienceKey&&!priceLoading&&!priceError;
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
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
  let alive=true;setOffers([]);setDetailId(null);onEditorChange(false);setError("");setPricing(null);setAudience(emptyAudience());setDraftAudience(null);setPricingKey("");
  void Promise.all([refresh(),loadPricing(emptyAudience())]).then(([,p])=>{
   if(alive){
    const available=channels.filter(([ch])=>p.channels[ch].enabled);
    const initial=(available.find(([ch])=>p.channels[ch].recipients>0)||available[0])?.[0];
    const next:Channel[]=initial?[initial]:[];
    setSelected(next);setAudience({...emptyAudience(),channels:next});
   }
  }).catch(e=>{if(alive)setError((e as Error).message)});
  return()=>{alive=false;quoteVersion.current++;draftVersion.current++;};
 },[refresh,loadPricing,onEditorChange]);
 useEffect(()=>{
  if(!creating)return;
  setPriceLoading(true);setPriceError("");quoteVersion.current++;
  const timer=window.setTimeout(()=>void loadPricing(JSON.parse(audienceKey)).catch(()=>{}),280);
  return()=>{window.clearTimeout(timer);quoteVersion.current++;};
 },[audienceKey,creating,loadPricing]);
 const draftKey=draftAudience?JSON.stringify(draftAudience.config):"";
 const draftId=draftAudience?.id;
 useEffect(()=>{
  if(!draftId)return;setDraftLoading(true);setDraftError("");const version=++draftVersion.current;
  const timer=window.setTimeout(()=>{void loadPricing(JSON.parse(draftKey),undefined,false).then(price=>{if(version===draftVersion.current)setDraftAudience(old=>old&&old.id===draftId?{...old,price,priceKey:draftKey}:old)}).catch(e=>{if(version===draftVersion.current)setDraftError((e as Error).message)}).finally(()=>{if(version===draftVersion.current)setDraftLoading(false)})},280);
  return()=>{clearTimeout(timer);draftVersion.current++;};
 },[draftId,draftKey,loadPricing]);
 async function openDraft(offer:Offer){
  setError("");setDraftLoading(true);setDraftError("");
  try{const price=await loadPricing(null,offer.id,false);const chs=offer.campaigns.length?offer.campaigns.map(c=>c.channel):selected;const config={...price.config,channels:chs};setDraftAudience({id:offer.id,config,price:null,priceKey:"",channels:chs});}
  catch(e){setError((e as Error).message)}finally{setDraftLoading(false)}
 }
 async function saveDraftAudience(){
  if(!draftAudience||draftLoading||!draftAudience.price||draftAudience.priceKey!==draftKey)return;setBusy(true);setDraftError("");
  try{await post("/api/local/offers",{action:"save_audience",offer_id:draftAudience.id,audience:draftAudience.config});setDraftAudience(null);setNotice("Audiencia guardada. Puedes enviarla cuando quieras.");}
  catch(e){setDraftError((e as Error).message)}finally{setBusy(false)}
 }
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
  let sent=0,failed=0,pending=false;
  for(const campaign of campaignsToSend){
   if(!isPending(campaign))continue;
   let current=campaign;
   for(let n=0;n<100;n++){
    if(!isPending(current))break;
    const result=await post(campaign.channel==="push"?"/api/local/push/send":"/api/local/marketing/send",{campaign_id:campaign.id});
    sent+=Number(result.sent||0);failed+=Number(result.failed||0);
    const status=await request("/api/local/offers/send?offer_id="+encodeURIComponent(offerId)) as unknown as SendState;
    current=status.campaigns.find(c=>c.id===campaign.id)||current;
   }
   if(isPending(current))pending=true;
  }
  const final=await request("/api/local/offers/send?offer_id="+encodeURIComponent(offerId)) as unknown as SendState;
  const push=final.campaigns.find(c=>c.channel==="push");
  const pushProblems=push&&Number(push.failed_count)>0;
  if(pushProblems&&Number(push.sent_count)===0){
   setError("La campaña se ha procesado, pero el proveedor no ha aceptado ninguna notificación push. Los clientes deben comprobar o reparar sus suscripciones en Ajustes.");
  }else{
   setNotice("Campaña procesada: "+sent+" mensajes aceptados por los proveedores, "+failed+" rechazados."+
    (pending?" Quedan envíos pendientes; puedes continuarlos desde la campaña.":"")+
    (pushProblems?" Algunas notificaciones push fueron rechazadas.":"")+
    " La aceptación del proveedor no garantiza que Android haya mostrado el aviso.");
  }
  await refresh();
 }
 function closeDetail(){setDetailId(null);setDraftAudience(null);setError("");setNotice("");onEditorChange(false);}
 function openDetail(offer:Offer){setDetailId(offer.id);setDraftAudience(null);setError("");setNotice("");onEditorChange(true);}
 function canRemove(offer:Offer){return Number(offer.charged_channels||0)===0&&Number(offer.delivered||0)===0&&(offer.campaigns||[]).every(c=>c.status==="draft");}
 async function removeDraft(offer:Offer){
  if(!canRemove(offer)||!window.confirm("¿Eliminar este borrador? No se enviará ningún mensaje. Los importes registrados no se modifican."))return;
  setBusy(true);setError("");
  try{await post("/api/local/offers",{action:"archive_draft",business_id:businessId,offer_id:offer.id});await refresh();closeDetail();setNotice("Borrador eliminado.");onCreated();}
  catch(e){setError((e as Error).message)}finally{setBusy(false)}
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
  if(busy)return;
  const saveOnly=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="save";
  if(!selected.length){setError("Selecciona al menos un canal.");return;}
  if(!saveOnly&&(!pricing||!quoteCurrent)){setError("Actualiza la audiencia antes de enviar.");return;}
  let amount=0;
  if(!saveOnly&&pricing){try{amount=totalFor(selected,pricing)}catch(e){setError((e as Error).message);return;}}
  const detail=saveOnly||!pricing?[]:selected.map(ch=>{
   const r=pricing.channels[ch];
   return channels.find(x=>x[0]===ch)?.[1]+": "+r.recipients+" × "+
    money(Number(r.unit_price_cents),r.currency)+" = "+money(Number(r.total_cents),r.currency);
  });
  // El borrador no tiene cargos ni envíos; la confirmación sigue siendo atómica.
  if(!saveOnly&&!window.confirm("¿Enviar esta campaña ahora?\n\n"+detail.join("\n")+
   "\n\nPRECIO TOTAL DE LA CAMPAÑA: "+money(amount,currency)))return;
  setBusy(true);
  try{
   let image="";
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
    action:saveOnly?"create":"create_send",business_id:businessId,title:title.trim(),preview:preview.trim(),
    details:details.trim(),terms:kind==="offer"?terms.trim():"",kind,
    valid_from:kind==="offer"?validFrom||null:null,
    valid_until:kind==="offer"?validUntil||null:null,
    image_url:image||null,channels:selected,audience,expected_total_cents:saveOnly?undefined:amount,audience_hash:saveOnly?undefined:pricing?.hash,incentive:incentivePayload(incentive)
   }) as {id?:string;campaigns?:Campaign[]};
   if(!created.id||(!saveOnly&&!created.campaigns))throw new Error("No se pudo guardar o iniciar el envío.");
   setIncentive(null);setTitle("");setPreview("");setDetails("");setTerms("");setValidFrom("");setValidUntil("");setKind("offer");setContentKind("offer");
   if(imageRef.current)imageRef.current.value="";
   onEditorChange(false);setAudience({...emptyAudience(),channels:selected});
   onCreated();
   if(saveOnly){setNotice("Campaña y audiencia guardadas. Todavía no se ha enviado ni cobrado nada.");await refresh();}else if(created.campaigns)await deliver(created.id,created.campaigns);
  }catch(e){setError((e as Error).message);await refresh().catch(()=>{});}
  finally{setBusy(false)}
 }
 return <section className="panel-card kreyv-offers-panel">
  {detailId?<div className="campaign-page-header"><div><button type="button" className="campaign-editor-back" disabled={busy} onClick={closeDetail}>← Todas las campañas</button><h2>{detail?.title||"Detalle de campaña"}</h2><p>Consulta el contenido, los destinatarios y el estado del envío.</p></div></div>:creating?<div className="campaign-page-header"><div><button type="button" className="campaign-editor-back" disabled={busy} onClick={()=>{onEditorChange(false);setError("");setNotice("")}}>← Todas las campañas</button><h2>Nueva campaña</h2><p>Selecciona el tipo, el mensaje y los clientes de este establecimiento.</p></div></div>:<>
  <div className="content-heading"><div><h3>Campañas puntuales</h3>
   <p>Crea un mensaje y elige cómo lo reciben tus clientes.</p></div>
   <button type="button" className="button button-dark button-sm" disabled={busy||priceLoading} onClick={()=>{onEditorChange(true);setError("");setNotice("");setDraftAudience(null)}}>
    Crear campaña <Plus size={16}/></button>
  </div>
  <CampaignMonthlyBudget business={businessId} refreshKey={offers.map(o=>o.confirmed_cents).join(",")} onChanged={()=>void loadPricing(audience).catch(()=>{})}/>
  </>}
  {creating&&<form className="form-stack kreyv-offer-editor kreyv-campaign-form" onSubmit={create} onInvalidCapture={e=>{if(e.target instanceof HTMLElement)e.target.closest("details.kreyv-campaign-section")?.setAttribute("open","");}}>
   <CampaignSection step="01" title="¿Qué quieres comunicar?" description="Define el tipo de campaña, su mensaje y la imagen.">
   <label>Tipo de campaña
    <select className="kreyv-campaign-kind" value={contentKind} onChange={e=>{const k=e.target.value as ContentKind;setContentKind(k);setKind(k==="notice"||k==="review"||k==="follow"?"notice":"offer");const next=k==="notice"||k==="offer"?null:defaultIncentive(k);setIncentive(next);if(next?.action_message){setTitle(contentKinds.find(x=>x[0]===k)?.[1]||"");setPreview(next.action_message.slice(0,120));setDetails(next.action_message)}}}>{contentKinds.map(([k,label])=><option key={k} value={k}>{label}</option>)}</select>
   </label>
   <label>Título <small>({title.length}/50)</small>
    <input required minLength={3} maxLength={50} value={title} onChange={e=>setTitle(e.target.value)}
     placeholder="¡2x1 en cafés este viernes!"/></label>
   <label>Texto breve de la notificación <small>({preview.length}/120)</small>
    <textarea required minLength={3} maxLength={120} rows={2} value={preview} onChange={e=>setPreview(e.target.value)}
     placeholder="Ven con un amigo y disfruta de la promoción."/></label>
   <label>Contenido completo <small>({details.length}/6000)</small>
    <textarea required minLength={3} maxLength={6000} rows={6} value={details} onChange={e=>setDetails(e.target.value)}
     placeholder="Explica la oferta para que los clientes puedan consultarla dentro de KREYVI."/></label>
   {incentive&&<CampaignIncentiveEditor fixedKind allowDaily programType={programType} value={incentive} onChange={setIncentive} disabled={busy}/>}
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
   <CampaignAudienceBuilder value={audience} onChange={setAudience} price={quoteCurrent?pricing:null} loading={!quoteCurrent&&!priceError} error={priceError} selected={selected} programType={programType} disabled={busy}/>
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
       <small>{r?.unit_price_cents==null?"Tarifa no configurada":money(r.unit_price_cents,r.currency)+" por envío"}</small>
       {quoteCurrent&&pricing?.base_channels&&<small>{pricing.base_channels[ch]} clientes habilitados en el negocio</small>}
      </span>
      <span className="kreyv-priced-channel-cost">
       {!quoteCurrent?"Actualizando…":r?<>
        <b>{r.recipients} × {r.unit_price_cents!==null?money(r.unit_price_cents,r.currency):"—"}</b>
        <strong>{r.total_cents!==null?money(r.total_cents,r.currency):"—"}</strong>
        {!enabled&&<small>{!r.enabled?"Canal no disponible":r.recipients===0?"Sin destinatarios":""}</small>}
       </>:"Calculando…"}
      </span>
     </label>
    })}
   </fieldset>
   </CampaignSection>
   <div className="kreyv-price-summary"><div><span>Precio total de la campaña</span>
    <strong>{quoteCurrent?money(selectedTotal,currency):"Calculando…"}</strong></div>
    <button className="button button-outline button-sm" type="button" disabled={busy||priceLoading}
     onClick={()=>void loadPricing(audience).catch(e=>setError((e as Error).message))}><RefreshCcw size={15}/>Actualizar destinatarios</button>
   </div>
   {quoteCurrent&&overMonthly&&<p role="status" className="audience-over">El importe supera el presupuesto mensual disponible.</p>}
   <div className="kreyv-campaign-actions">
    <button type="submit" name="intent" value="save" className="button button-outline" disabled={busy||!selected.length}>Guardar para más adelante</button>
    <button type="submit" name="intent" value="send" className="button button-dark" disabled={busy||!quoteCurrent||overBudget||overMonthly||!pricing||
     !selected.length||selected.some(ch=>!readyPrice(pricing?.channels[ch]))||
     title.trim().length<3||preview.trim().length<3||details.trim().length<3}>
     {busy?"Enviando campaña…":"Confirmar y enviar"} <ArrowUpRight size={16}/>
    </button>
   </div>
  </form>}
  {error&&<div className="alert error" role="alert">{error}</div>}
  {notice&&<div className="alert success" role="status"><Check size={17}/>{notice}</div>}
  {!creating&&!!offers.length&&<div className="kreyv-offers-list">
   {offers.filter(o=>!detailId||o.id===detailId).map(offer=>{
    const confirmed=Number(offer.charged_channels||0)>0;
    const pending=(offer.campaigns||[]).some(isPending);
    const done=(offer.campaigns||[]).length>0&&(offer.campaigns||[]).every(c=>["sent","partial","failed"].includes(c.status));
    const chs=(offer.campaigns||[]).map(c=>c.channel);
    const editing=draftAudience?.id===offer.id;
    return <article className="kreyv-offer-campaign" key={offer.id}>
     <div className="kreyv-offer-heading">{offer.image_url&&<img src={offerImageUrl(offer.image_url,480)} alt="" loading="lazy" decoding="async"/>}
      <div><strong>{offer.title}</strong><p>{offer.preview}</p>
       <small>{contentKinds.find(x=>x[0]===offer.growth_kind)?.[1]||kindLabels[offer.kind||"offer"]}{offer.valid_from?" · Desde "+offer.valid_from:""}{offer.valid_until?" · Hasta "+offer.valid_until:""}</small></div></div>
     <div className="kreyv-offer-campaign-channels">{(offer.campaigns||[]).map(c=>
      <span key={c.id}>{channels.find(x=>x[0]===c.channel)?.[1]} ·
       {c.status==="draft"?" Borrador":isPending(c)?" Enviando":c.status==="sent"?" Enviada":c.status==="partial"?" Parcial":" Fallida"}
       {c.status!=="draft"?" ("+Number(c.sent_count)+" aceptados)":""}</span>)}</div>
     {!detailId&&<div className="kreyv-offer-campaign-bottom"><span className="campaign-status">{done?"Finalizada":pending?"En proceso":confirmed?"Confirmada":"Borrador"}</span><button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>openDetail(offer)}>Ver campaña <ArrowUpRight size={15}/></button></div>}
     {detailId&&<><p style={{whiteSpace:"pre-wrap"}}>{offer.details}</p>
     {!chs.length&&<fieldset className="kreyv-offer-channels"><legend>Canales para enviar esta campaña</legend>{channels.map(([ch,label])=><label key={ch}><input type="checkbox" checked={selected.includes(ch)} disabled={busy||(!selected.includes(ch)&&!pricing?.channels[ch]?.enabled)} onChange={()=>toggle(ch)}/>{label}</label>)}</fieldset>}
     <div className="kreyv-offer-campaign-bottom"><div>
      <small>{confirmed?"Precio total confirmado":"Presupuesto del envío"}</small>
      <strong>{confirmed?money(Number(offer.confirmed_cents),offer.confirmed_currency||currency):"Se calcula al confirmar"}</strong>
     </div>
     {!confirmed&&!done&&!pending&&<button className="button button-outline button-sm" type="button" disabled={busy||draftLoading} onClick={()=>editing?setDraftAudience(null):void openDraft(offer)}>{editing?"Cerrar audiencia":"Editar audiencia"}</button>}
     {!done&&<button className="button button-dark button-sm" type="button" disabled={busy||draftLoading||editing||(!chs.length&&!selected.length)}
      onClick={()=>void sendOffer(offer)}>{busy?"Enviando…":confirmed&&pending?"Continuar envío":"Confirmar y enviar"} <ArrowUpRight size={15}/></button>}
     {done&&<span className="campaign-status campaign-status-sent">Envío finalizado</span>}
     {canRemove(offer)&&<button type="button" className="button button-outline button-sm" disabled={busy||draftLoading} onClick={()=>void removeDraft(offer)}>Eliminar borrador</button>}
     </div>
     {editing&&draftAudience&&<div className="audience-draft-editor">
      <CampaignAudienceBuilder value={draftAudience.config} onChange={config=>setDraftAudience(old=>old?{...old,config,price:null,priceKey:""}:old)} price={draftLoading?null:draftAudience.price} loading={draftLoading} selected={draftAudience.channels} programType={programType} disabled={busy} error={draftError}/>
      {draftAudience.price&&!draftLoading&&<p><strong>Precio estimado: {money(audienceTotal(draftAudience.price,draftAudience.channels),draftAudience.price.currency)}</strong></p>}
      <div className="audience-draft-buttons"><button type="button" className="button button-dark button-sm" disabled={busy||draftLoading||!!draftError||!draftAudience.price||draftAudience.priceKey!==draftKey} onClick={()=>void saveDraftAudience()}>Guardar audiencia</button><button type="button" className="button button-outline button-sm" onClick={()=>setDraftAudience(null)}>Cancelar</button></div>
     </div>}</>}
    </article>;
   })}
  </div>}
  {!offers.length&&!creating&&!detailId&&<p className="muted">Todavía no hay campañas. Crea una para elegir los canales y consultar su precio.</p>}
 </section>;
}
