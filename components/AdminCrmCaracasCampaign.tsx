"use client";
import {useRef,useState} from "react";
type Candidate={id:string;name:string;email:string;category:string;source_url:string;instagram:string};
type Plan={candidates:Candidate[];remaining:number;sender:string|null;enabled:boolean;approved:{id:string;email:string}[];fiscalAddress:string};
const endpoint="/api/local/admin/crm/campaigns/caracas";
async function call(body?:object){const r=await fetch(endpoint,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok)throw new Error(j.error||"Operación no disponible.");return j;}
export function AdminCrmCaracasCampaign(){
 const working=useRef(false);
 const [notice,setNotice]=useState("");
 const [plan,setPlan]=useState<Plan|null>(null),[selected,setSelected]=useState<string[]>([]),[fiscal,setFiscal]=useState(""),[permitted,setPermitted]=useState(false),[verified,setVerified]=useState(false),[reconciled,setReconciled]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function run(fn:()=>Promise<void>){if(working.current)return;working.current=true;setBusy(true);setError("");try{await fn();}catch(e){setError(e instanceof Error?e.message:"Error");}finally{working.current=false;setBusy(false);}}
 async function load(){const p:Plan=await call();setPlan(p);setFiscal(p.fiscalAddress);setSelected([]);setPermitted(false);setVerified(false);setReconciled(false);}
 const approvedRemaining=plan?.candidates.filter(c=>plan.approved.some(a=>a.id===c.id&&a.email===c.email)).length??0;
 return <section className="admin-inspector" style={{margin:"12px 0"}}>
 <div className="content-heading"><div><strong>Campaña comercial · Los Palos Grandes</strong><small>Venezuela · Chacao · Solo gastronomía. Envíos separados de Puebla; la autorización remota reutiliza el canal comercial y valida buzones.</small></div><button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void run(load)}>Preparar selección</button></div>
 {error&&<div role="alert" className="alert error">{error}</div>}
 {notice&&<div role="status" className="alert">{notice}</div>}
 {plan&&<div className="form-stack"><p>Remitente: {plan.sender||"No conectado"} · Intentos disponibles: {plan.remaining} · Autorización: {plan.enabled?"Activa":"Inactiva"}</p>
 {plan.enabled&&<><p>{plan.approved.length} direcciones aprobadas durante 48 h · {approvedRemaining} pendientes elegibles. Confirma entrega y rebotes antes de otro lote.</p><button type="button" className="button" disabled={busy||!plan.sender||!approvedRemaining||!plan.remaining} onClick={()=>void run(async()=>{setNotice("");const result=await call({action:"send_batch"});setNotice(`${result.queued} correos confirmados en cola por SendCoreX.${result.state==="stopped"?" Lote detenido: "+result.reason+". Revisa el historial antes de repetir.":" Revisa la entrega en el historial."}`);await load();})}>Enviar hasta {Math.min(5,approvedRemaining,plan.remaining)} correos pendientes</button><button className="button button-outline" disabled={busy} onClick={()=>void run(async()=>{await call({action:"disable"});await load();})}>Revocar autorización Caracas</button></>}
 <p>Selecciona únicamente establecimientos activos y direcciones de buzón verificadas, no solo sintácticamente válidas. No se selecciona nada por defecto.</p>
 <div style={{maxHeight:360,overflow:"auto"}}>{plan.candidates.map(c=><label key={c.id} style={{display:"flex",gap:10,padding:6}}><input type="checkbox" disabled={busy||plan.enabled||(!selected.includes(c.id)&&selected.length>=19)} checked={selected.includes(c.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))}/><span>{c.name} — {c.email}<br/><small>{c.category} · <a href={c.source_url} target="_blank" rel="noreferrer">Fuente</a></small></span></label>)}</div>
 <label>Dirección fiscal real<input maxLength={500} disabled={busy||plan.enabled} value={fiscal} onChange={e=>setFiscal(e.target.value)}/></label>
 <label><input type="checkbox" disabled={busy||plan.enabled} checked={permitted} onChange={e=>setPermitted(e.target.checked)}/> Confirmo que el contacto comercial está permitido por SendCoreX y la normativa.</label>
 <label><input type="checkbox" disabled={busy||plan.enabled} checked={verified} onChange={e=>setVerified(e.target.checked)}/> He comprobado la actividad reciente del local y validado cada buzón mediante un verificador independiente; ningún resultado inválido, desconocido o de riesgo.</label>
 <label><input type="checkbox" disabled={busy||plan.enabled} checked={reconciled} onChange={e=>setReconciled(e.target.checked)}/> He registrado la primera campaña de Gmail y bloqueado sus tres rebotes, sin reenviar correos.</label>
 <button type="button" className="button" disabled={busy||plan.enabled||!plan.sender||!permitted||!verified||!reconciled||!selected.length||fiscal.trim().length<10} onClick={()=>void run(async()=>{await call({action:"authorize",selected:plan.candidates.filter(c=>selected.includes(c.id)).map(c=>({id:c.id,email:c.email})),fiscalAddress:fiscal,permitted,mailboxesValidated:verified,previousCampaignReconciled:reconciled});await load();})}>Autorizar {selected.length} contactos durante 48 h</button>
 <small>La autorización no envía correos. Cada lote desde este panel o GitHub procesa como máximo cinco, usa la exclusión global y se detiene ante el primer error.</small></div>}
 </section>;
}
