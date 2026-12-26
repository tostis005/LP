"use client";
import {useEffect,useRef,useState} from "react";
import {Award,CheckCircle2} from "lucide-react";
import {readableCardText} from "@/lib/customer-card-contrast";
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
  <div className="membership-level-heading"><span className="membership-progress-icon" style={{background:current.color}}><Award size={22} color={readableCardText(current.color,"#fff")}/></span><div><small>Tu nivel</small><strong>{current.name}</strong></div></div>
  {celebration&&<div className="membership-celebration" role="status"><CheckCircle2 size={18}/>{celebration}</div>}
  <p>Ganas <b>{fmt(current.rate)} puntos</b> por cada 1 {currency} de compra.</p>
  {next?<><div className="membership-progress-label"><span>{current.name}</span><b>{next.name}</b></div><div className="membership-progress-track" role="progressbar" aria-label="Progreso de membresía" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}><span style={{width:percent+"%",background:current.color}}/></div><p>Te faltan <b>{fmt(remaining)} puntos históricos</b> para desbloquear {next.name} y ganar {fmt(next.rate)} puntos por cada 1 {currency}.</p></>:<p><b>¡Has alcanzado el nivel máximo!</b></p>}
 </section>;
}
