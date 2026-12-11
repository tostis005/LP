"use client";
import {rangeQuery,reportPeriodLabel,type ReportRange} from "@/lib/report-period";
import {useEffect,useState} from "react";
import {BarChart3,MousePointerClick,Eye,Wifi,RefreshCw,Copy} from "lucide-react";
import {BusinessSectionHeading} from "@/components/BusinessSectionHeading";
import {PROFILE_API,profileRequest,type ProfileStats} from "@/lib/business-profile";
import "./business-profile.css";

const format=(n:number)=>new Intl.NumberFormat("es").format(n);
export function BusinessProfileReports({business,days,range}:{business:string;days:number;range?:ReportRange|null}){
 const [stats,setStats]=useState<ProfileStats|null>(null),[error,setError]=useState(""),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setStats(null);setError("");profileRequest<ProfileStats>(PROFILE_API+"?business="+encodeURIComponent(business)+"&days="+days+rangeQuery(range)).then(r=>{if(live)setStats(r)}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[business,days,retry,range?.from,range?.to]);
 const count=(event:string)=>Number(stats?.totals.find(x=>x.event===event)?.hits||0);
 const clicks=stats?.totals.filter(x=>x.event.startsWith("link:")).reduce((n,x)=>n+Number(x.hits),0)||0;
 const interactions=(stats?.totals||[]).filter(x=>x.event!=="view").sort((a,b)=>Number(b.hits)-Number(a.hits));
 const max=Math.max(1,...interactions.map(x=>Number(x.hits)));
 const today=range?new Date(range.to+"T00:00:00Z"):new Date();const daily=Array.from({length:days},(_,i)=>{const date=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()-(days-1-i)));const key=date.toISOString().slice(0,10);const row=stats?.daily.find(d=>d.day===key);return {key,views:Number(row?.views||0),clicks:Number(row?.clicks||0)}});
 const dailyMax=Math.max(1,...daily.flatMap(d=>[d.views,d.clicks]));
 const dateLabel=(key:string)=>new Intl.DateTimeFormat("es",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(key+"T00:00:00Z"));
 const [picked,setPicked]=useState<string|null>(null);
 const chosen=daily.find(d=>d.key===picked);
 return <section className="panel-card profile-report" aria-label="Estadísticas de la ficha">
 <BusinessSectionHeading icon={<BarChart3 size={22}/>} title="Estadísticas de la ficha" description={"Actividad de tu página pública · "+reportPeriodLabel(days,range)}/>
 {error?<div className="profile-report-error"><p role="alert" className="alert error">{error}</p><button type="button" className="button button-outline button-sm" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={16}/> Reintentar</button></div>:!stats?<p role="status" className="muted">Cargando estadísticas…</p>:<>
 <div className="profile-kpi-grid">
 {[{icon:Eye,label:"Visitas a la ficha",n:count("view")},{icon:MousePointerClick,label:"Clics en enlaces",n:clicks},{icon:Wifi,label:"Consultas WiFi",n:count("wifi")},{icon:Copy,label:"Contraseñas copiadas",n:count("wifi_copy")}].map(({icon:Icon,label,n})=><article className="owner-kpi profile-kpi" key={label}><span><Icon size={16}/>{label}</span><strong>{format(n)}</strong></article>)}
 </div>
 <div className="profile-report-chart"><div className="profile-chart-heading"><div><h3>Evolución diaria</h3><p className="muted">Visitas y clics · UTC</p></div><div className="profile-chart-legend"><span><i/>Visitas</span><span><i/>Clics</span></div></div>
 <div className="profile-chart-picked" role="status">{chosen?dateLabel(chosen.key)+": "+format(chosen.views)+" visitas · "+format(chosen.clicks)+" clics":"Selecciona un día para consultar sus datos."}</div>
 <div className="profile-daily-bars">{daily.map(d=><button type="button" key={d.key} aria-label={dateLabel(d.key)+": "+d.views+" visitas, "+d.clicks+" clics"} aria-pressed={picked===d.key} onClick={()=>setPicked(d.key)} onFocus={()=>setPicked(d.key)} className="profile-day"><span style={{height:d.views/dailyMax*100+"%"}}/><span style={{height:d.clicks/dailyMax*100+"%"}}/></button>)}</div>
 <div className="profile-chart-dates"><span>{dateLabel(daily[0].key)}</span><span>{dateLabel(daily[daily.length-1].key)}</span></div></div>
 <div className="profile-report-interactions"><h3>Interacciones por sección y enlace</h3>{interactions.length?interactions.map(x=><div className="profile-interaction" key={x.event}><div><span>{x.label}</span><strong>{format(Number(x.hits))}</strong></div><div className="profile-interaction-track"><span style={{width:Number(x.hits)/max*100+"%"}}/></div></div>):<p className="muted">Todavía no hay interacciones registradas en este periodo.</p>}</div>
 <p className="tiny-note">Los datos representan interacciones, no visitantes únicos, reseñas publicadas ni conexiones WiFi verificadas.</p>
 </>}
 </section>
}
