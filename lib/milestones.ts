export type MilestoneRule={position:number;label:string;kind?:"coupon"|"wheel"|"scratch"|"surprise"|"review"|"follow"};
export type MilestoneGrant={id:string;position:number;label:string;issued_at:string;available:boolean;redeemed:boolean};
export type MilestoneDetails={rules:MilestoneRule[];grants:MilestoneGrant[]};
export const emptyMilestones:MilestoneDetails={rules:[],grants:[]};

/** One marker for each intermediate position; ignore invalid and final stamps. */
export function milestoneAt(rules:readonly MilestoneRule[],position:number,total:number){
 return position>=1&&position<=total?rules.find(rule=>rule.kind!=="review"&&rule.kind!=="follow"&&rule.position===position&&(position<total||!!rule.kind&&rule.kind!=="coupon")):undefined;
}
export function availableMilestonePositions(total:number,rules:readonly {position:number;active:boolean}[],includeFinal=false){
 return Array.from({length:Math.max(0,Math.min(includeFinal?30:29,Math.floor(total)-(includeFinal?0:1)))},(_,i)=>i+1).filter(i=>!rules.some(r=>r.active&&r.position===i));
}

/** Group ordering follows the first currently assigned stamp, not creation order or retired positions. */
export function experiencePositions(rules:readonly {position:number;active:boolean}[]){
 const active=rules.filter(r=>r.active);return [...new Set((active.length?active:rules).map(r=>r.position))].sort((a,b)=>a-b);
}
export function orderedExperienceGroups<T extends {position:number;active:boolean}>(groups:ReadonlyMap<string,T[]>){
 return Array.from(groups.entries()).sort(([ka,a],[kb,b])=>(experiencePositions(a)[0]??Infinity)-(experiencePositions(b)[0]??Infinity)||Number(b.some(r=>r.active))-Number(a.some(r=>r.active))||ka.localeCompare(kb));
}
