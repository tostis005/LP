"use client";
import {useState} from "react";
import {Calculator} from "lucide-react";
import {calculatePointReward,effectiveRewardPoints,parseRewardMoney,percentOfGrossMargin,pointsForCustomerPercent,MAX_REWARD_POINTS} from "@/lib/point-reward-calculator";
import "./point-reward-calculator.css";

type Props={currency:string;rate:number;defaultPoints:number;retail:string;onRetail:(value:string)=>void;cost:string;onCost:(value:string)=>void;points:string;onPoints:(value:string)=>void};

const numberFormat=new Intl.NumberFormat("es-MX",{maximumFractionDigits:2});
function percentage(value:number|null|undefined){
 if(value==null||!Number.isFinite(value))return "—";
 return value>0&&value<0.01?"< 0.01%":numberFormat.format(value)+"%";
}

export function PointRewardCalculator({currency,rate,defaultPoints,retail,onRetail,cost,onCost,points,onPoints}:Props){
 const [targetDraft,setTargetDraft]=useState<string|null>(null),[margin,setMargin]=useState("");
 const priceCents=parseRewardMoney(retail),costCents=parseRewardMoney(cost);
 const effectivePoints=effectiveRewardPoints(points,defaultPoints);
 const estimate=calculatePointReward(effectivePoints,rate,priceCents,costCents);
 const hasRate=Number.isFinite(rate)&&rate>0;
 const canSuggest=hasRate&&priceCents!==null&&Number.isFinite(priceCents)&&priceCents>0;
 const actualPercent=estimate?.customerPercent;
 const actualInput=actualPercent!=null&&actualPercent>0?String(Number(actualPercent.toPrecision(8))):actualPercent===0?"0":"";
 const target=targetDraft??actualInput;
 const targetPoints=targetDraft!==null&&targetDraft.trim()!==""?pointsForCustomerPercent(priceCents,rate,Number(targetDraft)):null;
 const marginShare=percentOfGrossMargin(estimate?.costPercent??null,Number(margin));
 const money=(amount:number)=>new Intl.NumberFormat("es-MX",{style:"currency",currency}).format(amount);
 function changeTarget(value:string){
  setTargetDraft(value);
  const suggested=value.trim()===""?null:pointsForCustomerPercent(priceCents,rate,Number(value));
  if(suggested!==null)onPoints(String(suggested));
 }
 function applyTarget(value:number){
  const suggested=pointsForCustomerPercent(priceCents,rate,value);
  if(suggested!==null){setTargetDraft(null);onPoints(String(suggested))}
 }
 return <div className="point-reward-calculator">
  <header className="point-reward-calculator-heading"><Calculator size={22} aria-hidden="true"/><div><h3>Calculadora de rentabilidad</h3><p>{hasRate?<>{numberFormat.format(rate)} {rate===1?"punto":"puntos"} por cada 1 {currency} de compra</>:"Configura la regla de acumulación de puntos para calcular la rentabilidad."}</p></div></header>
  <div className="form-two point-reward-inputs">
   <label>Precio de venta ({currency})<input type="number" min="0" max="1000000" step=".01" inputMode="decimal" value={retail} onChange={e=>{setTargetDraft(null);onRetail(e.target.value)}} placeholder="Ej. 20.00"/><small>Valor habitual del regalo para el cliente.</small></label>
   <label>Coste interno ({currency})<input type="number" min="0" max="1000000" step=".01" inputMode="decimal" value={cost} onChange={e=>onCost(e.target.value)} placeholder="Ej. 5.00"/><small>Lo que te cuesta entregarlo. Vacío = desconocido.</small></label>
   <label>Valor percibido objetivo (%)<input type="number" step="any" inputMode="decimal" disabled={!canSuggest} value={target} onChange={e=>changeTarget(e.target.value)} onBlur={()=>setTargetDraft(null)} placeholder="Ej. 15"/><small>{canSuggest?"Cambia el porcentaje para calcular los puntos.":"Introduce un precio de venta positivo."}</small></label>
   <label>Puntos necesarios<input type="number" min="1" max={MAX_REWARD_POINTS} step="1" inputMode="numeric" value={points} onChange={e=>{setTargetDraft(null);onPoints(e.target.value)}} placeholder={defaultPoints>0?String(defaultPoints):"Umbral general"}/><small>{points.trim()===""?"Se usa el umbral general del programa.":"Puedes ajustar los puntos manualmente."}</small></label>
  </div>
  {targetDraft!==null&&targetDraft.trim()!==""&&targetPoints===null&&<p className="point-reward-feedback" role="status">Introduce un porcentaje positivo que produzca entre 1 y {numberFormat.format(MAX_REWARD_POINTS)} puntos.</p>}
  {canSuggest&&<div className="point-reward-presets" aria-label="Valores percibidos habituales"><span>Probar:</span>{[10,15,20].map(value=><button type="button" className="button button-outline button-sm" key={value} disabled={pointsForCustomerPercent(priceCents,rate,value)===null} onClick={()=>applyTarget(value)}>{value}%</button>)}</div>}
  <div className="point-reward-results" aria-live="polite">
   <div><span>Compra necesaria estimada</span><strong>{estimate?money(estimate.spend):"—"}</strong><small>Para alcanzar {effectivePoints!==null?numberFormat.format(effectivePoints)+" puntos":"el premio"}</small></div>
   <div className="point-reward-perceived"><span>Valor percibido real</span><strong>{percentage(actualPercent)}</strong><small>Precio de venta / compra</small></div>
   <div><span>Coste real para el negocio</span><strong>{percentage(estimate?.costPercent)}</strong><small>Coste interno / compra</small></div>
  </div>
  <p className="point-reward-feedback">Los puntos se redondean hacia arriba al calcularlos desde un porcentaje. La compra es una estimación con la regla base; el redondeo por operación, los bonos y los puntos gratuitos pueden modificarla.</p>
  <details className="point-reward-margin">
   <summary>Calcular impacto en el margen bruto</summary>
   <div className="form-two">
    <label>Margen bruto habitual de las compras (%)<input type="number" step="any" inputMode="decimal" value={margin} onChange={e=>setMargin(e.target.value)} placeholder="Ej. 35"/><small>Opcional. No se guarda.</small></label>
    <div className="point-reward-margin-result"><span>Margen bruto destinado al regalo</span><strong>{percentage(marginShare)}</strong><small>Coste del regalo / margen bruto estimado de las compras.</small></div>
   </div>
   {margin.trim()!==""&&(Number(margin)<=0||Number(margin)>100||!Number.isFinite(Number(margin)))&&<p className="point-reward-feedback" role="status">Introduce un margen mayor que 0 y de hasta el 100%.</p>}
  </details>
 </div>;
}
