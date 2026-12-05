export type AudienceChannel="email"|"whatsapp"|"push";
export type Metric="earned"|"balance"|"visits"|"inactive_days"|"member_days"|"spend"|"remaining";
export type Rule={metric:Metric;op:"gte"|"lte"|"eq"|"gt"|"lt";value:number};
export type Rank={metric:Metric;direction:"desc"|"asc";mode:"percent"|"count";value:number};
export type AudienceConfig={match:"all"|"any";rules:Rule[];rank:Rank|null;budget_cents:number|null;channels?:AudienceChannel[];location_ids?:string[]};
export type AudienceRate={recipients:number;unit_price_cents:number|null;total_cents:number|null;currency:string;enabled:boolean};
export type MonthlyBudget={currency:string;limit_cents:number|null;reserved_cents:number;remaining_cents:number|null;currency_changed:boolean};
export type AudiencePrice={monthly_budget?:MonthlyBudget;channels:Record<AudienceChannel,AudienceRate>;audience:number;eligible_base?:number;base_channels?:Record<AudienceChannel,number>;masks:Record<string,number>;hash:string;currency:string;config:AudienceConfig};
export const emptyAudience=():AudienceConfig=>({match:"all",rules:[],rank:null,budget_cents:null});
export const audienceTotal=(price:AudiencePrice|null,channels:AudienceChannel[])=>channels.reduce((s,ch)=>s+Number(price?.channels[ch].total_cents||0),0);
export function contactable(price:AudiencePrice|null,channels:AudienceChannel[]){
 const bits={email:1,whatsapp:2,push:4};const mask=channels.reduce((s,ch)=>s|bits[ch],0);
 return Object.entries(price?.masks||{}).reduce((s,[key,n])=>s+((Number(key)&mask)!==0?Number(n):0),0);
}
export function audienceMetricLabels(program?:string):Record<Metric,string>{
 const unit=program==="points"?"puntos":program==="cashback"?"cashback (centavos)":"sellos";
 return {earned:"Total de "+unit+" acumulados",balance:"Saldo actual de "+unit,visits:"Compras registradas",inactive_days:"Días desde la última visita",member_days:"Días desde el alta",spend:"Gasto registrado (moneda local)",remaining:"Saldo que falta para el premio"};
}
