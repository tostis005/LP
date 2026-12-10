"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {Mail,MailOpen,Reply,RefreshCw,Send} from "lucide-react";
type Identity={mailbox:string;external_id:string;correspondent:string;is_read:boolean;can_reply:boolean};
type Message=Identity&{subject:string;occurred_at:string;body_text:string;contact_id?:string|null;contact_name?:string|null};
type InboxData={connected:boolean;unread:number;messages:Message[];more:boolean};
const eventName="crm-mail-changed";
function changed(){window.dispatchEvent(new Event(eventName));}
const key=(m:Identity)=>JSON.stringify([m.mailbox,m.external_id,m.correspondent]);
const fields=(m:Identity)=>({mailbox:m.mailbox,id:m.external_id,correspondent:m.correspondent});
const date=(d:string)=>new Date(d).toLocaleString("es",{dateStyle:"medium",timeStyle:"short"});
async function api(query="",body?:object){
 const r=await fetch("/api/local/admin/crm/inbox"+query,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 const data=await r.json();if(!r.ok)throw Error(data.error||"No se pudo acceder al correo.");return data;
}
export function useCrmUnread(enabled:boolean){
 const [unread,setUnread]=useState(0),[error,setError]=useState("");
 useEffect(()=>{if(!enabled)return;let active=true,busy=false;
  async function refresh(){if(!active||busy||document.hidden)return;busy=true;try{const d=await api("?view=count");if(active){setUnread(d.unread||0);setError("");}}catch(e){if(active)setError(e instanceof Error?e.message:"No se pudo actualizar el correo.");}finally{busy=false;}}
  void refresh();const timer=setInterval(refresh,15000);window.addEventListener(eventName,refresh);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
  return()=>{active=false;clearInterval(timer);window.removeEventListener(eventName,refresh);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};
 },[enabled]);return {unread,error};
}
export function CrmMessageActions({message,contact,blocked=false,onChange,onReply}:{message:Identity;contact?:string;blocked?:boolean;onChange:(read:boolean)=>void;onReply:()=>void}){
 const [read,setRead]=useState(message.is_read),[open,setOpen]=useState(false),[draft,setDraft]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[attempt,setAttempt]=useState("");
 const lock=useRef(false);
 useEffect(()=>{setRead(message.is_read);},[message.is_read]);
 async function mark(){if(lock.current)return;lock.current=true;setBusy(true);setError("");try{await api("",{action:"read",...fields(message),read:!read});setRead(!read);changed();onChange(!read);}catch(e){setError(e instanceof Error?e.message:"No se pudo cambiar el estado.");}finally{lock.current=false;setBusy(false);}}
 async function send(){if(lock.current||!draft.trim()||blocked||!message.can_reply||attempt)return;lock.current=true;setBusy(true);setError("");setNotice("");const id=crypto.randomUUID();setAttempt(id);
  try{const d=await api("",{action:"reply",...fields(message),contact,text:draft,attempt:id});if(!d.queued)throw Error("No se confirmó el envío.");setDraft("");setOpen(false);setAttempt("");setRead(true);setNotice("Respuesta aceptada para envío. Aparecerá en el historial al sincronizarse.");changed();onChange(true);onReply();}
  catch(e){setError((e instanceof Error?e.message:"No se pudo confirmar el envío.")+" No se repetirá automáticamente.");}finally{lock.current=false;setBusy(false);}
 }
 return <div style={{marginTop:12}}><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
  <button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void mark()}>{read?<Mail size={15}/>:<MailOpen size={15}/>} {read?"Marcar sin leer":"Marcar leído"}</button>
  {!blocked&&message.can_reply&&<button type="button" className="button button-dark button-sm" disabled={busy} onClick={()=>setOpen(!open)}><Reply size={15}/> {open?"Cerrar respuesta":"Responder"}</button>}
 </div>{open&&!blocked&&<div className="form-stack" style={{marginTop:10}}><label>Responder a {message.correspondent}<textarea rows={5} maxLength={15000} value={draft} disabled={busy||!!attempt} onChange={e=>setDraft(e.target.value)} placeholder="Escribe tu respuesta…"/></label>
 <button type="button" className="button button-dark button-sm" disabled={busy||!draft.trim()||!!attempt} onClick={()=>void send()}><Send size={15}/> {busy?"Enviando…":"Enviar respuesta"}</button>
 {attempt&&!busy&&<button type="button" className="button button-outline button-sm" onClick={()=>{if(confirm("Comprueba que la respuesta anterior no se envió antes de hacer un nuevo intento.")){setAttempt("");setError("");}}}>Habilitar nuevo intento</button>}</div>}
 {error&&<p role="alert" className="alert error">{error}</p>}{notice&&<p role="status" className="muted">{notice}</p>}</div>;
}
export function CrmInbox({onOpenContact}:{onOpenContact:(id:string)=>Promise<void>}){
 const [data,setData]=useState<InboxData|null>(null),[unreadOnly,setUnreadOnly]=useState(false),[page,setPage]=useState(0),[selected,setSelected]=useState<Message|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [loading,setLoading]=useState(true),seq=useRef(0),detailSeq=useRef(0),polling=useRef(false);
 const load=useCallback(async(silent=false)=>{if(silent&&polling.current)return;const version=++seq.current;polling.current=true;if(!silent)setLoading(true);try{const d=await api("?"+new URLSearchParams({view:"list",offset:String(page*25),unread:unreadOnly?"1":"0"}));if(version===seq.current){setData(d);setError("");}}catch(e){if(version===seq.current)setError(e instanceof Error?e.message:"No se pudo cargar el correo.");}finally{if(version===seq.current){polling.current=false;setLoading(false);}}},[page,unreadOnly]);
 useEffect(()=>{void load();const refresh=()=>{if(!document.hidden)void load(true);};const timer=setInterval(refresh,15000);window.addEventListener(eventName,refresh);return()=>{seq.current++;polling.current=false;clearInterval(timer);window.removeEventListener(eventName,refresh);};},[load]);
 async function select(m:Message){const version=++detailSeq.current;setBusy(true);setError("");try{const d=await api("?"+new URLSearchParams({view:"message",...fields(m)}));if(version!==detailSeq.current)return;setSelected(d.message);if(!d.message.is_read){await api("",{action:"read",...fields(m),read:true});if(version===detailSeq.current)setSelected(old=>old&&key(old)===key(m)?{...old,is_read:true}:old);changed();void load(true);}}catch(e){if(version===detailSeq.current)setError(e instanceof Error?e.message:"No se pudo abrir el mensaje.");}finally{if(version===detailSeq.current)setBusy(false);}}
 async function markAll(){if(busy||!confirm("¿Marcar todos los correos de esta bandeja como leídos en el CRM?"))return;setBusy(true);try{await api("",{action:"read_all"});setSelected(old=>old?{...old,is_read:true}:null);changed();void load();}catch(e){setError(e instanceof Error?e.message:"No se pudo actualizar.");}finally{setBusy(false);}}
 return <section className="admin-inspector" style={{marginBottom:16}}><div className="content-heading"><div><h3>Bandeja de entrada</h3><p className="muted">Correo comercial · {data?.unread??0} sin leer en el CRM</p></div><button type="button" className="button button-outline button-sm" disabled={loading} onClick={()=>void load()}><RefreshCw size={15}/> Actualizar</button></div>
 <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>{[false,true].map(value=><button key={String(value)} type="button" aria-pressed={unreadOnly===value} className={"button button-sm "+(unreadOnly===value?"button-dark":"button-outline")} onClick={()=>{setUnreadOnly(value);setPage(0);}}>{value?"Sin leer":"Todos"}</button>)}{!!data?.unread&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void markAll()}>Marcar todos como leídos</button>}</div>
 {error&&<p role="alert" className="alert error">{error}</p>}{loading&&!data&&<p role="status">Cargando correo…</p>}{data&&!data.connected&&<p className="muted">Conecta el buzón en Sincronización de correo.</p>}{data?.connected&&!data.messages.length&&!loading&&<p className="muted">No hay correos en esta vista.</p>}
 <div style={{display:"grid",gap:6}}>{data?.messages.map(m=><button key={key(m)} type="button" disabled={busy} className="button button-outline" style={{display:"block",textAlign:"left",whiteSpace:"normal",height:"auto",padding:"12px",overflowWrap:"anywhere"}} onClick={()=>void select(m)}><strong>{!m.is_read?"● ":""}{m.contact_name||m.correspondent} · {m.subject||"(Sin asunto)"}</strong><small style={{display:"block"}}>{m.correspondent} · {date(m.occurred_at)}</small><small style={{display:"block"}}>{m.body_text.replace(/\s+/g," ").slice(0,160)}</small></button>)}</div>
 <div style={{display:"flex",gap:8,marginTop:10}}>{page>0&&<button className="button button-outline button-sm" type="button" disabled={loading} onClick={()=>setPage(p=>p-1)}>Más recientes</button>}{data?.more&&<button className="button button-outline button-sm" type="button" disabled={loading} onClick={()=>setPage(p=>p+1)}>Anteriores</button>}</div>
 {selected&&<article className="crm-history-item" style={{marginTop:16,padding:16}}><div className="content-heading"><strong>{selected.subject||"(Sin asunto)"}</strong><button className="inline-table-button" type="button" disabled={busy} onClick={()=>setSelected(null)}>Cerrar</button></div><small>{selected.correspondent} · {date(selected.occurred_at)}</small><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{selected.body_text||"Contenido no disponible."}</p>{selected.contact_id&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>{setBusy(true);void onOpenContact(selected.contact_id!).catch(e=>setError(e.message)).finally(()=>setBusy(false));}}>Ver ficha de {selected.contact_name||"negocio"}</button>}<CrmMessageActions key={key(selected)} message={selected} contact={selected.contact_id||undefined} onChange={read=>{setSelected(old=>old&&key(old)===key(selected)?{...old,is_read:read}:old);void load(true);}} onReply={()=>void load(true)}/></article>}
 <small className="muted">El contador se actualiza cada 15 segundos con el CRM abierto. Los correos se importan en segundo plano desde Sendcorex.</small>
 </section>;
}
