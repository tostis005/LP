"use client";
import {useState,type FormEvent} from "react";
import {Check,Gift,Plus,Pencil,X} from "lucide-react";
import {db} from "@/lib/supabase";
import {PointRewardCalculator} from "@/components/PointRewardCalculator";
import type {MembershipLevel} from "@/lib/membership-levels";
import {calculatePointReward,effectiveRewardPoints,parseRewardMoney,validRewardPoints} from "@/lib/point-reward-calculator";
export type RewardOption={id:string;business_id:string;label:string;retail_cents:number|null;cost_cents:number|null;active:boolean;position:number;points_cost?:number|null};
export function RewardCatalog({businessId,options,onSaved,currency,intermediate=false,points=false,pointsRate=0,defaultPoints=0,membershipLevels=[]}:{membershipLevels?:MembershipLevel[];points?:boolean;pointsRate?:number;defaultPoints?:number;currency:string;businessId:string;options:RewardOption[];onSaved:()=>Promise<void>;intermediate?:boolean}){
 const table=intermediate?"milestone_reward_options":"reward_options";
 const pointReward=points&&!intermediate;
 const formatMoney=(cents:number)=>new Intl.NumberFormat("es-MX",{style:"currency",currency}).format(cents/100);
 const formatPercent=(percent:number)=>percent>0&&percent<0.01?"< 0.01%":percent.toLocaleString("es-MX",{maximumFractionDigits:2})+"%";
 const [view,setView]=useState<"list"|"create"|"edit">("list"),[editing,setEditing]=useState<string|null>(null),[label,setLabel]=useState(""),[cost,setCost]=useState(""),[retail,setRetail]=useState(""),[pointsCost,setPointsCost]=useState("");
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 function beginCreate(){setEditing(null);setLabel("");setCost("");setRetail("");setPointsCost("");setView("create");setError("");setMessage("")}
 function beginEdit(option:RewardOption){setEditing(option.id);setLabel(option.label);setCost(option.cost_cents==null?"":String(option.cost_cents/100));setRetail(option.retail_cents==null?"":String(option.retail_cents/100));setPointsCost(option.points_cost==null?"":String(option.points_cost));setView("edit");setError("");setMessage("")}
 function cancel(){setView("list");setEditing(null);setError("")}
 async function save(e:FormEvent){
  e.preventDefault();const name=label.trim();
  if(name.length<2||name.length>120){setError("Escribe un nombre entre 2 y 120 caracteres.");return}
  const costCents=parseRewardMoney(cost);
  if(costCents!==null&&!Number.isFinite(costCents)){setError("Coste inválido.");return}
  const retailCents=pointReward?parseRewardMoney(retail):null;
  if(retailCents!==null&&!Number.isFinite(retailCents)){setError("Precio de venta inválido.");return}
  const pts=pointsCost.trim()===""?null:Number(pointsCost);if(pointReward&&pts!==null&&!validRewardPoints(pts)){setError("Puntos inválidos.");return}
  const pointFields:{points_cost?:number|null;retail_cents?:number|null}=pointReward?{points_cost:pts,retail_cents:retailCents}:{};
  setBusy(true);setError("");setMessage("");
  const query=view==="edit"&&editing?
   db().from(table).update({label:name,cost_cents:costCents,...pointFields}).eq("id",editing).eq("business_id",businessId):
   db().from(table).insert({business_id:businessId,label:name,retail_cents:null,cost_cents:costCents,active:true,position:options.length,...pointFields});
  const result=await query;
  setBusy(false);if(result.error){setError(result.error.message);return}
  setView("list");setEditing(null);setLabel("");setMessage("Recompensa guardada.");await onSaved();
 }
 async function toggle(option:RewardOption){
  setBusy(true);setError("");setMessage("");
  const result=await db().from(table).update({active:!option.active}).eq("id",option.id).eq("business_id",businessId);
  setBusy(false);if(result.error){setError(result.error.message);return}
  setMessage("Recompensas actualizadas.");await onSaved();
 }
 return <section className="panel-card lp-rewards" style={{marginTop:22}}>
  {view==="list"?<>
   <div className="content-heading lp-rewards-heading"><div><h2><Gift size={20}/> {intermediate?"Catálogo de regalos intermedios":pointReward?"Catálogo de premios por puntos":"Catálogo de regalos finales"}</h2><p className="muted">{intermediate?"Crea regalos exclusivos para los hitos de sellos. Los inactivos no se conceden en futuros cruces; los ya ganados se conservan.":pointReward?"Configura los puntos de canje y simula la rentabilidad de cada premio.":"Crea regalos y descuentos para elegir al completar la tarjeta."}</p></div>
    <button type="button" className="button button-dark button-sm" onClick={beginCreate}><Plus size={17}/> Añadir regalo</button></div>
   {options.length?options.map(option=>{
    const required=pointReward?effectiveRewardPoints(option.points_cost==null?"":String(option.points_cost),defaultPoints):null;
    const estimate=pointReward?calculatePointReward(required,membershipLevels[0]?.rate??pointsRate,option.retail_cents,option.cost_cents):null;
    const lastEstimate=membershipLevels.length>1?calculatePointReward(required,membershipLevels[membershipLevels.length-1].rate,option.retail_cents,option.cost_cents):null;
    const range=(first:number,last:number|null|undefined)=>formatPercent(first)+(last!=null&&last!==first?" – "+formatPercent(last):"");
    return <div key={option.id} className="activity-row lp-reward-row">
    <div className="activity-icon positive"><Gift size={17}/></div>
    <div><strong>{option.label}</strong>{pointReward&&required!==null&&<small>{required.toLocaleString("es-MX")} puntos{option.points_cost==null?" (umbral general)":""}</small>}
    {pointReward&&option.retail_cents!=null&&<small>{formatMoney(option.retail_cents)} de precio de venta</small>}
    <small>{option.cost_cents==null?"Coste sin registrar":formatMoney(option.cost_cents)+" de coste"}</small>
    {pointReward&&estimate&&(estimate.customerPercent!==null||estimate.costPercent!==null)&&<small>{estimate.customerPercent!==null?range(estimate.customerPercent,lastEstimate?.customerPercent)+" de valor percibido":""}{estimate.customerPercent!==null&&estimate.costPercent!==null?" · ":""}{estimate.costPercent!==null?range(estimate.costPercent,lastEstimate?.costPercent)+" de coste sobre ventas":""}</small>}</div>
    <button type="button" className="inline-table-button" disabled={busy} onClick={()=>beginEdit(option)} aria-label={"Editar "+option.label}><Pencil size={15}/> Editar</button>
    <button type="button" className={"table-pill "+(option.active?"":"inactive")} disabled={busy} onClick={()=>void toggle(option)} aria-label={(option.active?"Desactivar ":"Activar ")+option.label}>{option.active?"Activo":"Inactivo"}</button>
   </div>}):<div className="campaign-empty-state"><Gift size={25}/><h3>Todavía no hay regalos</h3><p>Añade un café, una hamburguesa o un descuento.</p><button type="button" className="button button-outline" onClick={beginCreate}><Plus size={17}/> Crear regalo</button></div>}
  </>:<>
   <div className="content-heading lp-rewards-heading"><div><h2>{view==="edit"?(intermediate?"Editar regalo intermedio":"Editar regalo"):(intermediate?"Nuevo regalo intermedio":"Nuevo regalo")}</h2><p className="muted">{pointReward?"Define el premio y comprueba su rentabilidad antes de guardarlo.":"Registra el coste real si quieres medir la inversión en regalos."}</p></div><button type="button" className="button button-outline button-sm" onClick={cancel}><X size={17}/> Cancelar</button></div>
   <form className="form-stack lp-reward-form" onSubmit={save}>
    <label>Nombre del regalo o descuento<input autoFocus required minLength={2} maxLength={120} value={label} onChange={e=>setLabel(e.target.value)} placeholder="Ej. Café gratis, 15% de descuento, 10 € de descuento"/></label>
    {pointReward?<PointRewardCalculator currency={currency} rate={pointsRate} defaultPoints={defaultPoints} membershipLevels={membershipLevels} retail={retail} onRetail={setRetail} cost={cost} onCost={setCost} points={pointsCost} onPoints={setPointsCost}/>:<label>Coste interno ({currency}, opcional)<input type="number" min="0" max="1000000" step=".01" value={cost} onChange={e=>setCost(e.target.value)} placeholder="Sin coste registrado"/><small>Se conservará el coste vigente en cada canje. Vacío significa desconocido, no cero.</small></label>}
    <button className="button button-dark" type="submit" disabled={busy}>{busy?"Guardando...":"Guardar regalo"} <Check size={17}/></button>
   </form>
  </>}
  {error&&<div className="alert error" role="alert">{error}</div>}
  {message&&view==="list"&&<div className="alert success"><Check size={16}/>{message}</div>}
 </section>;
}
