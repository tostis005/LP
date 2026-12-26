"use client";
import {useMemo,useState} from "react";
import type {Location,Program} from "@/lib/types";
import type {ReportRange} from "@/lib/report-period";
import {arturosSample} from "@/lib/arturos-sample";
import {BusinessAnalytics} from "./BusinessAnalytics";
import {FranchiseReports} from "./FranchiseReports";
import {EmployeeChart} from "./OwnerDataPanels";

export function ArturosSample({locations,chosen,days,range,program}:{locations:Location[];chosen:string[]|null;days:number;range:ReportRange|null;program:Program}){
 const [page,setPage]=useState(0),[customers,setCustomers]=useState(false);
 const today=new Date(Date.now()-4*3600000).toISOString().slice(0,10);
 const data=useMemo(()=>arturosSample(locations,chosen,days,range?.to??today,program.membership_levels?.enabled?program.membership_levels.levels:[],Number(program.points_per_euro),today),[locations,chosen,days,range,today,program]);
 if(!locations.length)return <p role="status">Cargando sucursales…</p>;
 const rows=customers?data.clients:data.recent;
 const last=Math.max(0,Math.ceil(rows.length/15)-1),index=Math.min(last,page),start=index*15;
 return <>
 <BusinessAnalytics sample businessId={program.business_id} currency="USD" showMoney metrics={data.metrics} summary={data.metrics} growth={data.growth} ranking={data.ranking} days={days} range={range} onDays={()=>{}} repeatCustomers={data.repeat} totalCustomers={data.registered} programType="points" hideHeading branchScoped={chosen!==null}/>
 <section className="panel-card"><h3>Membresías al cierre del periodo</h3>
 <div className="owner-kpi-grid">{data.tiers.map(t=><article className="owner-kpi" key={t.threshold}><span style={{borderLeft:"4px solid "+t.color,paddingLeft:8}}>{t.name}</span><strong>{t.count}</strong><small>Desde {t.threshold} puntos · {t.rate} pts/USD</small></article>)}</div>
 <p>{data.totals.stamps.toLocaleString("es-VE")} puntos entregados · {data.spent.toLocaleString("es-VE")} puntos canjeados en el periodo</p>
 <small>Simulación en USD. El coste estimado de cada regalo es el 35 % de su precio de venta.</small></section>
 <FranchiseReports report={data.branch} error="" retry={()=>{}} currency="USD" showMoney programType="points"/>
 <section className="panel-card"><h3>Compras por hora · Caracas</h3>
 <div style={{display:"flex",gap:5,overflowX:"auto"}}>{data.hourCounts.map((n,h)=>h>=11&&h<=21?<div key={h} style={{flex:1,minWidth:48,textAlign:"center",fontSize:12}}>{n}<div style={{height:100,display:"flex",alignItems:"end"}}><div style={{width:"100%",height:100*n/Math.max(1,...data.hourCounts)+"%",background:"var(--color-brand)",borderRadius:4}}/></div>{h}:00</div>:null)}</div></section>
 <EmployeeChart showMoney rows={data.activity} days={days} range={range} currency="USD" programType="points"/>
 <section className="panel-card"><h3>Detalle de la demostración</h3>
 <p className="muted">Las pestañas principales de Transacciones y Clientes conservan los registros reales.</p>
 <div className="button-row">{["Compras del periodo","Clientes al cierre"].map((label,i)=><button type="button" key={label} aria-pressed={customers===Boolean(i)} className={"button button-sm "+(customers===Boolean(i)?"button-dark":"button-outline")} onClick={()=>{setCustomers(Boolean(i));setPage(0)}}>{label}</button>)}</div>
 <div className="table-wrap" style={{overflowX:"auto"}}><table className="data-table"><thead><tr>{(customers?["Cliente","Nivel","Visitas","Históricos","Saldo"]:["Fecha","Sucursal","Cliente","USD","Puntos","Canje","Saldo"]).map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{customers?data.clients.slice(start,start+15).map(x=><tr key={x.id}><td>{x.id}</td><td>{x.level}</td><td>{x.visits}</td><td>{x.earned}</td><td>{x.balance}</td></tr>):data.recent.slice(start,start+15).map(x=><tr key={x.date+x.customer}><td>{x.date}</td><td>{x.branch}</td><td>{x.customer}</td><td>{(x.amount/100).toFixed(2)}</td><td>{x.points}</td><td>{x.redeemed}</td><td>{x.balance}</td></tr>)}</tbody></table></div>
 <div className="button-row"><button type="button" className="button button-outline button-sm" disabled={!index} onClick={()=>setPage(index-1)}>Anterior</button> {index+1} / {last+1} <button type="button" className="button button-outline button-sm" disabled={index>=last} onClick={()=>setPage(index+1)}>Siguiente</button></div>
 </section></>;
}
