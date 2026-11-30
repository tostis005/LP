"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {Wallet} from "lucide-react";
import type {MonthlyBudget} from "@/lib/campaign-audience";
import "./campaign-audience.css";
const money=(n:number,c:string)=>new Intl.NumberFormat("es-MX",{style:"currency",currency:c}).format(n/100);
export function CampaignMonthlyBudget({business,refreshKey,onChanged}:{business:string;refreshKey:string;onChanged:()=>void}){
 const [info,setInfo]=useState<MonthlyBudget|null>(null),[amount,setAmount]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const version=useRef(0);
 const load=useCallback(async()=>{const v=++version.current;try{const r=await fetch("/api/local/offers/budget?business="+encodeURIComponent(business),{cache:"no-store"}),x=await r.json();if(!r.ok)throw Error(x.error);if(v===version.current){setInfo(x);setAmount(x.limit_cents===null?"":String(x.limit_cents/100));setError("");}}catch(e){if(v===version.current)setError((e as Error).message||"No se pudo consultar el presupuesto.");}},[business]);
 useEffect(()=>{setInfo(null);void load();return()=>{version.current++}},[load,refreshKey]);
 async function save(){setBusy(true);setError("");version.current++;try{const limit=amount.trim()===""?null:Math.round(Number(amount)*100);if(limit!==null&&(!Number.isSafeInteger(limit)||limit<0||limit>100000000000))throw Error("Indica un presupuesto válido.");
  const r=await fetch("/api/local/offers/budget",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({business,limit_cents:limit})});const x=await r.json();if(!r.ok)throw Error(x.error);setInfo(x);onChanged();}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <details className="audience-monthly"><summary><Wallet size={17}/> Presupuesto mensual <small>{info?money(info.reserved_cents,info.currency)+(info.limit_cents===null?" reservado":" / "+money(info.limit_cents,info.currency)):""}</small></summary>
 <div className="form-stack"><small className="muted">Incluye campañas puntuales y comunicaciones automáticas de pago. Se reserva el importe antes de enviar y el límite se renueva el primer día de cada mes (UTC). No es una factura.</small>
 {info&&<><label>Límite mensual ({info.currency})<input type="number" min="0" max="1000000000" step="0.01" placeholder="Sin límite" value={amount} disabled={busy} onChange={e=>setAmount(e.target.value)}/></label>{info.currency_changed&&<p role="alert">La moneda ha cambiado; guarda de nuevo el límite para reactivar envíos.</p>}<div className="audience-draft-buttons"><button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void save()}>Guardar límite</button><button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void load()}>Actualizar consumo</button></div></>}
 {error&&<p role="alert" className="alert error">{error}</p>}</div>
 </details>
}
