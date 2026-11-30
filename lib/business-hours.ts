export type OpeningInterval={start:number;end:number};
export type OpeningHours={timezone:string;weekly:OpeningInterval[][];exceptions:Record<string,OpeningInterval[]>};
export type HoursRecord={document:OpeningHours|null;version:number;updated_at:string|null};
export type HeatCell={weekday:number;hour:number;schedule:"open"|"closed"|"mixed"|"unknown";closed_days:number;days:number;purchases:number;units:number;sales_cents:number;priced:number;outside:number;outside_units:number};
export type Heatmap={timezone:string;configured:boolean;from:string;to:string;cells:HeatCell[]};
export type HeatDetail={id:string;captured_at:string;registered_at:string;units:number;purchase_cents:number|null;ticket_ref:string|null;outside:boolean|null;employee:string;customer:string};
export type HeatDetails={total:number;rows:HeatDetail[]};
export const WEEKDAYS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
export const defaultHours=(timezone:string):OpeningHours=>({timezone,weekly:Array.from({length:7},()=>[]),exceptions:{}});
export function hourText(minutes:number){return String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0")}
export function minuteValue(value:string){const m=/^(\d{2}):(\d{2})$/.exec(value);return m?Number(m[1])*60+Number(m[2]):0}
export function localDate(zone:string,date=new Date()){try{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);const get=(key:string)=>parts.find(p=>p.type===key)?.value||"";return get("year")+"-"+get("month")+"-"+get("day")}catch{return date.toISOString().slice(0,10)}}
export function dateRanges(doc:OpeningHours,date:string){return doc.exceptions[date]??doc.weekly[(new Date(date+"T00:00:00Z").getUTCDay()+6)%7]??[]}
export function validateHours(doc:OpeningHours){if(!doc.timezone.trim())return "Selecciona la zona horaria del establecimiento.";for(const ranges of [...doc.weekly,...Object.values(doc.exceptions)]){let end=0;for(const r of [...ranges].sort((a,b)=>a.start-b.start)){if(r.start<end||r.start<0||r.end>1440||r.start>=r.end)return "Revisa los tramos: no pueden solaparse ni cerrar antes de abrir.";end=r.end}}return ""}
