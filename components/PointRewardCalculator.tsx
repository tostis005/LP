"use client";
import {useState} from "react";
import {Calculator} from "lucide-react";
import type {MembershipLevel} from "@/lib/membership-levels";
import {calculatePointReward,effectiveRewardPoints,parseRewardMoney,marginAfterReward,pointsForCustomerPercent,MAX_REWARD_POINTS} from "@/lib/point-reward-calculator";
import "./point-reward-calculator.css";

type Props={currency:string;rate:number;defaultPoints:number;retail:string;onRetail:(value:string)=>void;cost:string;onCost:(value:string)=>void;points:string;onPoints:(value:string)=>void;membershipLevels?:MembershipLevel[]};

const numberFormat=new Intl.NumberFormat("es-MX",{maximumFractionDigits:2});
function percentage(value:number|null|undefined){
 if(value==null||!Number.isFinite(value))return "—";
 return value>0&&value<0.01?"< 0.01%":value<0&&value>-.01?"> −0.01%":numberFormat.format(value)+"%";
}

export function PointRewardCalculator({currency,rate,defaultPoints,retail,onRetail,cost,onCost,points,onPoints,membershipLevels=[]}:Props){
 const [targetDraft,setTargetDraft]=useState<string|null>(null),[margin,setMargin]=useState(""),[reference,setReference]=useState(0);
 const hasLevels=membershipLevels.length>0;
 const levels=hasLevels?membershipLevels:[{name:"Regla general",threshold:0,rate,color:"#64748b"}];
 const selected=levels[Math.min(reference,levels.length-1)];
 const selectedRate=selected.rate;
 const priceCents=parseRewardMoney(retail),costCents=parseRewardMoney(cost);
 const effectivePoints=effectiveRewardPoints(points,defaultPoints);
 const estimate=calculatePointReward(effectivePoints,selectedRate,priceCents,costCents);
 const hasRate=Number.isFinite(selectedRate)&&selectedRate>0;
 const canSuggest=hasRate&&priceCents!==null&&Number.isFinite(priceCents)&&priceCents>0;
 const actualPercent=estimate?.customerPercent;
 const actualInput=actualPercent!=null&&actualPercent>0?String(Number(actualPercent.toPrecision(8))):actualPercent===0?"0":"";
 const target=targetDraft??actualInput;
 const targetPoints=targetDraft!==null&&targetDraft.trim()!==""?pointsForCustomerPercent(priceCents,selectedRate,Number(targetDraft)):null;
 const marginValue=margin.trim()===""?NaN:Number(margin);
 const marginValid=Number.isFinite(marginValue)&&marginValue>=0&&marginValue<=100;
 function changeTarget(value:string){
  setTargetDraft(value);
  const suggested=value.trim()===""?null:pointsForCustomerPercent(priceCents,selectedRate,Number(value));
  if(suggested!==null)onPoints(String(suggested));
 }
 function applyTarget(value:number){
  const suggested=pointsForCustomerPercent(priceCents,selectedRate,value);
  if(suggested!==null){setTargetDraft(null);onPoints(String(suggested))}
 }
 return <div className="point-reward-calculator">
  <header className="point-reward-calculator-heading"><Calculator size={22} aria-hidden="true"/><div><h3>Calculadora de rentabilidad</h3><p>{hasRate?<>{hasLevels?"Compara la rentabilidad en todos los niveles.":<>{numberFormat.format(rate)} {rate===1?"punto":"puntos"} por cada 1 {currency} de compra</>}</>:"Configura la regla de acumulación de puntos para calcular la rentabilidad."}</p></div></header>
  <div className="form-two point-reward-inputs">
   <label>Precio de venta ({currency})<input type="number" min="0" max="1000000" step=".01" inputMode="decimal" value={retail} onChange={e=>{setTargetDraft(null);onRetail(e.target.value)}} placeholder="Ej. 20.00"/><small>Valor habitual del regalo para el cliente.</small></label>
   <label>Coste interno ({currency})<input type="number" min="0" max="1000000" step=".01" inputMode="decimal" value={cost} onChange={e=>onCost(e.target.value)} placeholder="Ej. 5.00"/><small>Lo que te cuesta entregarlo. Vacío = desconocido.</small></label>
   {hasLevels&&<label>Nivel de referencia<select value={Math.min(reference,levels.length-1)} onChange={e=>{setReference(Number(e.target.value));setTargetDraft(null)}}>{levels.map((l,i)=><option key={i} value={i}>{l.name} · {numberFormat.format(l.rate)} pts/{currency}</option>)}</select><small>El objetivo de valor percibido calcula los puntos para este nivel. El premio cuesta los mismos puntos en todos los niveles.</small></label>}
   <label>Valor percibido objetivo (%)<input type="number" step="any" inputMode="decimal" disabled={!canSuggest} value={target} onChange={e=>changeTarget(e.target.value)} onBlur={()=>setTargetDraft(null)} placeholder="Ej. 15"/><small>{canSuggest?"Cambia el porcentaje para calcular los puntos.":"Introduce un precio de venta positivo."}</small></label>
   <label>Puntos necesarios<input type="number" min="1" max={MAX_REWARD_POINTS} step="1" inputMode="numeric" value={points} onChange={e=>{setTargetDraft(null);onPoints(e.target.value)}} placeholder={defaultPoints>0?String(defaultPoints):"Umbral general"}/><small>{points.trim()===""?"Se usa el umbral general del programa.":"Puedes ajustar los puntos manualmente."}</small></label>
   <label>Margen bruto habitual de las ventas (%)<input type="number" min="0" max="100" step="any" inputMode="decimal" value={margin} onChange={e=>setMargin(e.target.value)} placeholder="Ej. 35"/><small>Opcional, para estimar el margen que conservas después del premio. No se guarda.</small></label>
  </div>
  {targetDraft!==null&&targetDraft.trim()!==""&&targetPoints===null&&<p className="point-reward-feedback" role="status">Introduce un porcentaje positivo que produzca entre 1 y {numberFormat.format(MAX_REWARD_POINTS)} puntos.</p>}
  {canSuggest&&<div className="point-reward-presets" aria-label="Valores percibidos habituales"><span>Probar:</span>{[10,15,20].map(value=><button type="button" className="button button-outline button-sm" key={value} disabled={pointsForCustomerPercent(priceCents,selectedRate,value)===null} onClick={()=>applyTarget(value)}>{value}%</button>)}</div>}
  {margin.trim()!==""&&!marginValid&&<p className="point-reward-feedback" role="status">Introduce un margen de entre 0 y 100%.</p>}
  <div className="point-reward-level-comparison" aria-live="polite">
   {levels.map((level,i)=>{
    const metrics=calculatePointReward(effectivePoints,level.rate,priceCents,costCents);
    const remaining=marginAfterReward(metrics?.costPercent??null,marginValue);
    return <section key={i} className="point-reward-level-result">
     {hasLevels&&<header><span className="point-reward-level-dot" style={{background:level.color}}/><strong>{level.name}</strong><small>{numberFormat.format(level.rate)} pts/{currency}</small></header>}
     <div className="point-reward-results">
      <div className="point-reward-perceived"><span>Valor percibido</span><strong>{percentage(metrics?.customerPercent)}</strong><small>Recompensa para el cliente sobre ventas</small></div>
      <div><span>Coste real</span><strong>{percentage(metrics?.costPercent)}</strong><small>Coste del premio sobre ventas</small></div>
      <div className={remaining!==null&&remaining<0?"point-reward-loss":"point-reward-profit"}><span>Margen restante</span><strong>{percentage(remaining)}</strong><small>{remaining!==null?remaining<0?"El coste supera el margen bruto":"Margen bruto menos coste del premio":"Introduce coste y margen bruto"}</small></div>
     </div>
    </section>
   })}
  </div>
  <p className="point-reward-feedback">Estimación sobre ventas con la tasa de cada nivel, suponiendo canje de todos los puntos y sin bonos ni multiplicadores temporales. El margen restante es bruto, no beneficio neto; no incluye otros gastos. Los puntos se redondean hacia arriba al calcularlos desde un porcentaje.</p>
 </div>;
}
