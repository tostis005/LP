"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {MapPin,ChevronDown,Search,Check,X,Building2,SlidersHorizontal} from "lucide-react";
import {db} from "@/lib/supabase";
import {rangeDays,reportPeriodLabel,type ReportRange} from "@/lib/report-period";
import type {Location} from "@/lib/types";
import type {MetricRow,GrowthRow,RankingRow} from "@/components/BusinessAnalytics";
import type {EmployeeActivity} from "@/components/OwnerDataPanels";
import "@/app/franchise-reports.css";
type Totals={customers:number;visits:number;stamps:number;redemptions:number;sales_cents:number};
type BranchReport={totals:Totals;previous:Totals;stores:(Totals&{id:string;name:string;city:string})[];unassigned:number};
export type ScopedDashboard={branch:BranchReport;metrics:MetricRow[];summary:MetricRow[];growth:GrowthRow[];ranking:RankingRow[];activity:EmployeeActivity[];totalCustomers:number;repeatCustomers:number};
export function useFranchiseDashboard(business:string,days:number,chosen:string[]|null,enabled:boolean,range?:ReportRange|null){
 const selection=chosen===null?null:JSON.stringify([...chosen].sort());
 const from=range?.from,to=range?.to;
 const key=JSON.stringify([business,days,selection,from,to]);
 const [result,setResult]=useState<{key:string;data:ScopedDashboard|null;error:string}|null>(null);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{if(!enabled||!business)return;let live=true;
  db().rpc(from&&to?"business_franchise_dashboard_range":"business_franchise_dashboard",{p_business:business,p_days:days,p_locations:selection,...(from&&to?{p_from:from,p_to:to}:{})}).then(r=>{if(live)setResult({key,data:r.error?null:r.data as ScopedDashboard,error:r.error?.message||""})}).catch(e=>{if(live)setResult({key,data:null,error:String(e.message||e)})});
  return()=>{live=false};
 },[business,days,selection,key,enabled,revision,from,to]);
 return {data:enabled&&result?.key===key?result.data:null,error:enabled&&result?.key===key?result.error:"",retry:()=>{setResult(null);setRevision(n=>n+1)}};
}
const normalized=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function ReportLocationFilter({locations,chosen,onChosen,days,onDays,range,onRange}:{locations:Location[];chosen:string[]|null;onChosen:(ids:string[]|null)=>void;days:number;onDays:(n:number)=>void;range:ReportRange|null;onRange:(r:ReportRange)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[draft,setDraft]=useState<string[]>([]),[query,setQuery]=useState("");
 const [draftRange,setDraftRange]=useState<ReportRange>({from:"",to:""});
 const dateDialog=useRef<HTMLDialogElement>(null);
 function selectPeriod(v:string){if(v!=="custom"){onDays(Number(v));return}const today=new Date(),start=new Date(today);start.setUTCDate(start.getUTCDate()-days+1);setDraftRange(range??{from:start.toISOString().slice(0,10),to:today.toISOString().slice(0,10)});dateDialog.current?.showModal()}
 const ordered=useMemo(()=>[...locations].sort((a,b)=>a.city.localeCompare(b.city,"es")||a.name.localeCompare(b.name,"es")),[locations]);
 const selected=chosen??ordered.map(l=>l.id);
 const chosenNames=ordered.filter(l=>selected.includes(l.id)).map(l=>l.name);
 const filtered=ordered.filter(l=>normalized(l.name+" "+l.city+" "+l.address).includes(normalized(query.trim())));
 const groups=Array.from(new Set(filtered.map(l=>l.city))).map(city=>({city,items:filtered.filter(l=>l.city===city)}));
 const allVisible=filtered.length>0&&filtered.every(l=>draft.includes(l.id));
 function open(){setDraft([...selected]);setQuery("");dialog.current?.showModal()}
 function toggle(id:string){setDraft(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])}
 function toggleVisible(){setDraft(prev=>allVisible?prev.filter(id=>!filtered.some(l=>l.id===id)):[...new Set([...prev,...filtered.map(l=>l.id)])])}
 function apply(){const valid=ordered.filter(l=>draft.includes(l.id)).map(l=>l.id);if(!valid.length)return;onChosen(valid.length===ordered.length?null:valid);dialog.current?.close()}
 return <section className="report-toolbar" aria-label="Filtros de informes"><div className="report-toolbar-heading"><span className="page-eyebrow">INFORMES</span><h2>Evolución del negocio</h2></div><div className="report-toolbar-actions">
  {locations.length>1&&<button type="button" className={"report-location-trigger"+(chosen!==null?" is-filtered":"")} onClick={open} aria-haspopup="dialog"><MapPin size={19}/><span><small>Sucursales</small><strong>{chosen===null?"Todas las sucursales":selected.length===1?chosenNames[0]:selected.length+" sucursales seleccionadas"}</strong></span><span className="report-location-count">{selected.length}/{locations.length}</span><ChevronDown size={16}/></button>}
  <label className="owner-period-control report-period"><span>Periodo</span><span className="report-period-select"><select aria-label="Periodo de reportes" value={range?"custom":String(days)} onChange={e=>selectPeriod(e.target.value)}><option value={7}>7 días</option><option value={30}>30 días</option><option value={90}>90 días</option><option value="custom">Personalizado</option></select><ChevronDown size={16} aria-hidden="true"/></span></label>
 </div>{range&&<div className="report-date-summary"><span>{reportPeriodLabel(days,range)} · {rangeDays(range)} días</span><button type="button" onClick={()=>selectPeriod("custom")}>Cambiar fechas</button></div>}{chosen!==null&&<div className="report-scope-line"><span>{chosenNames.slice(0,2).join(" · ")}{chosenNames.length>2?" +"+(chosenNames.length-2)+" más":""}</span><button type="button" onClick={()=>onChosen(null)}>Quitar filtro <X size={14}/></button></div>}
 <dialog ref={dialog} className="report-location-dialog" aria-labelledby="report-location-title" onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()}}}>
 <div className="report-dialog-header"><span className="report-dialog-icon"><SlidersHorizontal size={21}/></span><div><h3 id="report-location-title">Seleccionar sucursales</h3><p>Elige las ubicaciones que quieres analizar.</p></div><button type="button" aria-label="Cerrar selector" className="report-dialog-close" onClick={()=>dialog.current?.close()}><X size={21}/></button></div>
 <div className="report-dialog-tools"><label className="report-location-search"><Search size={18}/><input autoFocus type="search" placeholder="Buscar por nombre, ciudad o dirección" aria-label="Buscar sucursales" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <div className="report-select-tools"><label><input type="checkbox" checked={allVisible} onChange={toggleVisible} disabled={!filtered.length}/>{query?"Seleccionar resultados":"Seleccionar todas"}</label><button type="button" onClick={()=>setDraft([])}>Limpiar</button></div></div>
 <div className="report-location-list">{groups.map(g=><div key={g.city}><h4>{g.city||"Sucursales"}</h4>{g.items.map(l=><label key={l.id} className={"report-location-option"+(draft.includes(l.id)?" selected":"")}><input type="checkbox" checked={draft.includes(l.id)} onChange={()=>toggle(l.id)}/><span className="report-location-option-icon"><Building2 size={17}/></span><span className="report-location-name"><strong>{l.name}</strong><small>{l.address||l.city}</small></span>{draft.includes(l.id)&&<Check className="report-location-check" size={18}/>}</label>)}</div>)}{!groups.length&&<p className="report-no-results">No se encontraron sucursales.</p>}</div>
 <div className="report-dialog-footer"><span><strong>{draft.length}</strong> de {locations.length} seleccionadas</span><div><button type="button" className="button button-outline" onClick={()=>dialog.current?.close()}>Cancelar</button><button type="button" className="button button-dark" disabled={!draft.length} onClick={apply}>Aplicar filtros</button></div></div>
 </dialog><dialog ref={dateDialog} className="report-location-dialog report-date-dialog" aria-labelledby="report-date-title"><div className="report-dialog-header"><div><h3 id="report-date-title">Periodo personalizado</h3><p>Selecciona las fechas de inicio y fin.</p></div><button type="button" className="report-dialog-close" aria-label="Cerrar" onClick={()=>dateDialog.current?.close()}><X size={21}/></button></div><form onSubmit={e=>{e.preventDefault();if(!rangeDays(draftRange))return;onRange(draftRange);dateDialog.current?.close()}}><div className="report-date-fields"><label>Desde<input type="date" required max={draftRange.to||new Date().toISOString().slice(0,10)} value={draftRange.from} onChange={e=>setDraftRange(d=>({...d,from:e.target.value}))}/></label><label>Hasta<input type="date" required min={draftRange.from} max={new Date().toISOString().slice(0,10)} value={draftRange.to} onChange={e=>setDraftRange(d=>({...d,to:e.target.value}))}/></label><small>{rangeDays(draftRange)?rangeDays(draftRange)+" días incluidos":"Elige un intervalo válido de hasta 365 días."}</small></div><div className="report-dialog-footer"><div><button type="button" className="button button-outline" onClick={()=>dateDialog.current?.close()}>Cancelar</button><button type="submit" className="button button-dark" disabled={!rangeDays(draftRange)}>Aplicar periodo</button></div></div></form></dialog></section>;
}
const num=(n:number)=>Number(n||0).toLocaleString("es-MX");
export function FranchiseReports({report,error,retry,currency,showMoney,programType}:{report:BranchReport|null;error:string;retry:()=>void;currency:string;showMoney:boolean;programType?:string}){
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{setExpanded(false)},[report]);
 const shown=expanded?report?.stores:report?.stores.slice(0,8);
 const money=(n:number)=>new Intl.NumberFormat("es-MX",{style:"currency",currency}).format(n/100);
 const unit=programType==="points"?"Puntos":programType==="cashback"?"Saldo":"Sellos";
 return <section className="panel-card franchise-reports"><div className="content-heading"><div><h3><MapPin size={18}/> Comparativa de sucursales</h3><p className="muted">Actividad de los establecimientos seleccionados</p></div>{report&&<span className="report-location-count">{report.stores.length} sucursales</span>}</div>
 {error?<div role="alert" className="alert error">{error} <button type="button" className="button button-outline button-sm" onClick={retry}>Reintentar</button></div>:!report?<p role="status">Cargando resultados…</p>:<>
 <div className="table-wrap"><table className="data-table franchise-branch-table"><thead><tr><th>Sucursal</th><th>Clientes</th><th>Visitas</th><th>{unit}</th><th>Canjes</th>{showMoney&&<th>Importe</th>}</tr></thead><tbody>{shown?.map(s=><tr key={s.id}><td data-merchant-label="Sucursal"><strong>{s.name}</strong><small>{s.city}</small></td><td data-merchant-label="Clientes">{num(s.customers)}</td><td data-merchant-label="Visitas">{num(s.visits)}</td><td data-merchant-label={unit}>{num(s.stamps)}</td><td data-merchant-label="Canjes">{num(s.redemptions)}</td>{showMoney&&<td data-merchant-label="Importe">{money(s.sales_cents)}</td>}</tr>)}</tbody><tfoot><tr><th>Total</th><td>{num(report.totals.customers)}</td><td>{num(report.totals.visits)}</td><td>{num(report.totals.stamps)}</td><td>{num(report.totals.redemptions)}</td>{showMoney&&<td>{money(report.totals.sales_cents)}</td>}</tr></tfoot></table></div>
 {report.stores.length>8&&<button type="button" className="report-branch-expand" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded}>{expanded?"Mostrar menos":"Ver las "+report.stores.length+" sucursales"} <ChevronDown size={16} className={expanded?"rotated":""}/></button>}
 <p className="muted">El total de clientes es único: no duplica a quienes han visitado varias sucursales.{report.unassigned>0?" Incluye "+num(report.unassigned)+" operaciones antiguas sin sucursal asignada.":""}</p></>}
 </section>;
}
