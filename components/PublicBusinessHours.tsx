"use client";
import {useEffect,useState} from "react";
import {Clock3} from "lucide-react";
import {WEEKDAYS,localDate,dateRanges,hourText,type OpeningHours,type OpeningInterval} from "@/lib/business-hours";
const rangeLabel=(ranges:OpeningInterval[])=>ranges.length?[...ranges].sort((a,b)=>a.start-b.start).map(r=>hourText(r.start)+"–"+hourText(r.end)).join(" · "):"Cerrado";
export function PublicBusinessHours({slug,embedded=false}:{slug:string;embedded?:boolean}){
 const [result,setResult]=useState<{slug:string;hours:OpeningHours|null}|null>(null),[today,setToday]=useState(""),[error,setError]=useState(false);
 useEffect(()=>{let live=true;const controller=new AbortController();setResult(null);setError(false);
 const load=async()=>{try{const response=await fetch("/api/local/business-hours?slug="+encodeURIComponent(slug),{cache:"no-store",signal:controller.signal});if(!response.ok)throw Error("Horario no disponible");const value=await response.json() as {hours:OpeningHours|null};if(live){setError(false);setResult({slug,hours:value.hours});if(value.hours)setToday(localDate(value.hours.timezone));}}catch{if(live&&!controller.signal.aborted)setError(true)}};
 void load();const timer=window.setInterval(load,60000);window.addEventListener("focus",load);return()=>{live=false;controller.abort();clearInterval(timer);window.removeEventListener("focus",load)}
 },[slug]);
 if(result?.slug!==slug||!result.hours||!today)return embedded?<p className="muted" role="status">{error?"No hemos podido consultar el horario.":result?.slug===slug?"Este negocio todavía no ha publicado su horario.":"Cargando horario…"}</p>:null;
 const h=result.hours,day=(new Date(today+"T00:00:00Z").getUTCDay()+6)%7,exceptions=Object.entries(h.exceptions).filter(([d])=>d>=today).sort(([a],[b])=>a.localeCompare(b));
 return <div className="public-business-hours">{!embedded&&<div className="public-hours-heading"><span className="panel-icon"><Clock3 size={17}/></span><h3>Horario</h3></div>}<div className="public-hours-week">{WEEKDAYS.map((name,i)=><div className={"public-hours-row"+(i===day?" is-today":"")} key={name}><span>{name}{i===day&&<small>Hoy</small>}</span><strong>{rangeLabel(i===day?dateRanges(h,today):h.weekly[i])}</strong></div>)}</div>{exceptions.length>0&&<div className="public-hours-exceptions"><strong>Horarios especiales</strong>{exceptions.map(([date,ranges])=><div className="public-hours-row" key={date}><span>{new Intl.DateTimeFormat("es",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"))}</span><strong>{rangeLabel(ranges)}</strong></div>)}</div>}</div>
}
