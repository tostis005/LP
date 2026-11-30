export const DAY_MS=24*60*60*1000;
export const PROFILE_INTERVAL=7*DAY_MS;
export const VERIFY_INTERVAL=3*DAY_MS;
export function verificationDue(verified:boolean|undefined,createdAt:string|undefined,next:number,now:number){const created=createdAt?Date.parse(createdAt):NaN;return verified===false&&Number.isFinite(created)&&now>=created+DAY_MS&&now>=next;}
export function birthdayValue(day:string,month:string,year:string,today:string):string|null{
 if(!day&&!month&&!year)return "";
 if(!/^\d{1,2}$/.test(day)||!/^\d{1,2}$/.test(month)||!/^\d{4}$/.test(year))return null;
 const value=year+"-"+month.padStart(2,"0")+"-"+day.padStart(2,"0"),date=new Date(value+"T00:00:00Z");
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value&&value>="1900-01-01"&&value<=today?value:null;
}
