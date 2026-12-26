"use client";
import {Plus,Trash2} from "lucide-react";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {membershipColors,MAX_MEMBERSHIP_LEVELS,EMPTY_MEMBERSHIP_LEVELS,type MembershipLevels,type MembershipLevel} from "@/lib/membership-levels";
import "./membership-levels.css";

export function MembershipLevelSettings({value,baseRate,currency,onChange}:{value?:MembershipLevels; baseRate:number;currency:string;onChange:(config:MembershipLevels)=>void}){
 const config=value??EMPTY_MEMBERSHIP_LEVELS;
 const levels=config.levels;
 function toggle(enabled:boolean){
  onChange({enabled,levels:levels.length?levels:[{name:"Nivel inicial",threshold:0,rate:Number(baseRate),color:membershipColors[0]}]});
 }
 function update(index:number,patch:Partial<MembershipLevel>){
  onChange({...config,levels:levels.map((l,i)=>i===index?{...l,...patch}:l)});
 }
 function add(){
  const last=levels[levels.length-1];
  onChange({...config,levels:[...levels,{name:"Nivel "+(levels.length+1),threshold:Math.min(2147483647,last.threshold+1000),rate:Math.min(100,Math.round((last.rate+1)*100)/100),color:membershipColors[levels.length%membershipColors.length]}]});
 }
 return <fieldset className="membership-settings">
  <legend>Niveles de membresía</legend>
  <div className="check-control kreyvi-setting-row"><label htmlFor="membership-levels-enabled"><strong>Activar niveles</strong><small>Los clientes ascienden por los puntos históricos acumulados; no pierden niveles al canjear ni con el paso del tiempo.</small></label><KreyviSwitch id="membership-levels-enabled" checked={config.enabled} onChange={e=>toggle(e.target.checked)}/></div>
  {config.enabled&&<>
   <div className="membership-level-editor">
    {levels.map((level,i)=><div className="membership-level-box" key={i}>
     <div className="membership-level-heading"><span className="membership-level-color" style={{background:level.color}}/><strong>{i===0?"Nivel inicial":"Nivel "+(i+1)}</strong>
      {i>0&&i===levels.length-1&&<button type="button" className="button button-outline button-sm" aria-label={"Eliminar nivel "+(i+1)} onClick={()=>onChange({...config,levels:levels.slice(0,-1)})}><Trash2 size={16}/></button>}
     </div>
     <label className="membership-level-name">Nombre<input required maxLength={50} value={level.name} onChange={e=>update(i,{name:e.target.value})}/></label>
     <label className="membership-level-threshold">Puntos históricos para acceder<input required type="number" min={i===0?0:(levels[i-1].threshold+1)} max={2147483647} step="1" disabled={i===0} value={Number.isFinite(level.threshold)?level.threshold:""} onChange={e=>update(i,{threshold:e.target.valueAsNumber})}/></label>
     <label className="membership-level-rate">Puntos por 1 {currency}<input required type="number" min={i===0?0.01:levels[i-1].rate} max="100" step=".01" value={Number.isFinite(level.rate)?level.rate:""} onChange={e=>update(i,{rate:e.target.valueAsNumber})}/></label>
     <label className="membership-level-color-input">Color <input type="color" value={level.color} onChange={e=>update(i,{color:e.target.value})}/></label>
    </div>)}
   </div>
   <button type="button" className="button button-outline" disabled={levels.length>=MAX_MEMBERSHIP_LEVELS} onClick={add}><Plus size={18}/> Añadir nivel</button>
   <small className="muted">El nuevo ritmo se aplica desde la siguiente compra. Solo puedes eliminar el último nivel si ningún cliente lo ha alcanzado. Los cambios se aplican al guardar el programa.</small>
  </>}
 </fieldset>;
}
