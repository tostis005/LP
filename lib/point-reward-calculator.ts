// The program grants points per one monetary unit (the historical field is
// points_per_euro even when the business uses USD or MXN).
export const MAX_REWARD_POINTS=100000000;
export const MAX_REWARD_CENTS=100000000;

export function parseRewardMoney(value:string):number|null{
 if(value.trim()==="")return null;
 const amount=Number(value),cents=Math.round(amount*100);
 return Number.isFinite(amount)&&amount>=0&&cents<=MAX_REWARD_CENTS?cents:NaN;
}

export function validRewardPoints(points:number):boolean{
 return Number.isSafeInteger(points)&&points>=1&&points<=MAX_REWARD_POINTS;
}

export function effectiveRewardPoints(value:string,defaultPoints:number):number|null{
 const points=value.trim()===""?defaultPoints:Number(value);
 return validRewardPoints(points)?points:null;
}

export function calculatePointReward(points:number|null,rate:number,retailCents:number|null,costCents:number|null){
 if(points===null||!validRewardPoints(points)||!Number.isFinite(rate)||rate<=0)return null;
 const spend=points/rate;
 if(!Number.isFinite(spend)||spend<=0)return null;
 const percent=(cents:number|null)=>cents===null||!Number.isFinite(cents)||cents<0?null:cents/spend;
 return {spend,customerPercent:percent(retailCents),costPercent:percent(costCents)};
}

// Round up so the actual perceived return never exceeds the requested
// percentage (except for floating-point noise at exact integer boundaries).
export function pointsForCustomerPercent(retailCents:number|null,rate:number,targetPercent:number):number|null{
 if(retailCents===null||!Number.isFinite(retailCents)||retailCents<=0||!Number.isFinite(rate)||rate<=0||!Number.isFinite(targetPercent)||targetPercent<=0)return null;
 const exact=retailCents*rate/targetPercent;
 if(!Number.isFinite(exact)||exact>MAX_REWARD_POINTS+Number.EPSILON*MAX_REWARD_POINTS*4)return null;
 const points=Math.max(1,Math.ceil(exact-Number.EPSILON*Math.max(1,exact)*4));
 return validRewardPoints(points)?points:null;
}

// Margin after funding the reward, expressed as % of qualifying revenue.
// We cannot infer the margin of all purchases from the gift's retail price.
export function marginAfterReward(costPercent:number|null,grossMarginPercent:number):number|null{
 if(costPercent===null||!Number.isFinite(costPercent)||costPercent<0||!Number.isFinite(grossMarginPercent)||grossMarginPercent<0||grossMarginPercent>100)return null;
 return grossMarginPercent-costPercent;
}

export function percentOfGrossMargin(costPercent:number|null,grossMarginPercent:number):number|null{
 if(costPercent===null||!Number.isFinite(costPercent)||costPercent<0||!Number.isFinite(grossMarginPercent)||grossMarginPercent<=0||grossMarginPercent>100)return null;
 const result=costPercent/grossMarginPercent*100;
 return Number.isFinite(result)?result:null;
}
