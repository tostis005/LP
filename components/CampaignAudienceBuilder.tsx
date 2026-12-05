"use client";
import {useState} from "react";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {Plus,Trash2,Users,SlidersHorizontal} from "lucide-react";
import {audienceMetricLabels,contactable,audienceTotal,type AudienceConfig,type AudiencePrice,type AudienceChannel,type Metric,type Rule} from "@/lib/campaign-audience";
import "./campaign-audience.css";
type CampaignLocation={id:string;name:string};
type Props={locations?:CampaignLocation[];value:AudienceConfig;onChange:(v:AudienceConfig)=>void;price:AudiencePrice|null;loading:boolean;selected:AudienceChannel[];programType?:string;disabled?:boolean;error?:string};
const money=(n:number,c:string)=>new Intl.NumberFormat("es-MX",{style:"currency",currency:c}).format(n/100);
const number=(v:string,min=0,max=1000000000,integer=true)=>{const n=Number(v);return Math.min(max,Math.max(min,Number.isFinite(n)?integer?Math.floor(n):n:min))};
export function CampaignAudienceBuilder({locations=[],value,onChange,price,loading,selected,programType,disabled=false,error}:Props){
 const [segmenting,setSegmenting]=useState(false);
 const segmented=segmenting||value.rules.length>0||!!value.rank;
 const labels=audienceMetricLabels(programType),metrics=Object.keys(labels).filter(x=>x!=="remaining"||programType!=="cashback") as Metric[];
 const update=(i:number,rule:Rule)=>onChange({...value,rules:value.rules.map((r,j)=>i===j?rule:r)});
 const currency=price?.currency||"MXN",cost=audienceTotal(price,selected),over=value.budget_cents!==null&&cost>value.budget_cents;
 return <section className="audience-builder" aria-label="Segmentación de clientes">
 <header><SlidersHorizontal size={20}/><div><strong>¿A quién quieres llegar?</strong><p>Combina condiciones y ordena el resultado. Sin reglas, se seleccionan los clientes de este negocio con permiso y un canal válido.</p></div></header>
 {locations.length>1&&<fieldset className="form-stack"><legend>Establecimientos del programa común</legend>
  <label className="audience-checkbox"><input type="checkbox" checked={!value.location_ids} disabled={disabled} onChange={e=>{if(e.target.checked){const {location_ids,...rest}=value;onChange(rest)}else onChange({...value,location_ids:[locations[0].id]})}}/> Toda la cadena</label>
  {locations.map(l=><label key={l.id} className="audience-checkbox"><input type="checkbox" disabled={disabled} checked={!value.location_ids||value.location_ids.includes(l.id)} onChange={e=>{const ids=value.location_ids||locations.map(x=>x.id);const next=e.target.checked?[...new Set([...ids,l.id])]:ids.filter(x=>x!==l.id);if(next.length)onChange({...value,location_ids:next});}}/> {l.name}</label>)}
  {value.location_ids?.some(id=>!locations.some(l=>l.id===id))&&<p className="alert error">Hay locales que ya no están disponibles. Selecciona toda la cadena o actualiza los locales antes de enviar.</p>}
  <small>Incluye clientes dados de alta o con compras verificadas en los locales seleccionados. El saldo sigue siendo común; las visitas y el gasto de las reglas se calculan en estos locales. Cada persona se cuenta una vez.</small>
 </fieldset>}
 <label className="kreyvi-setting-row audience-segment-toggle"><span><strong>Segmentar audiencia</strong><small>{segmented?"Configura las condiciones y el ranking.":"Todos los clientes elegibles de este negocio."}</small></span><KreyviSwitch checked={segmented} disabled={disabled} onChange={e=>{setSegmenting(e.target.checked);if(!e.target.checked)onChange({...value,rules:[],rank:null})}}/></label>
 {segmented&&<>
 <div className="audience-rules">
 {value.rules.length>1&&<label>Los clientes deben cumplir<select disabled={disabled} value={value.match} onChange={e=>onChange({...value,match:e.target.value as AudienceConfig["match"]})}><option value="all">Todas las reglas (Y)</option><option value="any">Al menos una regla (O)</option></select></label>}
 {value.rules.map((rule,i)=><div className="audience-rule" key={i}><small>Regla {i+1}</small><button className="audience-remove" type="button" aria-label={"Quitar regla "+(i+1)} disabled={disabled} onClick={()=>onChange({...value,rules:value.rules.filter((_,j)=>i!==j)})}><Trash2 size={16}/></button>
 <label>Criterio<select value={rule.metric} disabled={disabled} onChange={e=>update(i,{...rule,metric:e.target.value as Metric,value:0})}>{metrics.map(m=><option key={m} value={m}>{labels[m]}</option>)}</select></label>
 <label>Condición<select value={rule.op} disabled={disabled} onChange={e=>update(i,{...rule,op:e.target.value as Rule["op"]})}><option value="gte">Como mínimo</option><option value="gt">Más de</option><option value="lte">Como máximo</option><option value="lt">Menos de</option><option value="eq">Exactamente</option></select></label>
 <label>Valor<input type="number" min="0" max="1000000000" step={rule.metric==="spend"?"0.01":"1"} value={rule.value} disabled={disabled} onChange={e=>update(i,{...rule,value:number(e.target.value,0,1000000000,rule.metric!=="spend")})}/></label></div>)}
 <button type="button" className="button button-outline button-sm" disabled={disabled||value.rules.length>=12} onClick={()=>onChange({...value,rules:[...value.rules,{metric:"earned",op:"gte",value:5}]})}><Plus size={16}/> Añadir regla</button>
 </div>
 <div className="audience-ranking"><label className="audience-checkbox"><KreyviSwitch checked={!!value.rank} disabled={disabled} onChange={e=>onChange({...value,rank:e.target.checked?{metric:"earned",direction:"desc",mode:"percent",value:20}:null})}/> Limitar a un grupo por ranking</label>
 {value.rank&&<div className="audience-rank-fields"><label>Ordenar por<select disabled={disabled} value={value.rank.metric} onChange={e=>onChange({...value,rank:{...value.rank!,metric:e.target.value as Metric}})}>{metrics.map(m=><option key={m} value={m}>{labels[m]}</option>)}</select></label><label>Orden<select disabled={disabled} value={value.rank.direction} onChange={e=>onChange({...value,rank:{...value.rank!,direction:e.target.value as "desc"|"asc"}})}><option value="desc">De mayor a menor</option><option value="asc">De menor a mayor</option></select></label><label>Seleccionar<select disabled={disabled} value={value.rank.mode} onChange={e=>onChange({...value,rank:{...value.rank!,mode:e.target.value as "percent"|"count",value:20}})}><option value="percent">Porcentaje (%)</option><option value="count">Número de clientes</option></select></label><label>{value.rank.mode==="percent"?"Porcentaje":"Clientes"}<input type="number" disabled={disabled} min="1" max={value.rank.mode==="percent"?100:1000000} value={value.rank.value} onChange={e=>onChange({...value,rank:{...value.rank!,value:number(e.target.value,1,value.rank!.mode==="percent"?100:1000000)}})}/></label></div>}
 {value.rank&&<small className="muted">El ranking se aplica a los clientes habilitados después de las reglas. El porcentaje se redondea hacia arriba; los empates se resuelven de forma estable.</small>}</div>
 </>}
 {value.rules.some(r=>r.metric==="inactive_days")&&<small className="muted">Los clientes sin compras no tienen última visita; para seleccionarlos usa Compras registradas = 0.</small>}
 <div className="audience-counter" aria-live="polite"><Users size={22}/><div><strong>{loading?"Calculando…":price?price.audience.toLocaleString("es-MX")+" de "+(price.eligible_base??price.audience).toLocaleString("es-MX")+" clientes elegibles":"—"}</strong><small>{loading?"Consultando los criterios":price?selected.length?contactable(price,selected).toLocaleString("es-MX")+" destinatarios únicos en los canales seleccionados":"Selecciona un canal de envío":"No se ha calculado la audiencia"}</small></div></div>
 <label>Presupuesto máximo de esta campaña (opcional, {currency})<input type="number" min="0" max="1000000000" step="0.01" placeholder="Sin límite adicional" disabled={disabled} value={value.budget_cents===null?"":value.budget_cents/100} onChange={e=>onChange({...value,budget_cents:e.target.value===""?null:Math.round(number(e.target.value,0,1000000000,false)*100)})}/></label>
 {value.budget_cents!==null&&price&&!loading&&<p className={over?"audience-over":"muted"} role="status">{over?"Superas el límite en "+money(cost-value.budget_cents,currency)+". Ajusta tus reglas o canales.":"Dentro del presupuesto · quedan "+money(value.budget_cents-cost,currency)}</p>}
 {error&&<p className="alert error" role="alert">{error}</p>}
 </section>
}
