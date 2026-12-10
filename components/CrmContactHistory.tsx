"use client";
import {useCallback,useEffect,useState,useRef} from "react";
import {Mail,RefreshCw,ArrowUpRight,ArrowDownLeft} from "lucide-react";
import {CrmMessageActions} from "./CrmInbox";
type SyncState={source:string;last_finished:string|null;window_end:string|null;last_error:string|null;started_at:string|null};
type Status={connected:boolean;email?:string;logsConnected?:boolean;states?:SyncState[]};
type Message={mailbox:string;source:string;external_id:string;correspondent:string;direction:string;occurred_at:string;subject:string;body_text:string;delivery_status:string;is_read:boolean;can_reply:boolean};
async function request(query="",body?:object){
 const r=await fetch("/api/local/admin/crm/history"+query,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 const data=await r.json();if(!r.ok)throw new Error(data.error||"No se pudo acceder al historial.");return data;
}
const fmt=(d:string)=>new Date(d).toLocaleString("es-MX",{dateStyle:"medium",timeStyle:"short"});
const labels:Record<string,string>={received:"Recibido",queued:"En cola de envío",sent_unconfirmed:"Enviado · entrega pendiente de confirmar",delivered:"Aceptado por destinatario",bounced:"Rebotado",spam:"Rechazado por spam",rate_limited:"Límite de envío",not_sent:"No enviado",unknown:"Estado desconocido"};
export function useCrmMailSync(onChange:()=>void,enabled=true){
 const [status,setStatus]=useState<Status|null>(null),[error,setError]=useState(""),[syncing,setSyncing]=useState(false);
 const busy=useRef(false),callback=useRef(onChange),fingerprint=useRef("");callback.current=onChange;
 const refresh=useCallback(async()=>{const d=await request() as Status;setStatus(d);
  const next=JSON.stringify((d.states||[]).map(s=>[s.source,s.started_at,s.last_finished,s.window_end]));
  if(fingerprint.current&&fingerprint.current!==next)callback.current();fingerprint.current=next;
  return d;
 },[]);
 const run=useCallback(async()=>{
  if(busy.current)return;busy.current=true;setSyncing(true);
  try{
   const d=await refresh();if(!d.connected)return;
   const sources=d.logsConnected?["inbox","sent","archive","logs"]:["inbox","sent","archive"];
   const results=await Promise.all(sources.map(source=>request("",{action:"sync",source}).catch(e=>({error:e.message}))));
   await refresh();setError(results.map(r=>r.error).filter(Boolean).join(" · "));
   if(results.some(r=>r.synced>0))callback.current();
  }catch(e){setError(e instanceof Error?e.message:"Error de sincronización.");}
  finally{busy.current=false;setSyncing(false);}
 },[refresh]);
 useEffect(()=>{if(!enabled)return;void refresh().catch(e=>setError(e.message));},[refresh,enabled]);
 return {status,error,syncing,run,refresh};
}
export function CrmMailSettings({sync}:{sync:ReturnType<typeof useCrmMailSync>}){
 const [token,setToken]=useState(""),[refresh,setRefresh]=useState(""),[key,setKey]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function save(){setBusy(true);setError("");try{await request("",{action:"configure",token,refresh,key});setToken("");setRefresh("");setKey("");await sync.run();}catch(e){setError(e instanceof Error?e.message:"No se pudo conectar.");}finally{setBusy(false);}}
 return <section className="crm-sync-panel">
  <div className="content-heading"><div><h3>Sincronización comercial</h3><p>El correo se guarda en PostgreSQL y aparece en las fichas de los negocios. Puedes leer y responder desde el CRM mediante Sendcorex. Para responder, el token debe permitir escritura.</p></div><button type="button" className="button button-outline button-sm" disabled={sync.syncing||busy} onClick={()=>void sync.run()}><RefreshCw size={15}/> {sync.syncing?"Sincronizando…":"Sincronizar"}</button></div>
  <div className="crm-sync-status"><strong>{sync.status?.email||"Buzón sin conectar"}</strong><small>{sync.status?.logsConnected?"Registro de envíos conectado":"Registro de envíos sin conectar"}</small>{sync.status?.states?.map(s=><div key={s.source}><strong>{({inbox:"Entrada",sent:"Enviados",archive:"Archivados",logs:"Estados de entrega"} as Record<string,string>)[s.source]||s.source}</strong><span>{s.window_end?"Importación en curso":s.last_finished?"Actualizado "+fmt(s.last_finished):"Pendiente"}</span>{s.last_error&&<small role="alert">{s.last_error}</small>}</div>)}</div>
  {(sync.error||error)&&<p role="alert" className="alert error">{error||sync.error}</p>}
  <details open={!sync.status?.connected}><summary>Configurar conexión</summary><form className="form-stack" onSubmit={e=>{e.preventDefault();void save();}}>
    <p>Introduce los tokens de <a href="https://webmail.sendcorex.com" target="_blank" rel="noreferrer">Webmail</a> y la API key del panel de Sendcorex con permiso <code>logs:read</code>. Se guardan cifrados. No se muestran de nuevo.</p>
    <label>Token de acceso del buzón<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)}/></label>
    <label>Refresh token<input type="password" autoComplete="off" value={refresh} onChange={e=>setRefresh(e.target.value)}/></label>
    <label>API key de envíos (logs:read)<input type="password" autoComplete="off" value={key} onChange={e=>setKey(e.target.value)}/></label>
    <button className="button button-dark button-sm" type="submit" disabled={busy||(!token&&!key)||!!token&&!refresh}>{busy?"Verificando…":"Guardar conexión"}</button>
   </form></details><small className="muted">Los datos se consultan localmente. El trabajador de Contabo sincroniza aproximadamente cada minuto incluso con el CRM cerrado; la primera importación avanza por páginas. Los registros de envío anteriores a la retención de Sendcorex no se pueden recuperar.</small>
 </section>;
}
export function CrmContactHistory({id,revision,blocked=false}:{id:string;revision:number;blocked?:boolean}){
 const [messages,setMessages]=useState<Message[]>([]),[more,setMore]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const [direction,setDirection]=useState("all"),[page,setPage]=useState(0);
 const seq=useRef(0),working=useRef(false),remoteBusy=useRef(false);
 const [remoteLoading,setRemoteLoading]=useState(false),[remoteError,setRemoteError]=useState("");
 const refreshRemote=useCallback(async()=>{if(remoteBusy.current)return;remoteBusy.current=true;setRemoteLoading(true);try{await request("",{action:"sync_contact",contact:id});setRemoteError("");}catch(e){setRemoteError(e instanceof Error?e.message:"No se pudo sincronizar el buzón.");}finally{remoteBusy.current=false;setRemoteLoading(false);}},[id]);
 const load=useCallback(async(silent=false)=>{if(silent&&working.current)return;const v=++seq.current;working.current=true;if(!silent)setLoading(true);try{const d=await request("?"+new URLSearchParams({contact:id,offset:String(page*25),direction}));if(v!==seq.current)return;setMessages(d.messages);setMore(d.more);setError("");}catch(e){if(v===seq.current)setError(e instanceof Error?e.message:"No se pudo cargar.");}finally{if(v===seq.current){working.current=false;setLoading(false);}}},[id,page,direction]);
 useEffect(()=>{void load();const refresh=()=>{if(!document.hidden)void load(true);};const timer=setInterval(refresh,15000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{seq.current++;working.current=false;clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};},[load,revision]);
 useEffect(()=>{void refreshRemote();const timer=setInterval(()=>{if(!document.hidden)void refreshRemote();},60000);return()=>clearInterval(timer);},[refreshRemote,revision]);
 useEffect(()=>{if(!remoteLoading)void load(true);},[remoteLoading,load]);
 return <section className="crm-contact-history"><div className="content-heading"><div><h3><Mail size={17}/> Historial de correo</h3><small>Conversación completa · más recientes primero</small></div><button type="button" className="button button-outline button-sm" disabled={loading||remoteLoading} onClick={()=>{void refreshRemote();void load();}}><RefreshCw size={15}/> {remoteLoading?"Sincronizando…":"Actualizar"}</button></div>
  <div style={{display:"flex",gap:6,flexWrap:"wrap",margin:"10px 0"}}>{[["all","Todos"],["outbound","Enviados"],["inbound","Recibidos"]].map(([value,label])=><button key={value} type="button" aria-pressed={direction===value} className={"button button-sm "+(direction===value?"button-dark":"button-outline")} onClick={()=>{if(direction!==value){setDirection(value);setPage(0);setMessages([]);setMore(false);}}}>{label}</button>)}</div>
  {remoteError&&<p role="status" className="muted">Buzón no actualizado: {remoteError} El historial guardado sigue disponible.</p>}{error&&<p role="alert">{error}</p>}{loading&&!messages.length&&<p role="status">Cargando historial…</p>}{!loading&&!messages.length&&!error&&<p className="muted">No hay correos registrados en esta vista.</p>}
  {messages.map(m=><details key={m.mailbox+":"+m.source+":"+m.external_id+":"+m.correspondent} className="crm-history-item"><summary><span className={"crm-history-icon "+m.direction}>{m.direction==="inbound"?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</span><span><strong>{m.direction==="inbound"&&m.can_reply&&!m.is_read?"● ":""}{m.subject||"(Sin asunto)"}</strong><small>{m.direction==="inbound"?"Recibido de":"Enviado a"} {m.correspondent} · {fmt(m.occurred_at)}</small><small>{labels[m.delivery_status]||m.delivery_status}</small>{m.body_text&&<small>{m.body_text.replace(/\s+/g," ").slice(0,140)}</small>}</span></summary><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{m.body_text||"Contenido no disponible en Sendcorex."}</p>{m.direction==="inbound"&&m.can_reply&&<CrmMessageActions message={m} contact={id} blocked={blocked} onChange={()=>void load(true)} onReply={()=>{void refreshRemote();void load();}}/>}</details>)}
  <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>{page>0&&<button type="button" className="button button-outline button-sm" disabled={loading} onClick={()=>{setPage(n=>n-1);setMessages([]);}}>Más recientes</button>}{(page>0||more)&&<small>Página {page+1}</small>}{more&&<button type="button" className="button button-outline button-sm" disabled={loading} onClick={()=>{setPage(n=>n+1);setMessages([]);}}>Correos anteriores</button>}</div>
 </section>;
}
