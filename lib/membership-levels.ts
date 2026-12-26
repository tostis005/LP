export type MembershipLevel={name:string;threshold:number;rate:number;color:string};
export type MembershipLevels={enabled:boolean;levels:MembershipLevel[]};
export const MAX_MEMBERSHIP_LEVELS=50;
export const EMPTY_MEMBERSHIP_LEVELS:MembershipLevels={enabled:false,levels:[]};
export const membershipColors=["#b87333","#64748b","#a16207","#27272a","#2563eb","#9333ea","#15803d"];

export function membershipLevelsError(config:MembershipLevels):string|null{
 if(config.levels.length>MAX_MEMBERSHIP_LEVELS||config.enabled&&!config.levels.length)return "Configura entre 1 y 50 niveles.";
 for(let i=0;i<config.levels.length;i++){
  const l=config.levels[i],previous=config.levels[i-1];
  if(!l.name.trim()||l.name.trim().length>50)return "Escribe un nombre de hasta 50 caracteres para cada nivel.";
  if(!Number.isSafeInteger(l.threshold)||l.threshold<0||l.threshold>2147483647||(i===0?l.threshold!==0:l.threshold<=previous.threshold))return "Los puntos históricos deben empezar en 0 y aumentar en cada nivel.";
  if(!Number.isFinite(l.rate)||l.rate<0.01||l.rate>100||Math.abs(l.rate*100-Math.round(l.rate*100))>1e-8||i>0&&l.rate<previous.rate)return "La tasa debe estar entre 0,01 y 100, con hasta dos decimales, y no disminuir.";
  if(!/^#[0-9a-f]{6}$/i.test(l.color))return "Selecciona un color válido.";
 }
 return null;
}
export function activeMembershipLevels(config?:MembershipLevels|null):MembershipLevel[]{
 return config?.enabled&&Array.isArray(config.levels)?config.levels:[];
}
// Index is a permanent entitlement; total_earned is the existing historical counter.
export function attainedLevelIndex(levels:readonly MembershipLevel[],earned:number,previous=0):number{
 if(!levels.length)return Math.max(0,previous);
 let index=Math.max(0,Math.min(levels.length-1,previous));
 for(let i=0;i<levels.length;i++)if(earned>=levels[i].threshold)index=Math.max(index,i);
 return index;
}
export function membershipProgress(config:MembershipLevels|undefined|null,earned:number,previous=0){
 const levels=activeMembershipLevels(config);
 if(!levels.length)return null;
 const index=attainedLevelIndex(levels,earned,previous),current=levels[index],next=levels[index+1];
 return {index,current,next,remaining:next?Math.max(0,next.threshold-earned):0,percent:next?Math.max(0,Math.min(100,(earned-current.threshold)/(next.threshold-current.threshold)*100)):100};
}
export function membershipRate(config:MembershipLevels|undefined|null,base:number,earned:number,previous=0){
 return membershipProgress(config,earned,previous)?.current.rate??Number(base);
}
