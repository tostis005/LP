"use client";
import {useState} from "react";
import {ChevronDown} from "lucide-react";
const units=[{label:"Segundos",factor:1},{label:"Minutos",factor:60},{label:"Horas",factor:3600},{label:"Días",factor:86400}] as const;
export const MAX_AWARD_INTERVAL=365*86400;
export function AwardIntervalInput({seconds,onChange}:{seconds:number;onChange:(seconds:number)=>void}){
 const [factor,setFactor]=useState<number>(()=>seconds>0?[...units].reverse().find(u=>seconds%u.factor===0)?.factor||1:1);
 const amount=seconds/factor;
 return <div className="award-interval-field"><label htmlFor="award-interval-value">Espera mínima entre compras</label><div className="award-interval-controls">
 <input id="award-interval-value" aria-label="Cantidad de espera" type="number" required min={0} max={Math.floor(MAX_AWARD_INTERVAL/factor)} step={1} value={amount} onChange={e=>onChange(Number(e.target.value)*factor)}/>
 <div className="award-interval-unit"><select aria-label="Unidad de espera" value={factor} onChange={e=>{const next=Number(e.target.value);setFactor(next);onChange(amount*next)}}>{units.map(u=><option value={u.factor} key={u.factor}>{u.label}</option>)}</select><ChevronDown size={16} aria-hidden="true"/></div></div><small className="muted">0 = sin espera mínima.</small></div>;
}
