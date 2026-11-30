"use client";
import {StampMilestoneIcon} from "./StampMilestoneIcon";
import {milestoneAt,type MilestoneRule} from "@/lib/milestones";
import "./stamp-milestones.css";
import type {CSSProperties,ReactNode} from "react";
import {useBalancePulse,newStampIndex} from "@/lib/client/balance-pulse";
import {STAMP_OPTIONS,DEFAULT_STAMP,resolveStampIcon,type StampKind} from "@/lib/stamp-drawings";
import {KreyvIcon} from "@/components/KreyvIcon";
import {stampImageUrl} from "@/lib/asset-images";
import {readableCardText} from "@/lib/customer-card-contrast";

export {STAMP_OPTIONS,DEFAULT_STAMP};
export type {StampKind};
export function StampMark({kind=DEFAULT_STAMP,size=30,color}:{kind?:string|null;size?:number;color?:string}){
 return <KreyvIcon name={resolveStampIcon(kind)} size={size} color={color}/>;
}
export function StampGrid({total,earned,kind=DEFAULT_STAMP,imageUrl,color,className="",locale="es",milestones=[],animateEarned=false,animateFrom}:{total:number;earned:number;kind?:string|null;imageUrl?:string|null;color?:string|null;className?:string;locale?:"es"|"en";milestones?:MilestoneRule[];animateEarned?:boolean;animateFrom?:number}){
 const count=Math.min(30,Math.max(1,Math.floor(Number(total)||8)));
 const filled=Math.max(0,Math.floor(Number(earned)||0));
 const pulse=useBalancePulse(filled,animateEarned);
 const from=animateFrom??pulse?.from;
 const cols=count<=6?count:Math.min(6,Math.ceil(count/Math.ceil(count/6)));
 const rewardSlots=Array.from({length:count},(_,i)=>milestoneAt(milestones,i+1,count));
 const markerInk=color||"var(--color-brand, #76283E)";
 const markerPaper=readableCardText(color||"#76283E",undefined);
 const rewardPositions=rewardSlots.flatMap((m,i)=>m?[i+1]:[]);
 const progress=locale==="en"?Math.min(filled,count)+" of "+count+" stamps":Math.min(filled,count)+" de "+count+" sellos";
 return <div className={"stamp-grid "+className+(count>=21?" is-very-dense":count>12?" is-dense":"")} role="img" aria-label={progress+(rewardPositions.length?(locale==="en"?". Experiences at stamps ":". Experiencias en los sellos ")+rewardPositions.join(", "):"")} style={{"--stamp-columns":String(cols),"--stamp-rows":String(Math.ceil(count/cols))} as CSSProperties}>
  {Array.from({length:count},(_,i)=>{
   const milestone=rewardSlots[i],earnedStamp=i<filled,fresh=from!==undefined&&newStampIndex(i,from,filled),showMilestone=!!milestone&&!earnedStamp;
   return <div className={"stamp-slot"+(earnedStamp?" is-filled":"")+(showMilestone?" has-milestone":"")+(fresh?" is-newly-earned":"")} key={i} title={milestone?(locale==="en"?"Stamp ":"Sello ")+(i+1)+" · "+milestone.label:undefined} style={{...(earnedStamp&&color?{color}:{}),...(milestone?{"--milestone-ink":markerInk,"--milestone-paper":markerPaper}:{}),...(fresh?{"--stamp-arrival-delay":Math.min(7,Math.max(0,i-Math.floor(from??0)))*85+"ms"}:{})} as CSSProperties}>
    {showMilestone&&<span className="stamp-milestone-mark" aria-hidden="true"><StampMilestoneIcon kind={milestone?.kind}/></span>}
    {earnedStamp&&(imageUrl?<img src={stampImageUrl(imageUrl,96)} alt="" loading="lazy" decoding="async" draggable={false}/>:<StampMark kind={kind} size={24}/>)}
   </div>;
  })}
 </div>;
}

export function LiveBalanceValue({balance,animate=false,children}:{balance:number;animate?:boolean;children:ReactNode}){
 const pulse=useBalancePulse(balance,animate);
 return <span key={pulse?.key||0} className={pulse?"live-balance-pop":undefined}>{children}</span>;
}
