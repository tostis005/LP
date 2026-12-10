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

// Directory-listed hours are not assumed closed on unreported days.
export function publishedWeek(text:string):Array<string|null>{
 const rows:Array<string|null>=Array(7).fill(null),names=["lun","mar","mie","jue","vie","sab","dom"];
 const normalize=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 for(const part of text.split(";")){
  const value=part.trim(),n=normalize(value);
  if(/^24 horas, todos los dias$/.test(n)){rows.fill("24 horas");continue;}
  const m=/^(diario|fin de semana|(?:lun|mar|mie|jue|vie|sab|dom)(?:(?:\s*[-–—/]\s*|\s+y\s+)(?:lun|mar|mie|jue|vie|sab|dom))*)\s+(.+)$/.exec(n);
  if(!m)continue;
  const label=value.slice(m[1].length).trim().replace(/\s*\(consultar resto de días\)$/i,"");
  const days=m[1]==="diario"?[0,1,2,3,4,5,6]:m[1]==="fin de semana"?[5,6]:m[1].split(/\s*\/\s*|\s+y\s+/).flatMap(group=>{
   const range=group.split(/\s*[-–—]\s*/).map(d=>names.indexOf(d));if(range.some(i=>i<0))return [];
   if(range.length===1)return range;return Array.from({length:(range[1]-range[0]+7)%7+1},(_,i)=>(range[0]+i)%7);
  });
  const clean=label[0]?.toUpperCase()+label.slice(1);
  for(const d of days)rows[d]=clean;
 }
 return rows;
}
