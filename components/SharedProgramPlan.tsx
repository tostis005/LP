"use client";
import {useEffect,useState} from "react";
import {db} from "@/lib/supabase";
type Location={id:string;name:string;active:boolean;currency:string;program_type:string|null;cards:number;cards_with_balance:number;selected:boolean;participating?:boolean;issue:string|null};
type Plan={root:string;root_name:string;saved:boolean;active:boolean;active_ids?:string[];selected:string[];locations:Location[];outside_group:number;incompatible:number;root_published:boolean;existing_branch_cards:number;existing_branch_balances:number;duplicate_customers:number};
const issueLabel:Record<string,string>={inactivo:"Inactivo",sin_programa:"Sin programa",moneda_distinta:"Moneda diferente",tipo_distinto:"Tipo de tarjeta diferente"};
export function SharedProgramPlan({business}:{business:string}){
 const [plan,setPlan]=useState<Plan|null>(null),[selected,setSelected]=useState<string[]>([]),[savedKey,setSavedKey]=useState("");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{
  let live=true;setPlan(null);setSelected([]);setError("");setNotice("");
  db().rpc("admin_shared_program_plan",{p_business:business,p_locations:null}).then(({data,error})=>{
   if(!live)return;
   if(error){setError(error.message);return}
   const p=data as Plan;setPlan(p);setSelected(p.selected);setSavedKey(p.saved?p.selected.slice().sort().join(","):"");
  });
  return ()=>{live=false};
 },[business]);
 const key=selected.slice().sort().join(",");
 useEffect(()=>{
  if(!plan||!key||key===plan.selected.slice().sort().join(","))return;
  let live=true;setBusy(true);setError("");
  db().rpc("admin_shared_program_plan",{p_business:business,p_locations:selected}).then(({data,error})=>{
   if(!live)return;
   if(error)setError(error.message);else setPlan(data as Plan);
   setBusy(false);
  });
  return ()=>{live=false};
 },[business,key,plan]);
 async function save(){
  setBusy(true);setError("");setNotice("");
  const {data,error}=await db().rpc("admin_save_shared_program_plan",{p_business:business,p_locations:selected});
  setBusy(false);
  if(error){setError(error.message);return}
  const p=data as Plan;setPlan(p);setSelected(p.selected);setSavedKey(p.saved?p.selected.slice().sort().join(","):"");
  setNotice(p.saved?"Configuración preparada. Las tarjetas actuales siguen independientes.":"Configuración de tarjeta compartida retirada.");
 }
 async function activate(){
  if(!confirm("¿Activar una única tarjeta para estos establecimientos? Se conservarán los saldos de la empresa matriz. Los locales seleccionados dejarán de emitir tarjetas independientes; cambiar el alcance requerirá una migración."))return;
  setBusy(true);setError("");setNotice("");
  const {data,error}=await db().rpc("admin_activate_shared_program",{p_business:business});
  setBusy(false);
  if(error){setError(error.message);return}
  const p=data as Plan;setPlan(p);setSelected(p.selected);setSavedKey(p.saved?p.selected.slice().sort().join(","):"");setNotice("Tarjeta común activada.");
 }
 async function extend(){
  if(!confirm("¿Incorporar los nuevos locales al programa común? Las tarjetas y saldos existentes no cambiarán. Los locales incorporados usarán las reglas de la matriz."))return;
  setBusy(true);setError("");setNotice("");
  const {data,error}=await db().rpc("admin_extend_shared_program",{p_business:business,p_locations:selected});
  setBusy(false);
  if(error){setError(error.message);return}
  const p=data as Plan;setPlan(p);setSelected(p.selected);setSavedKey(p.selected.slice().sort().join(","));
  setNotice("Nuevos establecimientos incorporados a la tarjeta común.");
 }
 if(!plan)return error?<p className="alert error" role="alert">{error}</p>:null;
 if(plan.locations.length<2&&!plan.saved)return null;
 const current=plan.selected.slice().sort().join(",")===key;
 const invalid=selected.length>1&&(!current||plan.incompatible>0||plan.outside_group>0);
 const activeIds=plan.active_ids||[];
 const additions=selected.filter(id=>!activeIds.includes(id));
 const invalidAddition=!current||!plan.root_published||additions.some(id=>{const l=plan.locations.find(x=>x.id===id);return !l||!!l.issue||l.cards>0;});
 return <details className="form-stack" open={plan.saved||undefined}>
  <summary><strong>Tarjeta compartida{plan.active?" · Activa":""}</strong></summary>
  <p className="muted">Programa común de {plan.root_name}. {plan.active?"Los locales activos usan la tarjeta y las reglas de la empresa matriz. Puedes añadir nuevos establecimientos sin tarjetas previas.":"Selecciona los locales que compartirán la tarjeta. Guardar el borrador no modifica saldos, premios o consentimientos."}</p>
  <div role="group" aria-label="Establecimientos de la tarjeta compartida">
   {plan.locations.map(l=><label key={l.id} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px"}}><input type="checkbox" checked={selected.includes(l.id)} disabled={l.id===plan.root||activeIds.includes(l.id)||busy} onChange={e=>{setNotice("");setSelected(old=>e.target.checked?[...old,l.id]:old.filter(x=>x!==l.id))}}/><span>{l.name}{l.id===plan.root?" · Matriz":""}{l.participating?" · Programa común":""} · {l.currency}{l.issue?" · "+(issueLabel[l.issue]||l.issue):""}{l.selected&&l.cards>0?" · "+l.cards+" tarjetas":""}</span></label>)}
  </div>
  {!plan.active&&plan.outside_group>0&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>setSelected(old=>old.filter(id=>plan.locations.some(l=>l.id===id)))}>Retirar locales que ya no pertenecen al grupo</button>}
  {current&&selected.length>1&&<div className="info-callout"><div><strong>Comprobación previa</strong><p>{plan.existing_branch_cards} tarjetas existentes en las sucursales · {plan.existing_branch_balances} con saldo · {plan.duplicate_customers} clientes con más de una tarjeta.</p>{plan.existing_branch_cards>0&&<p>Será necesario revisar la migración de tarjetas anteriores antes de activar el programa.</p>}{!plan.root_published&&<p>La empresa matriz deberá estar activa y publicada para las altas públicas.</p>}{plan.incompatible>0&&<p>Hay locales incompatibles. Revisa su tipo de programa, moneda y estado.</p>}</div></div>}
  {error&&<p className="alert error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  {plan.active&&additions.length>0&&<button type="button" className="button button-dark button-sm" disabled={busy||invalidAddition} onClick={extend}>Incorporar {additions.length===1?"establecimiento":additions.length+" establecimientos"}</button>}
  {!plan.active&&<><button type="button" className="button button-outline button-sm" disabled={busy||invalid} onClick={save}>{busy?"Comprobando…":selected.length>1?"Guardar configuración previa":"Mantener tarjetas independientes"}</button>
  {plan.saved&&current&&key===savedKey&&selected.length>1&&<button type="button" className="button button-dark button-sm" disabled={busy||invalid||!plan.root_published||plan.existing_branch_cards>0} onClick={activate}>Activar tarjeta compartida</button>}</>}
 </details>;
}
