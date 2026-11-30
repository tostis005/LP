import {Gift,Stamp,ChevronDown} from "lucide-react";
import type {ReactNode} from "react";
import type {MilestoneRule} from "@/lib/milestones";
import {StampMilestoneIcon} from "@/components/StampMilestoneIcon";
import {programPromise,type PublicProgram} from "@/lib/program-presentation";
function RewardAccordion({kind,title,children}:{kind:"milestones"|"promotions";title:string;children:ReactNode}){
 return <details className={"customer-card-accordion customer-card-"+kind}><summary><span className="panel-icon">{kind==="milestones"?<Stamp size={18}/>:<Gift size={18}/>}</span><span className="customer-card-accordion-title">{title}</span><ChevronDown className="customer-card-accordion-chevron" size={17}/></summary><div className="customer-card-accordion-content">{children}</div></details>
}
export function CardRewardRules({program,rules}:{program?:PublicProgram|null;rules:readonly MilestoneRule[]}){
 return <RewardAccordion kind="milestones" title="Premios y sellos">{program?.type==="stamps"?<div className="customer-stamp-reward-list">{[...rules].filter(r=>r.kind!=="review"&&r.kind!=="follow").sort((a,b)=>a.position-b.position).map(r=><div className="customer-stamp-reward-row" key={r.position}><span className="customer-stamp-reward-icon"><StampMilestoneIcon kind={r.kind}/></span><div><small>Sello {r.position}</small><strong>{r.label}</strong></div></div>)}{Number(program.reward_cost)>0&&<div className="customer-stamp-reward-row"><span className="customer-stamp-reward-icon"><Gift size={20}/></span><div><small>Sello {program.reward_cost} · Recompensa de la tarjeta</small><strong>{program.reward_label||"Tu recompensa final"}</strong></div></div>}</div>:<p>{program?programPromise(program):"No hay recompensas configuradas."}</p>}</RewardAccordion>
}
export function CardPromotions({children}:{children?:ReactNode}){
 return <RewardAccordion kind="promotions" title="Premios y promociones">{children??<p className="customer-promotions-empty">No hay premios ni promociones disponibles.</p>}</RewardAccordion>
}
