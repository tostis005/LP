"use client";
import {useState,useRef} from "react";
type Decision={row:number;name:string;city:string;email:string;source:string;action:"create"|"update"|"skip";id:string;reason:string};
export function AdminCrmCampaignCsv({onSaved}:{onSaved:(id:string,total:number)=>void}){
 const [csv,setCsv]=useState(""),[name,setName]=useState(""),[batch,setBatch]=useState(""),[plan,setPlan]=useState(""),[decisions,setDecisions]=useState<Decision[]>([]),[selected,setSelected]=useState<number[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 async function load(file:File|undefined){
  if(lock.current)return;setCsv("");setName("");setPlan("");setBatch("");setDecisions([]);setSelected([]);setError("");if(!file)return;
  if(file.size>4*1024*1024){setError("El archivo supera 4 MB.");return;}
  lock.current=true;setBusy(true);try{setCsv(await file.text());setName(file.name);}catch{setError("No se pudo leer el CSV.");}finally{lock.current=false;setBusy(false);}
 }
 async function run(mode:"preview"|"apply"){
  if(lock.current)return;lock.current=true;setBusy(true);setError("");
  try{
   const response=await fetch("/api/local/admin/crm/contact-batch",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"campaign",csv,mode,plan,selected:decisions.filter(d=>selected.includes(d.row)).map(({row,action,id})=>({row,action,id}))})});
   const j=await response.json();if(!response.ok)throw Error(j.error||"No se pudo importar.");
   if(mode==="preview"){setDecisions(j.decisions);setPlan(j.plan);setBatch(j.batch);setSelected(j.decisions.filter((d:Decision)=>d.action!=="skip").map((d:Decision)=>d.row));}
   else onSaved(j.batchId,j.created+j.updated);
  }catch(e){setError(e instanceof Error?e.message:"Error de importación.");}finally{lock.current=false;setBusy(false);}
 }
 const available=decisions.filter(d=>d.action!=="skip");
 return <div className="admin-inspector"><h3>Importar campaña desde CSV</h3><p className="muted">Carga contactos sin asignar país. Puedes incluir negocios sin correo; el envío solo selecciona destinatarios elegibles. Los contactos existentes se asocian al lote sin duplicar su ficha.</p>
 <p className="muted">Columnas necesarias: Empresa, Correo y Lote_importacion. Identidad: Instagram, Usuario o correo; si hay correo, incluye Fuente_correo. No se usa la columna País.</p>
 <label className="form-stack">Archivo CSV<input type="file" accept=".csv,text/csv" disabled={busy} onChange={e=>void load(e.target.files?.[0])}/></label>
 {name&&<p>{name}</p>}<button type="button" className="button button-outline button-sm" disabled={busy||!csv} onClick={()=>void run("preview")}>Analizar archivo</button>
 {!!decisions.length&&<><p><strong>{batch}</strong> · {available.length} fichas disponibles · {decisions.length-available.length} omitidas</p><p>{available.filter(d=>selected.includes(d.row)&&!!d.email).length} seleccionadas con correo registrado (no implica permiso ni entrega).</p>
 <label><input type="checkbox" checked={available.length>0&&selected.length===available.length} disabled={busy||!available.length} onChange={e=>setSelected(e.target.checked?available.map(d=>d.row):[])}/> Seleccionar todas las fichas disponibles</label>
 <div className="table-wrap" style={{maxHeight:400,overflow:"auto"}}><table className="data-table"><thead><tr><th>Incluir</th><th>Negocio</th><th>Correo</th><th>Acción</th></tr></thead><tbody>{decisions.map(d=><tr key={d.row}><td><input type="checkbox" aria-label={"Incluir "+d.name} disabled={busy||d.action==="skip"} checked={selected.includes(d.row)} onChange={e=>setSelected(s=>e.target.checked?[...s,d.row]:s.filter(x=>x!==d.row))}/></td><td>{d.name}</td><td>{d.email||"Sin correo"}{d.source&&<small><a href={d.source} target="_blank" rel="noreferrer">Fuente pública</a></small>}</td><td>{d.action==="create"?"Crear":d.action==="update"?"Asociar existente":"Omitir"}<small>{d.reason}</small></td></tr>)}</tbody></table></div>
 <button type="button" className="button button-dark button-sm" disabled={busy||!selected.length||!plan} onClick={()=>void run("apply")}>Importar {selected.length} contactos y ver lote</button></>}
 {busy&&<p role="status">Procesando CSV…</p>}{error&&<p role="alert" className="alert error">{error}</p>}</div>;
}
