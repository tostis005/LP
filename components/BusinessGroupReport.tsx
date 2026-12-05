"use client";
import {useEffect,useState,type ReactNode} from "react";
import {db} from "@/lib/supabase";

type Branch={id:string;name:string};
type Row=Branch&{visits:number;redemptions:number;active_customers:number};
type Report={branches:Branch[];rows:Row[];customers:number;active_customers:number;repeat_customers:number;visits:number;redemptions:number};
const fmt=(n:number)=>Number(n).toLocaleString("es-MX");
export function BusinessGroupReport({enabled,business,days,onDays,children}:{enabled:boolean;business:string;days:number;onDays:(n:number)=>void;children:ReactNode}){
 const [selection,setSelection]=useState<string[]|null>(null);
 const [report,setReport]=useState<Report|null>(null);
 const [busy,setBusy]=useState(true),[error,setError]=useState("");
 useEffect(()=>{
  if(!enabled)return;
  let live=true;setBusy(true);setError("");
  db().rpc("business_group_report",{p_business:business,p_selected:selection,p_days:days}).then(({data,error})=>{
   if(!live)return;
   if(error){setError(error.message);setReport(null)}else setReport(data as Report);
   setBusy(false);
  }).catch(()=>{if(live){setError("No se pudieron cargar los reportes del grupo.");setReport(null);setBusy(false)}});
  return ()=>{live=false};
 },[enabled,business,selection,days]);
 if(!enabled)return <>{children}</>;
 if(!report||report.branches.length<2)return <>{error&&<p role="alert" className="alert error">{error}</p>}{children}</>;
 const chosen=selection??report.branches.map(b=>b.id);
 const toggle=(id:string)=>setSelection(old=>{const ids=old??report.branches.map(b=>b.id);return ids.includes(id)?ids.length===1?ids:ids.filter(v=>v!==id):[...ids,id]});
 const stats=[["Clientes inscritos únicos",report.customers],["Clientes activos únicos",report.active_customers],["Clientes con 2 o más visitas",report.repeat_customers],["Visitas verificadas",report.visits],["Canjes registrados",report.redemptions]] as const;
 return <>
  <section className="owner-data-dashboard">
   <div className="owner-data-heading"><div><span className="page-eyebrow">REPORTES</span><h2>Resultados de los establecimientos</h2></div><label className="owner-period-control">Periodo <select value={days} onChange={e=>onDays(Number(e.target.value))}><option value={7}>7 días</option><option value={30}>30 días</option><option value={90}>90 días</option></select></label></div>
   <section className="panel-card">
    <div className="content-heading"><h3>Establecimientos ({chosen.length}/{report.branches.length})</h3><button type="button" className="button button-outline button-sm" onClick={()=>setSelection(null)}>Todos</button></div>
    <div role="group" aria-label="Filtrar establecimientos" style={{display:"flex",flexWrap:"wrap",gap:"12px"}}>
     {report.branches.map(b=><label key={b.id} style={{display:"flex",alignItems:"center",gap:"6px"}}><input type="checkbox" checked={chosen.includes(b.id)} disabled={chosen.length===1&&chosen.includes(b.id)} onChange={()=>toggle(b.id)}/>{b.name}</label>)}
    </div>
    <small className="muted">Solo aparecen establecimientos del grupo para los que tienes permisos.</small>
   </section>
   {busy?<p role="status">Actualizando reportes…</p>:<>
    <div className="owner-kpi-grid">{stats.map(([label,value])=><article className="owner-kpi" key={label}><span>{label}</span><strong>{fmt(value)}</strong></article>)}</div>
    <section className="panel-card"><h3>Comparativa por establecimiento</h3><div className="table-wrap"><table className="data-table"><thead><tr><th>Establecimiento</th><th>Clientes activos</th><th>Visitas</th><th>Canjes</th></tr></thead><tbody>{report.rows.map(b=><tr key={b.id}><td>{b.name}</td><td>{fmt(b.active_customers)}</td><td>{fmt(b.visits)}</td><td>{fmt(b.redemptions)}</td></tr>)}</tbody></table></div><p className="muted">Los clientes que visitan varios locales se cuentan una sola vez en los totales. Los inscritos no dependen del periodo seleccionado.</p></section>
   </>}
  </section>
  {chosen.length===1&&chosen[0]===business?children:<details className="panel-card"><summary>Detalle del establecimiento gestionado (independiente del filtro anterior)</summary>{children}</details>}
 </>;
}
