"use client";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {socialLink} from "@/lib/crm-social";
import {CrmOsmDetails} from "./CrmOsmDetails";
import dynamic from "next/dynamic";
import {CrmLoading,CrmLoadError,CrmMapLoading} from "./CrmLoading";
const CrmMap=dynamic(()=>import("./CrmMap"),{ssr:false,loading:()=> <CrmMapLoading/>});
import {useEffect,useRef,useState} from "react";
import {Upload,Search,Loader2,ArrowUp,ArrowDown,ArrowUpDown,ChevronLeft,ChevronRight,ChevronsLeft,ChevronsRight,X,Building2,Mail,FolderUp,CheckCircle2,RefreshCw,Send,Clock3,Users,Phone,Globe,MapPinned,MapPin,ExternalLink,MessageSquare,Plus} from "lucide-react";
import {AdminCrmPueblaCampaign} from "./AdminCrmPueblaCampaign";
import {AdminCrmCaracasCampaign} from "./AdminCrmCaracasCampaign";
import {AdminCrmCampaignCsv} from "./AdminCrmCampaignCsv";
import {AdminCrmCsvLibrary} from "./AdminCrmCsvLibrary";
import {CrmContactHistory,CrmMailSettings,useCrmMailSync} from "./CrmContactHistory";
import {CrmInbox,useCrmUnread} from "./CrmInbox";
type Prospect={id:string;origin:string;closed_at:string|null;name:string;phone:string;address:string;website:string;latitude:string;longitude:string;neighborhood?:string;postal_code?:string;instagram?:string;facebook?:string;whatsapp?:string;source_url?:string;source_data?:Record<string,string>;email:string|null;public_email:string|null;public_email_source:string|null;public_email_checked_at:string|null;contact_review:string;contact_review_url:string|null;contact_reviewed_at:string|null;state:string;municipality:string;city:string;category:string;activity:string;status:string;notes:string;last_sent_at?:string|null;last_attempt_at?:string|null;last_received_at?:string|null;sent_count?:number};
type Region={country_code:string;state_code:string;state:string;municipality_code:string;municipality:string;locality_code:string;city:string;total:number};
type Count={total:number;relevant:number;withEmail:number;missingOrInvalidEmail:number;uniqueEmails:number};
type Report=Count&{duplicates:number;skipped:number;byCity:Array<Count&{state:string;municipality:string;city:string;state_code:string;municipality_code:string;locality_code:string}>;bySector:Array<Count&{category:string}>};
type Data={prospects:Prospect[];hasMore:boolean;count?:{total:number;unique_emails:number;with_email:number;with_phone:number;with_website:number;missing_email:number;reviewed:number;contacted:number;confirmed_email:number;confirmed_24h:number;pending_contact:number};regions:Region[];categories:Array<{category:string;total:number}>;imports:Array<{filename:string;created_at:string;report:Report&{edition?:string|null}}>;page:number;pageSize:number;totalPages?:number};
const stages:Record<string,string>={pending_review:"Sin contactar",qualified:"Sin contactar (revisado)",contacted:"Contactado",interested:"Interesado",trial:"En prueba",converted:"Cliente",discarded:"No interesado",do_not_contact:"No contactar"};
const reviewStages:Record<string,string>={pending:"Pendiente",source_found:"Fuente localizada",no_contact_found:"Sin contacto localizado",ambiguous:"Identidad dudosa",not_relevant:"No relevante"};
const countryNames=new Intl.DisplayNames(["es"],{type:"region",fallback:"none"});
function countryName(code:string){if(!code||code==="ZZ")return "Sin país identificado";if(code==="MX")return "México";if(code==="VE")return "Venezuela";try{return countryNames.of(code)||code;}catch{return code;}}
function phoneLink(phone:string|null|undefined){const value=(phone||"").trim();return /^\+?[\d\s().-]+$/.test(value)&&value.replace(/\D/g,"").length>=5?"tel:"+value.replace(/[^\d+]/g,""):undefined;}
function contactEmail(p:Prospect){const email=(p.public_email||p.email||"").trim();return /^[^\s@,;<>?#&]+@[^\s@,;<>?#&]+\.[^\s@,;<>?#&]+$/.test(email)?email:undefined;}
function safeWebsite(value:string|null|undefined){if(!value?.trim())return undefined;try{const raw=value.trim(),url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw)?raw:"https://"+raw);return ["http:","https:"].includes(url.protocol)&&!url.username&&!url.password?url.href:undefined;}catch{return undefined;}}
export function AdminCrm({marketingOnly=false}:{marketingOnly?:boolean}={}){
 const [showMap,setShowMap]=useState(false),[showClosed,setShowClosed]=useState(false);
 const [creating,setCreating]=useState(false),[draft,setDraft]=useState({name:"",region:"",category:"",neighborhood:"",phone:"",email:"",address:"",website:"",instagram:"",notes:""});
 const [createError,setCreateError]=useState("");
 const [data,setData]=useState<Data|null>(null);
 const [metrics,setMetrics]=useState<{key:string;count:NonNullable<Data["count"]>}|null>(null),[metricsError,setMetricsError]=useState("");
 const [tab,setTab]=useState<"directory"|"inbox"|"mail"|"imports">("directory");
 const [options,setOptions]=useState<{regions:Region[];categories:Data["categories"];officialImports?:string[];closedCount?:number;campaignBatches?:{id:string;filename:string;created_at:string}[]}>({regions:[],categories:[]});
 const [optionsError,setOptionsError]=useState("");
 const [optionsLoading,setOptionsLoading]=useState(true);


 const [review,setReview]=useState(""),[coverage,setCoverage]=useState(""),[country,setCountry]=useState(""),[state,setState]=useState(""),[municipality,setMunicipality]=useState(""),[city,setCity]=useState(""),[category,setCategory]=useState(""),[status,setStatus]=useState(""),[search,setSearch]=useState(""),[page,setPage]=useState(0);
 const [pageSize,setPageSize]=useState(50),[sort,setSort]=useState("name"),[direction,setDirection]=useState<"asc"|"desc">("asc");
 const [columnFilters,setColumnFilters]=useState<Record<string,string>>({}),[loading,setLoading]=useState(true),[jump,setJump]=useState("");
 const topScroll=useRef<HTMLDivElement>(null),tableScroll=useRef<HTMLDivElement>(null);
 const [scrollWidth,setScrollWidth]=useState(0);
 const [initialReady,setInitialReady]=useState(false);
 useEffect(()=>{if(data&&!loading)setInitialReady(true);},[data,loading]);
 useEffect(()=>{if(tab!=="directory")return;const wrap=tableScroll.current,top=topScroll.current;if(!wrap||!top)return;const update=()=>{setScrollWidth(wrap.scrollWidth);top.scrollLeft=wrap.scrollLeft;};const observer=new ResizeObserver(update);observer.observe(wrap);const table=wrap.querySelector("table");if(table)observer.observe(table);update();return()=>observer.disconnect();},[tab,data,initialReady]);
 const requestVersion=useRef(0),lastRevision=useRef(-1),lastText=useRef("");
 const [optionsRevision,setOptionsRevision]=useState(0),[historyOpen,setHistoryOpen]=useState(true);
 const [messageResult,setMessageResult]=useState<{id:string;text:string;error:boolean}|null>(null);
 const sendingMessage=useRef(false);
 const [batchCount,setBatchCount]=useState("30"),[batchPreview,setBatchPreview]=useState<{key:string;recipients:Array<{id:string;name:string;email:string}>}|null>(null),[batchPermitted,setBatchPermitted]=useState(false);
 const [batchRunning,setBatchRunning]=useState(false),[batchNotice,setBatchNotice]=useState(""),[batchFailed,setBatchFailed]=useState(false);
 const batchLock=useRef(false),batchStop=useRef(false);

 const [leonFile,setLeonFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[revision,setRevision]=useState(0),[focus,setFocus]=useState<Prospect|null>(null);
 // Directory updates only on explicit actions.
 const mailSync=useCrmMailSync(()=>{},!marketingOnly&&tab==="mail");
 const inbox=useCrmUnread(!marketingOnly&&(initialReady||tab!=="directory"));
 useEffect(()=>{
  if(!initialReady&&tab!=="imports")return;
  const controller=new AbortController();setOptionsLoading(true);setOptionsError("");
  fetch("/api/local/admin/crm?view=options"+(optionsRevision>0?"&refresh=1":""),{signal:controller.signal,cache:"no-store"}).then(async r=>{
   const j=await r.json();if(!r.ok)throw new Error(j.error||"No se pudieron cargar los filtros.");
   if(!controller.signal.aborted){setOptions(j);setOptionsError("");}
  }).catch(e=>{if(!controller.signal.aborted)setOptionsError(e.message);}).finally(()=>{if(!controller.signal.aborted)setOptionsLoading(false);});
  return()=>controller.abort();
 },[optionsRevision,initialReady,tab==="imports"]);
 useEffect(()=>{
  if(tab!=="directory")return;
  const controller=new AbortController(),version=++requestVersion.current;
  setLoading(true);setError("");
  const refresh=lastRevision.current!==-1&&lastRevision.current!==revision;
  const textKey=JSON.stringify([search,columnFilters]);
  const delay=lastText.current!==textKey&&lastRevision.current!==-1?160:0;lastText.current=textKey;
  const params=new URLSearchParams({view:"rows",compact:"1",...(refresh?{refresh:"1"}:{}),country_code:country,state_code:state,municipality_code:municipality,locality_code:city,category,status,coverage,review,show_closed:showClosed?"1":"0",q:search,page:String(page),page_size:String(pageSize),sort,direction,...columnFilters});
  // Coalesce rapid typing/filter changes and cancel outdated requests.
  const timer=setTimeout(()=>{
   fetch("/api/local/admin/crm?"+params,{signal:controller.signal,cache:"no-store"}).then(async r=>{
    const j=await r.json();if(!r.ok)throw new Error(j.error||"No se pudo cargar el listado.");
    if(controller.signal.aborted||version!==requestVersion.current)return;
    lastRevision.current=revision;setData(j);if(j.page!==page)setPage(j.page);
   }).catch(e=>{if(!controller.signal.aborted&&version===requestVersion.current)setError(e.message);})
   .finally(()=>{if(!controller.signal.aborted&&version===requestVersion.current)setLoading(false);});
  },delay);
  return()=>{clearTimeout(timer);controller.abort();};
 },[country,state,municipality,city,category,status,coverage,review,search,page,pageSize,sort,direction,columnFilters,revision,tab,showClosed]);
 useEffect(()=>{if(!focus)return;const handler=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!busy)setFocus(null);};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[focus,busy]);
 const metricParams=new URLSearchParams({view:"metrics",country_code:country,state_code:state,municipality_code:municipality,locality_code:city,category,status,coverage,review,show_closed:showClosed?"1":"0",q:search,...columnFilters}).toString();
 const metricKey=JSON.stringify([metricParams,revision]);
 const batchParams=new URLSearchParams(metricParams);
 batchParams.set("view","batch_preview");batchParams.set("sort",sort);batchParams.set("direction",direction);batchParams.set("limit",batchCount);
 const batchKey=JSON.stringify([batchParams.toString(),revision]);
 const batchCurrent=batchPreview?.key===batchKey?batchPreview:null;
 const batchLimit=Number(batchCount);
 const batchCountValid=Number.isInteger(batchLimit)&&batchLimit>=1&&batchLimit<=100;
 async function previewBatch(){
  if(marketingOnly||busy||batchLock.current||!batchCountValid)return;
  batchLock.current=true;setBusy(true);setBatchNotice("");setBatchFailed(false);setBatchPermitted(false);setBatchPreview(null);
  try{
   const r=await fetch("/api/local/admin/crm?"+batchParams.toString(),{cache:"no-store"}),j=await r.json();
   if(!r.ok||!Array.isArray(j.recipients))throw Error(j.error||"No se pudo preparar el lote.");
   setBatchPreview({key:batchKey,recipients:j.recipients});
   if(!j.recipients.length)setBatchNotice("No hay destinatarios elegibles con estos filtros.");
  }catch(e){setBatchFailed(true);setBatchNotice(e instanceof Error?e.message:"No se pudo preparar el lote.");}
  finally{batchLock.current=false;setBusy(false);}
 }
 async function sendBatch(){
  if(marketingOnly||busy||batchLock.current||!batchCurrent?.recipients.length||!batchPermitted)return;
  const recipients=batchCurrent.recipients.slice();
  if(!confirm("¿Enviar la plantilla comercial a los "+recipients.length+" destinatarios revisados? Solo se enviará a esta selección."))return;
  batchLock.current=true;batchStop.current=false;setBatchRunning(true);setBusy(true);setBatchFailed(false);setBatchPermitted(false);setBatchPreview(null);
  let accepted=0,stopped="",cancelled=false;
  try{
   for(const recipient of recipients){
    if(batchStop.current){cancelled=true;break;}
    setBatchNotice("Envíos aceptados: "+accepted+" de "+recipients.length+". Procesando "+recipient.name+"…");
    const r=await fetch("/api/local/admin/crm/send-message",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...recipient,permitted:true})});
    const j=await r.json();
    if(!r.ok||j.queued!==true){stopped=recipient.name+": "+(j.error||"Sendcorex no confirmó el envío.");break;}
    accepted++;
   }
  }catch(e){stopped=e instanceof Error?e.message:"No se pudo confirmar el envío.";}
  finally{
   batchLock.current=false;setBatchRunning(false);setBusy(false);setRevision(x=>x+1);
   setBatchFailed(!!stopped);
   setBatchNotice(accepted+" de "+recipients.length+" aceptados por Sendcorex. "+(stopped?"Lote detenido: "+stopped+" No se reintentará automáticamente. Consulta el historial.":cancelled?"Lote cancelado; no se enviarán los pendientes.":"Consulta el historial para verificar la entrega."));
  }
 }

 const count=metrics?.key===metricKey?metrics.count:undefined;
 useEffect(()=>{
  if(tab!=="directory"||!initialReady)return;
  const controller=new AbortController();setMetricsError("");
  const timer=setTimeout(()=>{fetch("/api/local/admin/crm?"+metricParams+(revision>0?"&refresh=1":""),{signal:controller.signal,cache:"no-store"}).then(async r=>{const j=await r.json();if(!r.ok||!j.count)throw Error(j.error||"No se pudieron cargar los indicadores.");if(!controller.signal.aborted)setMetrics({key:metricKey,count:j.count});}).catch(e=>{if(!controller.signal.aborted)setMetricsError(e.message);});},200);
  return()=>{clearTimeout(timer);controller.abort();};
 },[tab,initialReady,metricParams,metricKey,revision]);
 const regions=options.regions,countryRegions=regions.filter(r=>!country||r.country_code===country),states=[...new Map(countryRegions.filter(r=>r.state_code&&r.state).map(r=>[r.state_code,r.state])).entries()];
 const regionKey=(r:Region)=>[r.country_code,r.state_code,r.municipality_code,r.locality_code].join(":");
 const createRegions=regions.filter(r=>r.locality_code&&r.city);
 const categoriesForCreate=[...new Set(["Restaurantes y cafeterías","Heladerías",...options.categories.map(c=>c.category),"Otros"])];
 function openCreate(){const candidates=createRegions.filter(r=>(!country||r.country_code===country)&&(!state||r.state_code===state)&&(!municipality||r.municipality_code===municipality)&&(!city||r.locality_code===city));setDraft({name:"",region:candidates.length===1?regionKey(candidates[0]):"",category:categoriesForCreate.includes(category)?category:"",neighborhood:columnFilters.neighborhood||"",phone:"",email:"",address:"",website:"",instagram:"",notes:""});setCreateError("");setCreating(true);}
 async function createContact(){if(busy)return;setBusy(true);setCreateError("");try{const r=await fetch("/api/local/admin/crm",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"create",...draft})});const j=await r.json();if(!r.ok)throw Error(j.error||"No se pudo crear el negocio.");setCreating(false);clearFilters();setSearch(draft.name);setRevision(x=>x+1);setOptionsRevision(x=>x+1);setNotice("Nuevo contacto creado.");}catch(e){setCreateError(e instanceof Error?e.message:"No se pudo crear el negocio.");}finally{setBusy(false);}}
 async function closeContact(){if(!focus||busy||!confirm("¿Marcar este negocio como cerrado definitivamente? Se ocultará del CRM habitual."))return;setBusy(true);setError("");try{const r=await fetch("/api/local/admin/crm",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"close",id:focus.id})});const j=await r.json();if(!r.ok)throw Error(j.error);setFocus(null);setRevision(x=>x+1);setOptionsRevision(x=>x+1);setNotice("Negocio marcado como cerrado definitivamente.");}catch(e){setError(e instanceof Error?e.message:"No se pudo cerrar el negocio.");}finally{setBusy(false);}}
 const municipalities=[...new Map(countryRegions.filter(r=>(!state||r.state_code===state)&&r.municipality_code&&r.municipality).map(r=>[r.municipality_code,r.municipality])).entries()];
 async function importOfficial(code:string,name:string,file?:File){
  setBusy(true);setError("");setNotice(file?"Procesando el CSV de León…":"Descargando y procesando el directorio oficial del INEGI…");
  try{
   const body=new FormData();body.append("mode",file?"import":"official");body.append("municipality",code);if(file)body.append("file",file);
   const r=await fetch("/api/local/admin/crm",{method:"POST",body}),j=await r.json();
   if(!r.ok)throw new Error(j.error||"No se pudo importar "+name+".");
   setColumnFilters({});setCountry("MX");setState(code.slice(0,2));setMunicipality(code.slice(2));setCity("");setCategory("");setCoverage("");setReview("");setStatus("");setSearch("");setPage(0);setRevision(x=>x+1);setOptionsRevision(x=>x+1);setTab("directory");setLeonFile(null);
   setNotice(j.alreadyImported?"El directorio de "+name+" ya está cargado.":name+": "+j.report.relevant+" negocios del sector y "+j.report.withEmail+" con correo DENUE. No se ha enviado ningún correo.");
  }catch(e){setNotice("");setError(e instanceof Error?e.message:"Error de importación oficial.");}finally{setBusy(false);}
 }
 async function sendLeadMessage(){
  if(marketingOnly||!focus||busy||sendingMessage.current)return;
  const email=contactEmail(focus);
  if(!email||focus.closed_at||!["qualified","pending_review"].includes(focus.status))return;
  const id=focus.id,name=focus.name;
  if(!confirm("¿Enviar la plantilla comercial de Kreyvi a "+name+" ("+email+")? Confirma que tienes permiso para contactar con este negocio."))return;
  sendingMessage.current=true;setBusy(true);setMessageResult(null);
  try{
   const r=await fetch("/api/local/admin/crm/send-message",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,name,email,permitted:true})});
   const j=await r.json();if(!r.ok||j.queued!==true)throw new Error(j.error||"Sendcorex no confirmó el envío. Consulta el historial.");
   setMessageResult({id,text:"Mensaje aceptado para envío por Sendcorex. La entrega se actualizará en el historial.",error:false});
   setHistoryOpen(true);setRevision(x=>x+1);
  }catch(e){setMessageResult({id,text:e instanceof Error?e.message:"No se pudo confirmar el envío.",error:true});}
  finally{sendingMessage.current=false;setBusy(false);}
 }
 async function save(){
  if(!focus||busy)return;setBusy(true);setError("");setNotice("");
  try{
   const r=await fetch("/api/local/admin/crm",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:focus.id,status:focus.status,notes:focus.notes||""})});
   const j=await r.json();if(!r.ok)throw new Error(j.error);const saved={...focus,...j.contact};setFocus(saved);setData(old=>old?{...old,prospects:old.prospects.map(p=>p.id===saved.id?{...p,status:saved.status,notes:saved.notes}:p)}:old);setRevision(x=>x+1);setNotice("Ficha actualizada.");
  }catch(e){setError(e instanceof Error?e.message:"Error al guardar.");}finally{setBusy(false);}
 }
 const localities=[...new Map(countryRegions.filter(r=>(!state||r.state_code===state)&&(!municipality||r.municipality_code===municipality)&&r.locality_code&&r.city).map(r=>[r.locality_code,r.city])).entries()];
 const total=count?.total,totalPages=count?Math.max(1,Math.ceil(count.total/pageSize)):undefined,shownPage=data?.page??page,shownSize=data?.pageSize??pageSize;
 useEffect(()=>{if(totalPages!==undefined&&page>=totalPages)setPage(totalPages-1);},[totalPages,page]);
 const canNext=totalPages!==undefined?page<totalPages-1:!!data?.hasMore;
 const format=(n:number)=>n.toLocaleString("es-MX");
 function filterColumn(key:string,value:string){setColumnFilters(old=>{const next={...old};if(value)next[key]=value;else delete next[key];return next;});setPage(0);}
 function orderBy(key:string){setDirection(sort===key&&direction==="asc"?"desc":"asc");setSort(key);setPage(0);}
 function clearFilters(){setShowClosed(false);setSearch("");setCountry("");setState("");setMunicipality("");setCity("");setCategory("");setCoverage("");setReview("");setStatus("");setColumnFilters({});setSort("name");setDirection("asc");setPage(0);setJump("");}
 function goPage(n:number){setPage(Math.max(0,totalPages===undefined?n:Math.min(totalPages-1,n)));setJump("");}
 const columns=[["name","Negocio"],["origin","Origen"],["state","Estado geográfico"],["municipality","Municipio"],["city","Localidad"],["neighborhood","Colonia o barrio"],["category","Sector"],["activity","Actividad"],["email","Correo"],["phone","Teléfono"],["address","Dirección"],["website","Web"],["status","Estado comercial"],["review","Revisión"]] as const;
 const textColumns=new Set(["name","origin","activity","email","phone","address","website"]);
 const hasFilters=Boolean(showClosed||search||country||state||municipality||city||category||coverage||review||status||Object.keys(columnFilters).length);
 const pendingCities=[{code:"14039",name:"Guadalajara"},{code:"22014",name:"Querétaro"},{code:"21114",name:"Puebla"}].filter(x=>!regions.some(r=>r.state_code+r.municipality_code===x.code));
 function retryDirectory(){setError("");setOptionsError("");setLoading(true);setOptionsLoading(true);setRevision(v=>v+1);setOptionsRevision(v=>v+1);}
 if(tab==="directory"&&!initialReady){
  if(!loading&&error)return <CrmLoadError title="No se pudo preparar el CRM" message={error} onRetry={retryDirectory}/>;
  return <CrmLoading title="Preparando tu CRM" description="Consultando los primeros negocios en la base de datos."/>;
 }
 return <div className="panel-card crm-workspace">
  <div className="crm-hero"><div><span className="crm-eyebrow">GESTIÓN COMERCIAL</span><h2>CRM comercial</h2><p>Organiza tus negocios, contactos y conversaciones en un solo lugar.</p></div>{tab==="directory"&&<div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" className="button button-dark button-sm" disabled={optionsLoading||!!optionsError} onClick={openCreate}><Plus size={17}/> Añadir contacto</button><button type="button" className="button button-outline button-sm" onClick={()=>{setRevision(v=>v+1);setOptionsRevision(v=>v+1);}} disabled={loading}><RefreshCw size={15}/> Actualizar negocios</button></div>}</div>
  <div style={marketingOnly?{display:"none"}:undefined} className="crm-tabs" role="tablist" aria-label="Secciones del CRM">
   {([{id:"directory",label:"Negocios",icon:Building2},{id:"inbox",label:"Bandeja de entrada",icon:MessageSquare},{id:"mail",label:"Sincronización de correo",icon:Mail},{id:"imports",label:"Importaciones",icon:FolderUp}] as const).map(t=><button key={t.id} type="button" role="tab" aria-selected={tab===t.id} className={tab===t.id?"active":""} onClick={()=>setTab(t.id)}><t.icon size={18}/>{t.label}{t.id==="inbox"&&inbox.unread>0&&<span className="crm-unread-count" aria-label={inbox.unread+" correos sin leer"}>{inbox.unread}</span>}</button>)}
  </div>
  {tab==="directory"&&<>{error&&<div role="alert" className="alert error">{error}</div>}{notice&&<div role="status" className="alert success">{notice}</div>}{optionsError&&<div role="alert" className="alert error">{optionsError}</div>}
  {metricsError&&<p role="status" className="muted">{metricsError} <button type="button" className="inline-table-button" onClick={()=>setRevision(v=>v+1)}>Reintentar</button></p>}
  <div className="crm-metrics" aria-label="Resumen de los resultados filtrados">
   {([{label:"Negocios",n:count?.total,icon:Building2,hint:"Total con los filtros actuales"},{label:"Contactados",n:count?.contacted,icon:Users,hint:"Envío confirmado o contacto registrado comercialmente"},{label:"Por contactar",n:count?.pending_contact,icon:Clock3,hint:"Con correo y estado pendiente; no implica elegibilidad para una campaña"},{label:"Con envío confirmado",n:count?.confirmed_email,icon:Send,hint:"Negocios con al menos un correo aceptado por el destinatario"},{label:"Confirmados últimas 24 h",n:count?.confirmed_24h,icon:CheckCircle2,hint:"Negocios distintos con envío confirmado en las últimas 24 horas"},{label:"Con correo",n:count?.with_email,icon:Mail,hint:"Negocios con dirección registrada"},{label:"Con teléfono",n:count?.with_phone,icon:Phone,hint:"Negocios con teléfono registrado"},{label:"Con web",n:count?.with_website,icon:Globe,hint:"Negocios con sitio web registrado"},{label:"Correos únicos",n:count?.unique_emails,icon:Mail,hint:"Direcciones de correo distintas"},{label:"Revisados",n:count?.reviewed,icon:CheckCircle2,hint:"Contactos con revisión registrada"}] as const).map(m=><div className="crm-metric" key={m.label} title={m.hint}><span><m.icon size={16}/>{m.label}</span><strong>{m.n===undefined?"—":format(m.n)}</strong></div>)}
  </div><p className="crm-metrics-note muted">Indicadores de todos los resultados filtrados, no solo de esta página. Los envíos en cola, fallidos o rebotados no cuentan como confirmados.</p></>}
  {!marketingOnly&&inbox.error&&<small role="status" className="muted" style={{display:"block",marginBottom:8}}>No se ha podido actualizar el contador de correo.</small>}
  {!marketingOnly&&inbox.unread>0&&tab!=="inbox"&&<button type="button" className="button button-outline button-sm" style={{marginBottom:12}} onClick={()=>setTab("inbox")}><Mail size={17}/> {inbox.unread} {inbox.unread===1?"correo sin leer":"correos sin leer"} · Ver bandeja</button>}
  {tab==="inbox"&&!marketingOnly&&<CrmInbox onOpenContact={async id=>{const r=await fetch("/api/local/admin/crm?view=contact&id="+encodeURIComponent(id),{cache:"no-store"});const j=await r.json();if(!r.ok||!j.contact)throw Error(j.error||"No se pudo abrir la ficha.");setHistoryOpen(true);setError("");setFocus(j.contact as Prospect);setTab("directory");}}/>}
  {tab==="mail"&&<><CrmMailSettings sync={mailSync}/><AdminCrmPueblaCampaign onChange={()=>setRevision(v=>v+1)}/><AdminCrmCaracasCampaign/></>}
  {tab==="imports"&&<section className="crm-imports"><h3>Actualización de contactos</h3><p className="muted">Archivos nuevos o modificados pendientes de incorporar a PostgreSQL.</p>{!marketingOnly&&<div className="admin-inspector"><div className="content-heading"><div><h3>León · Guanajuato</h3><p className="muted">DENUE INEGI · municipio 11020 · edición oficial 2025-05. Incluye sectores compatibles, con y sin correo.</p></div></div><p>{optionsLoading?"Consultando importaciones…":options.officialImports?.includes("11020")?"Carga oficial registrada.":regions.some(r=>r.state_code+r.municipality_code==="11020")?"Hay negocios de León, pero no consta la carga oficial completa.":"Carga oficial pendiente."}</p><button type="button" className="button button-dark button-sm" disabled={busy||optionsLoading} onClick={()=>void importOfficial("11020","León")}><Upload size={16}/> {options.officialImports?.includes("11020")?"Consultar carga de León":"Cargar León desde INEGI"}</button><details><summary>Importar un CSV oficial manualmente</summary><p className="muted">Alternativa si INEGI no responde. Selecciona un CSV descomprimido de Guanajuato (máximo 40 MB). Solo se incorporarán los negocios de León.</p><a href="https://www.inegi.org.mx/app/descarga/" target="_blank" rel="noreferrer">Descarga oficial DENUE</a><label className="file-input"><Upload size={16}/> Elegir CSV <input type="file" accept=".csv,text/csv" disabled={busy} onChange={e=>setLeonFile(e.target.files?.[0]||null)}/></label>{leonFile&&<p>{leonFile.name}</p>}<button type="button" className="button button-outline button-sm" disabled={busy||!leonFile} onClick={()=>{if(leonFile&&confirm("¿Importar los negocios compatibles de León de este CSV? No se enviarán correos."))void importOfficial("11020","León",leonFile);}}>Importar CSV de León</button></details></div>}{!marketingOnly&&pendingCities.length>0&&<div className="admin-inspector"><div className="content-heading"><strong>Carga inicial de negocios</strong></div>{pendingCities.map(x=><button key={x.code} type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void importOfficial(x.code,x.name)}><Upload size={16}/> Cargar {x.name}</button>)}</div>}{error&&<div role="alert" className="alert error">{error}</div>}{notice&&<div role="status" className="alert success">{notice}</div>}{!marketingOnly&&<AdminCrmCampaignCsv onSaved={(id,total)=>{clearFilters();setColumnFilters({campaign_batch:id});setBatchCount(String(Math.max(1,Math.min(100,total))));setRevision(x=>x+1);setOptionsRevision(x=>x+1);setNotice("Importación completada: "+total+" fichas asociadas. Revisa los destinatarios antes de enviar.");setTab("directory");}}/>}{!marketingOnly&&<AdminCrmCsvLibrary onSaved={(id,total)=>{setPage(0);setRevision(x=>x+1);setOptionsRevision(x=>x+1);if(id){clearFilters();setColumnFilters({campaign_batch:id});setBatchCount(String(Math.max(1,Math.min(100,total||1))));setNotice("Importación completada: "+total+" fichas asociadas. Revisa los destinatarios antes de enviar.");setTab("directory");}}}/>}</section>}
  <style>{`
   .crm-workspace{min-width:0}
   .crm-hero{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:4px 0 16px}
   .crm-hero h2{margin:4px 0;font-size:1.65rem;letter-spacing:-.035em}
   .crm-hero p{margin:4px 0;color:var(--muted,#64748b);font-size:.9rem}
   .crm-eyebrow{font-size:.68rem;font-weight:700;letter-spacing:.13em;color:var(--muted,#64748b)}
   .crm-tabs{display:flex;gap:6px;overflow-x:auto;border-bottom:1px solid var(--border,#e2e8f0);margin-bottom:20px}
   .crm-tabs button{display:flex;align-items:center;gap:8px;white-space:nowrap;padding:12px 14px;border:0;border-bottom:2px solid transparent;background:transparent;color:inherit;cursor:pointer;font:inherit;font-weight:600;font-size:.86rem;opacity:.72}
   .crm-unread-count{background:var(--color-brand-900,#57233d);color:white;border-radius:20px;min-width:22px;text-align:center;padding:2px 6px;font-size:.75rem;font-weight:700}
   .crm-tabs button.active{border-bottom-color:currentColor;opacity:1}
   .crm-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 8px}
    .crm-metrics-note{font-size:.75rem;margin:0 0 16px}
    .crm-metric span{min-height:32px}
   .crm-metric{border:1px solid var(--border,#e2e8f0);border-radius:12px;padding:14px;min-width:0;background:var(--card,#fff)}
   .crm-metric span{display:flex;align-items:center;gap:7px;font-size:.78rem;color:var(--muted,#64748b)}
   .crm-metric strong{display:block;font-size:1.55rem;letter-spacing:-.04em;font-variant-numeric:tabular-nums;margin-top:8px}
   .crm-filter-box{container-type:inline-size;min-width:0;max-width:100%;background:var(--color-brand-100,#f8eef1);border:1px solid var(--color-bg-2,#e8dce1);border-radius:16px;padding:16px 18px;margin:16px 0 18px}
   .crm-filter-heading{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;flex-wrap:wrap;color:var(--color-brand-900,#57233d);font-size:.85rem;font-weight:700}
   .crm-filter-heading>div{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
   .crm-filter-heading .crm-filter-state{font-size:.75rem;font-weight:600;opacity:.8}
   .crm-filter-heading .button{height:34px;min-height:34px;padding:0 12px;border-radius:8px;font-size:.75rem;gap:6px;flex-shrink:0;transform:none}
   .crm-workspace .crm-list-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 14px;align-items:start;padding:0;margin:0}
   .crm-workspace .crm-filter-search{margin:14px 0 16px}
   .crm-workspace .crm-filter-field{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:18px 42px;gap:6px;min-width:0;max-width:100%;margin:0;font-size:.8rem;font-weight:700;color:var(--color-brand-900,#57233d);line-height:18px}
   .crm-workspace .crm-filter-field>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
   .crm-workspace .crm-filter-field select,.crm-workspace .crm-filter-input{display:block;background:#fff;border:1px solid #d8c6cf;border-radius:9px;height:42px;min-height:42px;max-height:42px;width:100%;min-width:0;max-width:100%;margin:0;padding:0 10px;font-size:.82rem;font-weight:500;line-height:normal;color:#38232e;box-shadow:none}
   .crm-workspace .crm-filter-field select{padding-right:26px;text-overflow:ellipsis}
   .crm-workspace .crm-filter-field select:disabled{opacity:.55;background:#f6f2f4;cursor:not-allowed}
   .crm-workspace .crm-filter-search-control{position:relative;display:flex;align-items:center;min-width:0;width:100%}
   .crm-workspace .crm-filter-search-control svg{position:absolute;left:12px;pointer-events:none;color:var(--color-brand,#783752)}
   .crm-workspace .crm-filter-search-control .crm-filter-input{padding-left:38px}
   .crm-workspace .crm-filter-field select:focus,.crm-workspace .crm-filter-input:focus,.crm-workspace .crm-column-filter:focus{outline:2px solid var(--color-brand-300,#ba849c);outline-offset:1px}
   @container (max-width:620px){.crm-workspace .crm-list-filters{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
   @container (max-width:340px){.crm-workspace .crm-list-filters{grid-template-columns:minmax(0,1fr)}}
   .crm-workspace .crm-table-shell .data-table thead th{background:var(--color-brand-900,#57233d);color:#fff;border-color:#ffffff20;vertical-align:top}
   .crm-workspace .crm-table-shell .data-table thead th[aria-sort="ascending"],.crm-workspace .crm-table-shell .data-table thead th[aria-sort="descending"]{background:var(--color-brand,#783752)}
   .crm-workspace .crm-table-shell .data-table thead th button{color:#fff}
   .crm-workspace .crm-table-shell .crm-column-filter{background:#fff;color:#38232e;border-color:#ffffff55;border-radius:7px;min-height:29px}
   .crm-workspace .crm-table-shell tbody tr:nth-child(even){background:#faf7f8}
   .crm-workspace .crm-table-shell tbody tr:hover{background:var(--color-brand-100,#f8eef1)}
   .crm-activity{display:grid;gap:5px;min-width:145px;font-size:.77rem}
   .crm-activity strong{color:var(--color-brand-900,#57233d)}
   .crm-activity .crm-inbound{color:#166534;font-weight:700}
   .crm-sync-panel{border:1px solid var(--line,#ddd);border-radius:14px;padding:20px}
   .crm-sync-status{display:grid;gap:8px;background:var(--color-brand-100,#f8eef1);padding:16px;border-radius:10px;margin:12px 0}
   .crm-sync-status>div{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:.82rem}
   .crm-contact-history{border-top:1px solid var(--line,#ddd);padding-top:16px;margin-top:12px}
   .crm-contact-history h3{display:flex;align-items:center;gap:8px;letter-spacing:-.025em}
   .crm-history-item{border:1px solid var(--line,#ddd);border-radius:10px;margin:8px 0;padding:10px;background:#fff}
   .crm-history-item summary{display:flex;align-items:flex-start;gap:10px;cursor:pointer;list-style:none}
   .crm-history-item summary span:last-child{display:grid;gap:4px;min-width:0;overflow-wrap:anywhere}
   .crm-history-item small{font-size:.73rem;color:var(--muted,#64748b)}
   .crm-history-item p{margin:12px 0 0;font-size:.85rem}
   .crm-history-icon{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;flex-shrink:0;background:var(--color-brand-100,#f8eef1);color:var(--color-brand-900,#57233d)}
   .crm-history-icon.inbound{background:#e7f4e9;color:#166534}
   @media(max-width:700px){.crm-filter-box{padding:12px}}
   .crm-workspace .crm-table-shell{border:1px solid var(--border,#e2e8f0);border-radius:12px;overflow:hidden}
   .crm-workspace .crm-table-shell td{padding:12px 10px;font-size:.82rem}
   .crm-workspace .crm-table-shell tbody tr:hover{background:rgba(125,125,125,.07)}
   .crm-workspace .crm-table-shell th{padding:12px 10px}
   .crm-stage{display:inline-block;border:1px solid var(--border,#d5d5d5);border-radius:999px;padding:4px 8px;white-space:nowrap;font-size:.73rem;font-weight:600}
   .crm-stage[data-stage="interested"],.crm-stage[data-stage="converted"]{color:#15803d;background:rgba(22,163,74,.08)}
   .crm-stage[data-stage="do_not_contact"],.crm-stage[data-stage="discarded"]{color:#b91c1c;background:rgba(220,38,38,.08)}
   .crm-inspector-wrap{position:fixed;inset:0;z-index:70;background:#0005;display:flex;justify-content:flex-end}
   .crm-inspector-wrap .admin-inspector{background:var(--card,#fff);width:min(100%,520px);height:100%;margin:0;border-radius:0;padding:24px;overflow:auto;box-shadow:-12px 0 30px #0002}
   @media(max-width:700px){.crm-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.crm-metric{padding:12px}.crm-metric strong{font-size:1.3rem}.crm-hero h2{font-size:1.35rem}.crm-tabs button{padding:10px}}
   @keyframes crm-list-spin{to{transform:rotate(360deg)}}
   .crm-list-spinner{animation:crm-list-spin .8s linear infinite;flex-shrink:0}
   .crm-map-toggle{min-height:44px;padding:10px 18px;font-weight:700;gap:9px;box-shadow:0 2px 8px #57233d26}
   .crm-contact-card{display:grid;gap:20px;align-content:start}
   .crm-contact-card h2{font-size:1.45rem;line-height:1.25;margin:0;overflow-wrap:anywhere}
   .crm-contact-card h3{font-size:1rem;margin:0 0 10px}
   .crm-contact-card .crm-contact-section{border:1px solid var(--color-bg-2,#e8dce1);border-radius:14px;padding:16px;min-width:0}
   .crm-contact-card .crm-contact-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
   .crm-contact-card .crm-contact-heading>div{min-width:0;display:grid;gap:7px}
   .crm-contact-card .crm-contact-line{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid var(--color-bg-2,#e8dce1)}
   .crm-contact-card .crm-contact-line>svg{flex-shrink:0;margin-top:3px;color:var(--color-brand,#783752)}
   .crm-contact-card .crm-contact-line>div{min-width:0;display:grid;gap:3px;overflow-wrap:anywhere}
   .crm-contact-card .crm-contact-line small{font-weight:600;color:var(--muted,#64748b)}
   .crm-contact-card .crm-contact-line a{color:var(--color-brand,#783752);font-weight:600;overflow-wrap:anywhere;text-decoration:underline}
   .crm-contact-card .crm-contact-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
   .crm-contact-card .crm-contact-actions .button{flex:1;justify-content:center;min-height:42px}
   .crm-contact-card textarea{min-height:125px;resize:vertical}
   .crm-contact-card .crm-contact-save{width:100%;min-height:44px;justify-content:center}
   .crm-contact-card .crm-contact-history{padding-top:0;border:0;margin:8px 0 0}
   @media(max-width:520px){.crm-inspector-wrap .admin-inspector{padding:18px}.crm-map-toggle{width:100%;justify-content:center}}
   .crm-list-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:12px 0}
   .crm-table-shell{position:relative;min-height:100px}
   .crm-table-shell .table-wrap{max-height:65vh;overflow:auto;max-width:100%}
   .crm-table-top-scroll{overflow-x:auto;overflow-y:hidden;height:18px;max-width:100%;border-bottom:1px solid var(--border,#ddd)}
   .crm-table-top-scroll>div{height:1px}
   .crm-workspace .crm-table-shell .data-table{table-layout:fixed;width:2860px;min-width:2860px}
   .crm-workspace .crm-table-shell .data-table td,.crm-workspace .crm-table-shell .data-table th{box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;min-width:0;max-width:none}
   .crm-workspace .crm-table-shell .data-table th button{white-space:normal;text-align:left;max-width:100%}
   .crm-workspace .crm-table-shell .crm-column-filter{box-sizing:border-box;min-width:0;max-width:100%}
   .crm-workspace .crm-table-shell .crm-stage{white-space:normal}
   .crm-workspace .crm-table-shell .crm-activity{min-width:0}
   .crm-table-shell th{position:sticky;top:0;z-index:1;background:var(--card,#fff)}
   .crm-table-shell th button{display:inline-flex;align-items:center;gap:6px;color:inherit;background:none;border:0;font:inherit;font-weight:600;cursor:pointer;padding:0;white-space:nowrap}
   .crm-column-filter{display:block;min-width:115px;width:100%;font-size:.78rem;margin-top:8px;padding:5px 7px;border:1px solid var(--border,#d5d5d5);border-radius:6px;background:transparent;color:inherit}
   .crm-table-shell td{vertical-align:top;max-width:260px;overflow-wrap:anywhere}
   .crm-table-shell td small{display:block}
   .crm-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:16px 0 0;padding:16px 12px;border-top:1px solid var(--color-bg-2);border-radius:0 0 16px 16px;background:var(--color-surface);min-width:0;max-width:100%;box-sizing:border-box}
   .crm-pagination-group{display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:100%;min-width:0}
   .crm-pagination-group select,.crm-pagination-group input{max-width:100px}
   .crm-pagination-group button{display:inline-flex;align-items:center;gap:4px;min-width:32px;justify-content:center}
  `}</style>
  {tab==="directory"&&<>{optionsLoading&&<small role="status" className="crm-inline-progress"><Loader2 size={15} className="crm-list-spinner"/> Actualizando filtros…</small>}<div className="crm-filter-box"><div className="crm-filter-heading"><div><strong>Filtrar negocios</strong><span className="crm-filter-state">{hasFilters?"Filtros activos":"Todos los negocios"}</span>{((options.closedCount||0)>0||showClosed)&&<label style={{display:"inline-flex",alignItems:"center",gap:6}}><KreyviSwitch checked={showClosed} onChange={e=>{setShowClosed(e.target.checked);setPage(0);}}/> Mostrar negocios cerrados</label>}</div><button type="button" className="button button-outline button-sm" onClick={clearFilters}><X size={15}/> Limpiar filtros</button></div><div className="crm-filter-search"><label className="crm-filter-field"><span>Buscar</span><span className="crm-filter-search-control"><Search size={17}/><input className="crm-filter-input" aria-label="Buscar prospectos" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}} placeholder="Negocio, correo, teléfono…"/></span></label></div><div className="crm-list-filters">
   <>{!marketingOnly&&<label className="crm-filter-field"><span>Importación CSV</span><select value={columnFilters.campaign_batch||""} onChange={e=>{const id=e.target.value;clearFilters();if(id){setColumnFilters({campaign_batch:id});setBatchCount("100");}}}><option value="">Todas las importaciones</option>{(options.campaignBatches||[]).map(b=><option key={b.id} value={b.id}>{b.filename} · {new Date(b.created_at).toLocaleString("es-ES")}</option>)}</select></label>}</><label className="crm-filter-field"><span>País</span><select value={country} onChange={e=>{setCountry(e.target.value);setState("");setMunicipality("");setCity("");setPage(0)}}><option value="">Todos</option>{[...new Set(regions.map(r=>r.country_code).filter(Boolean))].sort((a,b)=>countryName(a).localeCompare(countryName(b),"es")).map(code=><option key={code} value={code}>{countryName(code)}</option>)}</select></label><label className="crm-filter-field"><span>Estado</span><select value={state} onChange={e=>{setState(e.target.value);setMunicipality("");setCity("");setPage(0)}}><option value="">Todos</option>{states.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
   <label className="crm-filter-field"><span>Municipio</span><select value={municipality} disabled={!state&&!country} onChange={e=>{setMunicipality(e.target.value);setCity("");setPage(0)}}><option value="">Todos</option>{municipalities.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
   <label className="crm-filter-field"><span>Localidad</span><select value={city} disabled={!municipality&&!country&&!state} onChange={e=>{setCity(e.target.value);setPage(0)}}><option value="">Todas</option>{localities.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
   <label className="crm-filter-field"><span>Colonia o barrio</span><span className="crm-filter-search-control"><Search size={17}/><input className="crm-filter-input" value={columnFilters.neighborhood||""} onChange={e=>filterColumn("neighborhood",e.target.value)} placeholder="Buscar colonia o barrio…"/></span></label>
   <label className="crm-filter-field"><span>Sector</span><select value={category} onChange={e=>{setCategory(e.target.value);setPage(0)}}><option value="">Todos</option><option value="pilot_food">Restauración, cafeterías y heladerías</option>{options.categories.map(c=><option key={c.category}>{c.category}</option>)}</select></label>
   <label className="crm-filter-field"><span>Correo</span><select value={coverage} onChange={e=>{setCoverage(e.target.value);setPage(0)}}><option value="">Todos</option><option value="available">Con correo publicado</option><option value="missing">Sin correo localizado</option><option value="web">Con fuente externa registrada</option></select></label>
   <label className="crm-filter-field"><span>Teléfono</span><select value={columnFilters.has_phone||""} onChange={e=>filterColumn("has_phone",e.target.value)}><option value="">Todos</option><option value="yes">Con teléfono</option><option value="no">Sin teléfono</option></select></label>
   <label className="crm-filter-field"><span>Web</span><select value={columnFilters.has_website||""} onChange={e=>filterColumn("has_website",e.target.value)}><option value="">Todas</option><option value="yes">Con web</option><option value="no">Sin web</option></select></label>
   {([{key:"instagram",label:"Instagram"},{key:"facebook",label:"Facebook"},{key:"whatsapp",label:"WhatsApp"}]).map(f=><label className="crm-filter-field" key={f.key}><span>{f.label}</span><select value={columnFilters["has_"+f.key]||""} onChange={e=>filterColumn("has_"+f.key,e.target.value)}><option value="">Todos</option><option value="yes">Con {f.label}</option><option value="no">Sin {f.label}</option></select></label>)}
   <label className="crm-filter-field"><span>Estado comercial</span><select value={status} onChange={e=>{setStatus(e.target.value);setPage(0)}}><option value="">Todos</option>{Object.entries(stages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
   <label className="crm-filter-field"><span>Revisión</span><select value={review} onChange={e=>{setReview(e.target.value);setPage(0)}}><option value="">Todas</option>{Object.entries(reviewStages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
  </div></div>
  <div className="crm-list-header">
   <span className="muted" aria-live="polite">{count?format(count.total):"—"} negocios · {count?format(count.with_email):"—"} con correo · {count?format(count.unique_emails):"—"} correos únicos{hasFilters?" · filtros activos":""}</span>
   <button type="button" className="button button-dark crm-map-toggle" aria-expanded={showMap} onClick={()=>setShowMap(v=>!v)}><MapPinned size={21}/>{showMap?"Ocultar mapa":"Ver mapa de negocios"}</button>
  </div>
  {!marketingOnly&&<section className="admin-inspector" aria-label="Envío por lote" style={{marginBottom:12}}>
   <div style={{display:"flex",gap:12,alignItems:"end",flexWrap:"wrap"}}>
    <label className="crm-filter-field" style={{width:150}}><span>Correos a enviar</span><input className="crm-filter-input" type="number" min={1} max={100} step={1} value={batchCount} disabled={busy} onChange={e=>{setBatchCount(e.target.value);setBatchPermitted(false);setBatchPreview(null);}}/></label>
    <button type="button" className="button button-dark button-sm" disabled={busy||!batchCountValid} onClick={()=>void previewBatch()}><Send size={16}/> Preparar envío</button>
    {batchRunning&&<button type="button" className="button button-outline button-sm" onClick={()=>{batchStop.current=true;}}>Detener pendientes</button>}
   </div>
   <p className="muted" style={{margin:"8px 0"}}>Selecciona los primeros correos elegibles del listado filtrado, en el orden actual, desde la primera página. Omite direcciones repetidas, excluidas y contactos con intentos anteriores.</p>
   {batchNotice&&<p role={batchFailed?"alert":"status"} className="muted">{batchNotice}</p>}
   {batchCurrent&&batchCurrent.recipients.length>0&&<div>
    <strong>{batchCurrent.recipients.length} de {batchLimit} destinatarios seleccionados</strong>
    <ol style={{maxHeight:220,overflowY:"auto",paddingLeft:26}}>{batchCurrent.recipients.map(r=><li key={r.id}>{r.name} — {r.email}</li>)}</ol>
    <label style={{display:"flex",gap:8,alignItems:"start",marginBottom:12}}><input type="checkbox" checked={batchPermitted} disabled={busy} onChange={e=>setBatchPermitted(e.target.checked)}/> Confirmo que he revisado estos destinatarios y tengo permiso para enviarles la comunicación comercial.</label>
    <button type="button" className="button button-dark button-sm" disabled={busy||!batchPermitted} onClick={()=>void sendBatch()}><Send size={16}/> Enviar {batchCurrent.recipients.length} correos</button>
    <button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>{setBatchPreview(null);setBatchPermitted(false);}}>Cancelar</button>
   </div>}
  </section>}
  {showMap&&<CrmMap key={revision} allowSendMessage={!marketingOnly} query={new URLSearchParams({show_closed:showClosed?"1":"0",country_code:country,state_code:state,municipality_code:municipality,locality_code:city,category,status,coverage,review,q:search,...columnFilters}).toString()}/>}
  <div className="crm-results-status" role="status">{loading?<span className="crm-inline-progress"><Loader2 size={15} className="crm-list-spinner"/> Actualizando resultados…</span>:<span>{error?"No se han actualizado los resultados.":"Resultados del directorio"}</span>}</div>
  <div className="crm-table-shell" aria-busy={loading}>
   <div className="crm-table-top-scroll" ref={topScroll} tabIndex={0} aria-label="Desplazamiento horizontal superior" onScroll={e=>{if(tableScroll.current&&tableScroll.current.scrollLeft!==e.currentTarget.scrollLeft)tableScroll.current.scrollLeft=e.currentTarget.scrollLeft;}}><div style={{width:scrollWidth}}/></div>
   <div className="table-wrap" ref={tableScroll} onScroll={e=>{if(topScroll.current&&topScroll.current.scrollLeft!==e.currentTarget.scrollLeft)topScroll.current.scrollLeft=e.currentTarget.scrollLeft;}}><table className="data-table"><colgroup>{columns.map(([key])=><col key={key} style={{width:({name:230,origin:150,state:150,municipality:150,city:180,neighborhood:180,category:190,activity:250,email:250,phone:150,address:280,website:230,status:170,review:170} as Record<string,number>)[key]}}/>)}<col style={{width:190}}/><col style={{width:90}}/></colgroup><thead><tr>{columns.map(([key,label])=><th key={key} scope="col" aria-sort={sort===key?(direction==="asc"?"ascending":"descending"):"none"}>
    <button type="button" title={"Ordenar por "+label} onClick={()=>orderBy(key)}>{label}{sort===key?(direction==="asc"?<ArrowUp size={14}/>:<ArrowDown size={14}/>):<ArrowUpDown size={14} opacity={.5}/>}</button>
    {textColumns.has(key)&&<input className="crm-column-filter" aria-label={"Filtrar "+label} placeholder="Filtrar…" value={columnFilters["filter_"+key]||""} onChange={e=>filterColumn("filter_"+key,e.target.value)}/>}
    {key==="state"&&<select className="crm-column-filter" aria-label="Filtrar estado geográfico" value={state} onChange={e=>{setState(e.target.value);setMunicipality("");setCity("");setPage(0)}}><option value="">Todos</option>{states.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>}
    {key==="municipality"&&<select className="crm-column-filter" aria-label="Filtrar municipio" value={municipality} disabled={!state&&!country} onChange={e=>{setMunicipality(e.target.value);setCity("");setPage(0)}}><option value="">Todos</option>{municipalities.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>}
    {key==="city"&&<select className="crm-column-filter" aria-label="Filtrar localidad" value={city} disabled={!municipality&&!country&&!state} onChange={e=>{setCity(e.target.value);setPage(0)}}><option value="">Todas</option>{localities.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>}
    {key==="neighborhood"&&<input className="crm-column-filter" aria-label="Filtrar colonia o barrio" placeholder="Filtrar…" value={columnFilters.neighborhood||""} onChange={e=>filterColumn("neighborhood",e.target.value)}/>}
    {key==="category"&&<select className="crm-column-filter" aria-label="Filtrar sector" value={category} onChange={e=>{setCategory(e.target.value);setPage(0)}}><option value="">Todos</option><option value="pilot_food">Restauración, cafeterías y heladerías</option>{options.categories.map(c=><option key={c.category}>{c.category}</option>)}</select>}
    {key==="status"&&<select className="crm-column-filter" aria-label="Filtrar estado comercial" value={status} onChange={e=>{setStatus(e.target.value);setPage(0)}}><option value="">Todos</option>{Object.entries(stages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>}
    {key==="review"&&<select className="crm-column-filter" aria-label="Filtrar revisión" value={review} onChange={e=>{setReview(e.target.value);setPage(0)}}><option value="">Todas</option>{Object.entries(reviewStages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>}
   </th>)}<th scope="col">Actividad de correo</th><th scope="col">Ficha</th></tr></thead>
   <tbody style={{opacity:loading?0.7:1}}>{data?.prospects.map(p=><tr key={p.id}>
    <td><strong>{p.name}</strong>{p.closed_at&&<small>Cerrado definitivamente</small>}</td><td>{p.origin||"Kreyvi"}</td><td>{p.state}</td><td>{p.municipality}</td><td>{p.city||"—"}</td><td>{p.neighborhood||"—"}</td><td>{p.category}</td><td>{p.activity||"—"}</td>
    <td>{p.public_email||p.email||"Sin correo"}{p.public_email&&<small>Fuente externa</small>}</td><td>{p.phone||"—"}</td><td>{p.address||"—"}</td><td>{p.website||"—"}{p.instagram&&<small>Instagram: {p.instagram}</small>}{p.facebook&&<small>Facebook: {p.facebook}</small>}{p.whatsapp&&<small>WhatsApp: {p.whatsapp}</small>}</td><td><span className="crm-stage" data-stage={p.status}>{p.closed_at?"Cerrado definitivamente":stages[p.status]||p.status}</span></td><td>{reviewStages[p.contact_review]||p.contact_review||"—"}</td>
    <td><div className="crm-activity">{p.last_sent_at?<><strong>{p.sent_count||0} enviado(s)</strong><small>Último: {new Date(p.last_sent_at).toLocaleDateString("es-MX")}</small></>:p.last_attempt_at?<small>Intento de envío: {new Date(p.last_attempt_at).toLocaleDateString("es-MX")}</small>:<small>Sin envíos registrados</small>}{p.last_received_at&&<small className="crm-inbound">Recibido: {new Date(p.last_received_at).toLocaleDateString("es-MX")}</small>}</div></td>
    <td><button type="button" className="inline-table-button" disabled={loading} onClick={()=>{setHistoryOpen(true);setError("");setFocus({...p});}}>Abrir</button></td>
   </tr>)}</tbody></table></div>

   {!loading&&data&&!data.prospects.length&&<p className="muted" role="status">No hay prospectos con estos filtros. {hasFilters&&<button type="button" className="inline-table-button" onClick={clearFilters}>Limpiar filtros</button>}</p>}
  </div>
  <div className="crm-pagination">
   <label className="crm-pagination-group">Resultados por página <select aria-label="Resultados por página" value={pageSize} onChange={e=>{setPageSize(Number(e.target.value));setPage(0);setJump("")}}>{[25,50,100,200].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
   <span className="muted">{data?.prospects.length?format(shownPage*shownSize+1)+"–"+format(shownPage*shownSize+data.prospects.length):"0"}{total!==undefined?" de "+format(total):""} resultados</span>
   <div className="crm-pagination-group">
    <button type="button" className="button button-outline button-sm" aria-label="Primera página" title="Primera página" disabled={loading||page===0} onClick={()=>goPage(0)}><ChevronsLeft size={16}/></button>
    <button type="button" className="button button-outline button-sm" aria-label="Página anterior" disabled={loading||page===0} onClick={()=>goPage(page-1)}><ChevronLeft size={16}/></button>
    <span>Página {format(shownPage+1)}{totalPages!==undefined?" de "+format(totalPages):""}</span>
    <button type="button" className="button button-outline button-sm" aria-label="Página siguiente" disabled={loading||!canNext} onClick={()=>goPage(page+1)}><ChevronRight size={16}/></button>
    <button type="button" className="button button-outline button-sm" aria-label="Última página" title="Última página" disabled={loading||totalPages===undefined||!canNext} onClick={()=>{if(totalPages!==undefined)goPage(totalPages-1);}}><ChevronsRight size={16}/></button>
   </div>
   <form className="crm-pagination-group" onSubmit={e=>{e.preventDefault();const n=Number(jump);if(totalPages!==undefined&&Number.isInteger(n)&&n>=1&&n<=totalPages)goPage(n-1);}}>
    <label htmlFor="crm-page-jump">Ir a página</label><input id="crm-page-jump" type="number" min={1} max={totalPages} value={jump} onChange={e=>setJump(e.target.value)} disabled={loading||totalPages===undefined||totalPages===1} placeholder={String(shownPage+1)}/>
    <button type="submit" className="button button-outline button-sm" disabled={loading||totalPages===undefined||!jump||Number(jump)<1||Number(jump)>totalPages}>Ir</button>
   </form>
  </div>
  {creating&&<div className="crm-inspector-wrap" onClick={e=>{if(e.target===e.currentTarget&&!busy)setCreating(false);}}><div className="admin-inspector crm-contact-card" role="dialog" aria-modal="true" aria-label="Añadir contacto"><div className="crm-contact-heading"><div><h2>Añadir contacto</h2><p className="muted">Solo necesitas los datos básicos del negocio.</p></div><button type="button" className="inline-table-button" disabled={busy} aria-label="Cerrar" onClick={()=>setCreating(false)}><X size={22}/></button></div>
 <form className="crm-contact-section form-stack" onSubmit={e=>{e.preventDefault();void createContact();}}>
 <label>Nombre del negocio<input autoFocus required maxLength={240} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
 <label>Localidad<select required value={draft.region} onChange={e=>setDraft({...draft,region:e.target.value})}><option value="">Seleccionar localidad</option>{createRegions.map(r=><option key={regionKey(r)} value={regionKey(r)}>{r.city} · {r.state}</option>)}</select></label>
 <label>Sector<select required value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}><option value="">Seleccionar sector</option>{categoriesForCreate.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Colonia o barrio<input maxLength={200} value={draft.neighborhood} onChange={e=>setDraft({...draft,neighborhood:e.target.value})} placeholder="Si la conoces"/></label>
 <label>Teléfono (opcional)<input type="tel" maxLength={80} value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})}/></label>
 <label>Correo (opcional)<input type="email" maxLength={254} value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})}/></label>
 <details><summary>Más datos (opcional)</summary><div className="form-stack"><label>Dirección<input maxLength={500} value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})}/></label><label>Web<input maxLength={500} value={draft.website} onChange={e=>setDraft({...draft,website:e.target.value})}/></label><label>Instagram<input maxLength={500} value={draft.instagram} onChange={e=>setDraft({...draft,instagram:e.target.value})}/></label><label>Notas<textarea maxLength={2000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label></div></details>
 <small className="muted">El origen se registra automáticamente. Si tu acceso está limitado a una colonia, indícala tal como aparece en tu zona.</small>
 {createError&&<p role="alert" className="alert error">{createError}</p>}
 <button type="submit" disabled={busy} className="button button-dark">{busy?"Guardando…":"Crear contacto"}</button></form></div></div>}
   {focus&&<div className="crm-inspector-wrap" onClick={e=>{if(e.target===e.currentTarget&&!busy)setFocus(null);}}><div className="admin-inspector crm-contact-card" role="dialog" aria-modal="true" aria-label="Ficha del negocio">
   <div className="crm-contact-heading"><div><span className="crm-eyebrow">FICHA DEL NEGOCIO</span><h2>{focus.name}</h2><span className="muted">{focus.category}{focus.activity&&focus.activity!==focus.category?" · "+focus.activity:""}</span><span><span className="crm-stage" data-stage={focus.status}>{focus.closed_at?"Cerrado definitivamente":stages[focus.status]||focus.status}</span></span></div><button type="button" className="inline-table-button" disabled={busy} aria-label="Cerrar ficha" onClick={()=>setFocus(null)}><X size={22}/></button></div>
   <section className="crm-contact-section"><h3>Datos de contacto</h3><p className="muted">Origen: {focus.origin||"Kreyvi"}</p>
    <div className="crm-contact-line"><Phone size={18}/><div><small>Teléfono</small>{phoneLink(focus.phone)&&!focus.closed_at&&focus.status!=="do_not_contact"?<a href={phoneLink(focus.phone)}>{focus.phone}</a>:<span>{focus.phone||"No disponible"}</span>}</div></div>
    <div className="crm-contact-line"><Mail size={18}/><div><small>Correo electrónico</small>{contactEmail(focus)&&!focus.closed_at&&focus.status!=="do_not_contact"?<a href={"mailto:"+contactEmail(focus)}>{contactEmail(focus)}</a>:<span>{focus.public_email||focus.email||"No disponible"}</span>}</div></div>
    <div className="crm-contact-line"><Globe size={18}/><div><small>Página web</small>{safeWebsite(focus.website)?<a href={safeWebsite(focus.website)} target="_blank" rel="noopener noreferrer">{focus.website} <ExternalLink size={13}/></a>:<span>{focus.website||"No disponible"}</span>}</div></div>
    {([{kind:"instagram",label:"Instagram",value:focus.instagram},{kind:"facebook",label:"Facebook",value:focus.facebook},{kind:"whatsapp",label:"WhatsApp",value:focus.whatsapp}] as const).map(f=>{const href=focus.closed_at||focus.status==="do_not_contact"?undefined:socialLink(f.kind,f.value);return <div className="crm-contact-line" key={f.kind}><Globe size={18}/><div><small>{f.label}</small>{href?<a href={href} target="_blank" rel="noopener noreferrer">{f.value} <ExternalLink size={13}/></a>:<span>{f.value||"No disponible"}</span>}</div></div>;})}
    {focus.source_url&&<div className="crm-contact-line"><Globe size={18}/><div><small>Fuente del directorio (sin verificar)</small><a href={safeWebsite(focus.source_url)||undefined} target="_blank" rel="noopener noreferrer">OpenStreetMap <ExternalLink size={13}/></a></div></div>}
    <div className="crm-contact-line"><MapPin size={18}/><div><small>Dirección</small><span>{[focus.address,focus.neighborhood,focus.city,focus.municipality!==focus.city?focus.municipality:"",focus.state].filter(Boolean).join(" · ")||"No disponible"}</span></div></div>
    {!focus.closed_at&&focus.status!=="do_not_contact"&&<div className="crm-contact-actions">{phoneLink(focus.phone)&&<a className="button button-dark button-sm" href={phoneLink(focus.phone)}><Phone size={16}/> Llamar</a>}{contactEmail(focus)&&<a className="button button-outline button-sm" href={"mailto:"+contactEmail(focus)}><Mail size={16}/> Enviar correo</a>}{!marketingOnly&&contactEmail(focus)&&["qualified","pending_review"].includes(focus.status)&&<button type="button" className="button button-dark button-sm" disabled={busy||!!focus.last_attempt_at||!!focus.last_sent_at||!!(messageResult?.id===focus.id&&!messageResult.error)} onClick={()=>void sendLeadMessage()}><Send size={16}/>{sendingMessage.current?"Enviando…":"Enviar mensaje"}</button>}</div>}
    {!marketingOnly&&messageResult?.id===focus.id&&<p role={messageResult.error?"alert":"status"} className={messageResult.error?"alert error":"muted"}>{messageResult.text}</p>}
    {focus.status==="do_not_contact"&&<p className="alert error">Este negocio está marcado como No contactar.</p>}
   </section>
   <CrmOsmDetails data={focus.source_data} blocked={!!focus.closed_at||focus.status==="do_not_contact"}/>
   <form className="crm-contact-section form-stack" onSubmit={e=>{e.preventDefault();void save();}}><h3>Seguimiento comercial</h3>
    <label>Estado<select disabled={busy||!!focus.closed_at||data?.prospects.find(p=>p.id===focus.id)?.status==="do_not_contact"} value={focus.status} onChange={e=>setFocus({...focus,status:e.target.value})}>{Object.entries(stages).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
    <label>Notas<textarea disabled={busy} maxLength={2000} value={focus.notes||""} placeholder="Resultado de la llamada, próximos pasos, persona de contacto…" onChange={e=>setFocus({...focus,notes:e.target.value})}/></label>
    {error&&<p role="alert" className="alert error">{error}</p>}{notice==="Ficha actualizada."&&<p role="status" className="muted">{notice}</p>}
    <button type="submit" className="button button-dark crm-contact-save" disabled={busy||!!focus.closed_at}><CheckCircle2 size={18}/>{busy?"Guardando…":"Guardar cambios"}</button>
    {!focus.closed_at&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>void closeContact()}>Marcar como cerrado definitivamente</button>}{focus.closed_at&&<p className="muted">Cerrado definitivamente. La ficha y el historial se conservan.</p>}
   </form>
   {!marketingOnly&&<section className="crm-contact-section"><button type="button" className="button button-outline button-sm" aria-expanded={historyOpen} onClick={()=>setHistoryOpen(v=>!v)}><MessageSquare size={16}/>{historyOpen?"Ocultar historial":"Ver historial de correo"}</button>{historyOpen&&<CrmContactHistory key={focus.id} id={focus.id} revision={revision} blocked={!!focus.closed_at||focus.status==="do_not_contact"}/>}</section>}
  </div></div>}
  </>}
 </div>;
}
