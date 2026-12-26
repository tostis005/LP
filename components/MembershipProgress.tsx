"use client";
import {useEffect,useRef,useState} from "react";
import {Award,CheckCircle2,ChevronDown} from "lucide-react";
import {membershipProgress,type MembershipLevels} from "@/lib/membership-levels";
import "./membership-levels.css";

const fmt=(n:number)=>n.toLocaleString("es-MX",{maximumFractionDigits:2});
export function MembershipProgress({membershipId,config,earned,attained,currency}:{membershipId:string;config?:MembershipLevels;earned:number;attained?:number;currency:string}){
 const progress=membershipProgress(config,earned,attained);
 const index=progress?.index??-1;
 const previous=useRef({membershipId,index});
 const levelName=progress?.current.name;
 const [celebration,setCelebration]=useState("");
 useEffect(()=>{
  const before=previous.current;previous.current={membershipId,index};
  if(before.membershipId===membershipId&&before.index>=0&&index>before.index&&levelName){
   setCelebration("¡Has subido a "+levelName+"!");const timer=setTimeout(()=>setCelebration(""),6500);return()=>clearTimeout(timer);
  }
  setCelebration("");
 },[membershipId,index,levelName]);
 if(!progress)return null;
 const {current,next,remaining,percent}=progress;
 return <section className="membership-progress" aria-label="Nivel de membresía">
  <div className="membership-summary">
   <strong><Award size={16} aria-hidden="true"/>Nivel {current.name}</strong>
   <small>{fmt(current.rate)} {current.rate===1?"punto":"puntos"} por 1 {currency}</small>
  </div>
  {celebration&&<div className="membership-celebration" role="status"><CheckCircle2 size={18}/>{celebration}</div>}
  {next?<><div className="membership-progress-track" role="progressbar" aria-label="Progreso de membresía" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}><span style={{width:percent+"%",background:current.color}}/></div><p>Te {remaining===1?"falta":"faltan"} <b>{fmt(remaining)} {remaining===1?"punto":"puntos"}</b> para {next.name} · {fmt(next.rate)} {next.rate===1?"punto":"puntos"} por 1 {currency}</p></>:<p><b>¡Has alcanzado el nivel máximo!</b></p>}
  {config && config.levels.length>1 && <details key={membershipId} className="membership-guide">
   <summary><span className="guide-show">Ver niveles</span><span className="guide-hide">Ocultar niveles</span><ChevronDown size={15} aria-hidden="true"/></summary>
   <div className="membership-guide-list" tabIndex={0} role="region" aria-label="Comparar niveles">
    <table aria-label="Puntos necesarios y beneficios">
     <thead><tr><th scope="col">Nivel</th><th scope="col">Desde (puntos)</th><th scope="col">Puntos por 1 {currency}</th></tr></thead>
     <tbody>{config.levels.map((level,i)=>
      <tr key={level.threshold} aria-current={i===index?"step":undefined}>
       <th scope="row"><i aria-hidden="true" style={{backgroundColor:level.color}}/>{level.name}{i===index&&<small>Tu nivel</small>}</th>
       <td>{fmt(level.threshold)}</td><td>{fmt(level.rate)}</td>
      </tr>
     )}</tbody>
    </table>
   </div>
  </details>}
 </section>;
}
