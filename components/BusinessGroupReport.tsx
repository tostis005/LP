"use client";
import {useEffect,useState,type ReactNode} from "react";
import {db} from "@/lib/supabase";

type Branch={id:string;name:string};
type Financial={currency:string;sales_cents:number;reward_cost_cents:number;unpriced_purchases:number;unpriced_rewards:number};
type Units={program_type:string;currency:string|null;awarded_units:number};
type Row=Branch&Financial&Units&{visits:number;redemptions:number;active_customers:number};
type Report={branches:Branch[];rows:Row[];customers:number;active_customers:number;repeat_customers:number;multi_branch_customers:number;visits:number;redemptions:number;financials:Financial[];units:Units[]};
const fmt=(n:number)=>Number(n).toLocaleString("es-MX");
const money=(n:number,currency:string)=>new Intl.NumberFormat("es-MX",{style:"currency",currency}).format(Number(n)/100);
const unitsLabel=(u:Units)=>u.program_type==="stamps"?"Sellos entregados":u.program_type==="points"?"Puntos entregados":"Cashback entregado";
const unitsValue=(u:Units)=>u.program_type==="cashback"&&u.currency?money(u.awarded_units,u.currency):fmt(u.awarded_units);
const recorded=(n:number,missing:number,currency:string)=>Number(missing)>0?(Number(n)>0?money(n,currency)+" (parcial)":"Sin dato"):money(n,currency);
export function BusinessGroupReport({enabled,business,days,onDays,children,detail}:{enabled:boolean;business:string;days:number;onDays:(n:number)=>void;children:ReactNode;detail?:(ids:string[])=>ReactNode}){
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
 const stats=[["Clientes inscritos únicos",report.customers],["Clientes activos únicos",report.active_customers],["Clientes con 2 o más visitas",report.repeat_customers],["Clientes de varios locales",report.multi_branch_customers],["Visitas verificadas",report.visits],["Canjes registrados",report.redemptions]] as const;
 return <>
  <section className="owner-data-dashboard">
   {!detail&&<div className="owner-data-heading"><div><span className="page-eyebrow">REPORTES</span><h2>Resultados de los establecimientos</h2></div><label className="owner-period-control">Periodo <select value={days} onChange={e=>onDays(Number(e.target.value))}><option value={7}>7 días</option><option value={30}>30 días</option><option value={90}>90 días</option></select></label></div>}
   <section className="panel-card">
    <div className="content-heading"><h3>Establecimientos ({chosen.length}/{report.branches.length})</h3><button type="button" className="button button-outline button-sm" onClick={()=>setSelection(null)}>Todos</button></div>
    <div role="group" aria-label="Filtrar establecimientos" style={{display:"flex",flexWrap:"wrap",gap:"12px"}}>
     {report.branches.map(b=><label key={b.id} style={{display:"flex",alignItems:"center",gap:"6px"}}><input type="checkbox" checked={chosen.includes(b.id)} disabled={chosen.length===1&&chosen.includes(b.id)} onChange={()=>toggle(b.id)}/>{b.name}</label>)}
    </div>
    <small className="muted">Solo aparecen establecimientos del grupo para los que tienes permisos.</small>
   </section>
   {busy?<p role="status">Actualizando reportes…</p>:detail?detail(chosen):<>
    <div className="owner-kpi-grid">{stats.map(([label,value])=><article className="owner-kpi" key={label}><span>{label}</span><strong>{fmt(value)}</strong></article>)}</div>
    {!!report.units?.length&&<div className="owner-kpi-grid">{report.units.map(u=><article className="owner-kpi" key={u.program_type+String(u.currency)}><span>{unitsLabel(u)}</span><strong>{unitsValue(u)}</strong></article>)}</div>}
    {!!report.financials?.length&&<section className="panel-card"><h3>Importes registrados por moneda</h3><div className="table-wrap"><table className="data-table"><thead><tr><th>Moneda</th><th>Compras registradas</th><th>Coste de premios</th><th>Compras sin importe</th><th>Canjes sin coste</th></tr></thead><tbody>{report.financials.map(f=><tr key={f.currency}><td>{f.currency}</td><td>{recorded(f.sales_cents,f.unpriced_purchases,f.currency)}</td><td>{recorded(f.reward_cost_cents,f.unpriced_rewards,f.currency)}</td><td>{fmt(f.unpriced_purchases)}</td><td>{fmt(f.unpriced_rewards)}</td></tr>)}</tbody></table></div><p className="muted">Solo importes registrados en Kreyvi, no ventas totales del negocio. Se muestra la moneda configurada de cada local.</p></section>}
    <section className="panel-card"><h3>Comparativa por establecimiento</h3><div className="table-wrap"><table className="data-table"><thead><tr><th>Establecimiento</th><th>Clientes activos</th><th>Visitas</th><th>Canjes</th><th>Sellos, puntos o cashback</th><th>Compras registradas</th><th>Coste de premios</th></tr></thead><tbody>{report.rows.map(b=><tr key={b.id}><td>{b.name}</td><td>{fmt(b.active_customers)}</td><td>{fmt(b.visits)}</td><td>{fmt(b.redemptions)}</td><td>{b.program_type?unitsValue(b)+" · "+unitsLabel(b).replace(" entregados","").replace(" entregado",""):"—"}</td><td>{recorded(b.sales_cents,b.unpriced_purchases,b.currency)}</td><td>{recorded(b.reward_cost_cents,b.unpriced_rewards,b.currency)}</td></tr>)}</tbody></table></div><p className="muted">Los clientes que visitan varios locales se cuentan una sola vez en los totales. Los inscritos no dependen del periodo seleccionado.</p></section>
   </>}
  </section>
  {!detail&&(chosen.length===1&&chosen[0]===business?children:<details className="panel-card"><summary>Detalle del establecimiento gestionado (independiente del filtro anterior)</summary>{children}</details>)}
 </>;
}
