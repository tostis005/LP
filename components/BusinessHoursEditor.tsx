"use client";
import {useEffect,useRef,useState} from "react";
import {BusinessSectionHeading} from "@/components/BusinessSectionHeading";
import {CalendarDays,Clock3,ChevronLeft,ChevronRight,Plus,Trash2,Copy,Globe,Search,Check,ChevronDown,RotateCcw} from "lucide-react";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {WEEKDAYS,defaultHours,hourText,minuteValue,localDate,dateRanges,validateHours,type OpeningHours,type OpeningInterval,type HoursRecord} from "@/lib/business-hours";
import "./business-hours.css";
async function request(url:string,init?:RequestInit){const r=await fetch(url,{cache:"no-store",credentials:"same-origin",...init});const x=await r.json();if(!r.ok)throw Error(x.error||"No se pudo guardar el horario.");return x;}
const commonZones=["UTC","America/Tijuana","America/Mexico_City","America/Cancun","America/Monterrey","America/Hermosillo","America/Chihuahua","America/New_York","America/Chicago","America/Los_Angeles","America/Costa_Rica","America/Caracas","America/Bogota","America/Lima","America/Santiago","America/Argentina/Buenos_Aires","Europe/Madrid","Atlantic/Canary","Europe/London","Africa/Johannesburg"];
function browserZone(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch{return "UTC"}}
function zones(){try{const intl=Intl as typeof Intl&{supportedValuesOf?:(key:string)=>string[]};return [...new Set([...commonZones,...(intl.supportedValuesOf?.("timeZone")||[]),browserZone()])].sort()}catch{return commonZones}}
function ZonePicker({value,onChange}:{value:string;onChange:(zone:string)=>void}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(""),root=useRef<HTMLDivElement>(null),search=useRef<HTMLInputElement>(null);
 const choices=zones().filter(z=>z.replaceAll("_"," ").toLowerCase().includes(query.trim().toLowerCase()));
 useEffect(()=>{if(!open)return;search.current?.focus();const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[open]);
 return <div className="hours-zone-picker" ref={root} onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();setOpen(false);root.current?.querySelector("button")?.focus()}}}>
 <button className="hours-zone-trigger" type="button" aria-expanded={open} aria-label="Elegir zona horaria" onClick={()=>{setQuery("");setOpen(!open)}}><Globe size={20}/><span><strong>{value.split("/").at(-1)?.replaceAll("_"," ")||value}</strong><small>{value}</small></span><ChevronDown size={18}/></button>
 {open&&<div className="hours-zone-popover"><label className="hours-zone-search"><Search size={17}/><input ref={search} value={query} placeholder="Buscar ciudad o zona horaria" aria-label="Buscar zona horaria" onChange={e=>setQuery(e.target.value)}/></label><div className="hours-zone-results">{choices.length?choices.map(zone=><button type="button" key={zone} aria-pressed={zone===value} onClick={()=>{onChange(zone);setOpen(false);root.current?.querySelector("button")?.focus()}}><span><strong>{zone.split("/").at(-1)?.replaceAll("_"," ")}</strong><small>{zone}</small></span>{zone===value&&<Check size={17}/>}</button>):<p>No se encontraron zonas horarias.</p>}</div></div>}
 </div>
}
function DayIntervals({ranges,onChange,disabled=false}:{ranges:OpeningInterval[];onChange:(r:OpeningInterval[])=>void;disabled?:boolean}){
 function update(i:number,field:"start"|"end",n:number){onChange(ranges.map((r,j)=>i===j?{...r,[field]:n}:r))}
 return <div className="hours-intervals">
 {!ranges.length&&<span className="hours-closed-label">Cerrado</span>}
 {ranges.map((r,i)=><div key={i} className="hours-interval">
 <label><span>Abre</span><input aria-label={"Apertura "+(i+1)} type="time" required disabled={disabled} value={hourText(r.start)} onChange={e=>{if(e.target.value)update(i,"start",minuteValue(e.target.value))}}/></label>
 <label><span>Cierra</span><input aria-label={"Cierre "+(i+1)} type="time" required disabled={disabled||r.end===1440} value={hourText(r.end===1440?0:r.end)} onChange={e=>{if(e.target.value)update(i,"end",minuteValue(e.target.value))}}/></label>
 <label className="hours-midnight"><KreyviSwitch checked={r.end===1440} disabled={disabled} onChange={e=>update(i,"end",e.target.checked?1440:Math.min(1439,Math.max(r.start+60,60)))}/>24:00</label>
 <button type="button" className="hours-icon" aria-label={"Eliminar tramo "+(i+1)} disabled={disabled} onClick={()=>onChange(ranges.filter((_,j)=>i!==j))}><Trash2 size={15}/></button>
 </div>)}
 <button type="button" className="button button-outline button-sm" disabled={disabled||ranges.length>=12} onClick={()=>onChange([...ranges,{start:540,end:1080}])}><Plus size={15}/> {ranges.length?"Añadir tramo":"Añadir horario"}</button>
 </div>;
}
function MonthCalendar({month,date,exceptions,onMonth,onDate,timezone}:{month:string;date:string;exceptions:OpeningHours["exceptions"];onMonth:(m:string)=>void;onDate:(d:string)=>void;timezone:string}){
 const first=new Date(month+"-01T00:00:00Z"),offset=(first.getUTCDay()+6)%7,count=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 const shift=(n:number)=>onMonth(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1)).toISOString().slice(0,7));
 return <div className="hours-calendar">
 <div className="hours-calendar-heading"><button type="button" className="hours-icon" onClick={()=>shift(-1)} aria-label="Mes anterior"><ChevronLeft size={18}/></button><strong>{new Intl.DateTimeFormat("es",{month:"long",year:"numeric",timeZone:"UTC"}).format(first)}</strong><button type="button" className="hours-icon" onClick={()=>shift(1)} aria-label="Mes siguiente"><ChevronRight size={18}/></button></div>
 <div className="hours-calendar-grid">{WEEKDAYS.map(d=><span key={d} className="hours-calendar-weekday">{d.slice(0,2)}</span>)}{Array.from({length:offset},(_,i)=><span key={"blank"+i}/>)}{Array.from({length:count},(_,i)=>{const value=month+"-"+String(i+1).padStart(2,"0"),special=Object.prototype.hasOwnProperty.call(exceptions,value);return <button type="button" key={value} aria-label={value+(special?" · horario especial":"")} aria-pressed={date===value} className={(special?"special ":"")+(date===value?"selected":"")} onClick={()=>onDate(value)}>{i+1}{special&&<span/>}</button>})}</div>
 <div className="hours-calendar-bottom"><small className="muted">Los días con un punto tienen un horario especial.</small><button type="button" className="button button-outline button-sm" onClick={()=>onDate(localDate(timezone))}>Hoy</button></div>
 </div>
}
export function BusinessHoursEditor({business}:{business:string}){
 const [doc,setDoc]=useState<OpeningHours|null>(null),[version,setVersion]=useState(0),[date,setDate]=useState(""),[month,setMonth]=useState(""),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[dirty,setDirty]=useState(false);
 const current=useRef(0),saving=useRef(false);
 async function load(){const seq=++current.current;setLoading(true);setError("");setNotice("");
  try{const x=await request("/api/local/business-hours?business="+encodeURIComponent(business)) as HoursRecord;if(seq!==current.current)return;
   const next=x.document||defaultHours(browserZone()),today=localDate(next.timezone);setDoc(next);setVersion(x.version);setDate(today);setMonth(today.slice(0,7));setDirty(false);
  }catch(e){if(seq===current.current)setError((e as Error).message)}finally{if(seq===current.current)setLoading(false)}
 }
 useEffect(()=>{void load();return()=>{current.current++}},[business]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[dirty]);
 function change(fn:(d:OpeningHours)=>OpeningHours){setDoc(old=>old?fn(old):old);setDirty(true);setNotice("");}
 function chooseDate(d:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;setDate(d);setMonth(d.slice(0,7))}
 function setSpecial(ranges:OpeningInterval[]){change(d=>({...d,exceptions:{...d.exceptions,[date]:ranges}}))}
 function removeSpecial(){change(d=>{const next={...d.exceptions};delete next[date];return {...d,exceptions:next}})}
 async function save(){if(!doc||busy||saving.current)return;setError("");setNotice("");const validation=validateHours(doc);if(validation){setError(validation);return;}
  if(!doc.weekly.some(r=>r.length)&&!window.confirm("El horario habitual queda cerrado los siete días. ¿Es correcto?"))return;
  if(version===0&&!window.confirm("Confirma que la zona horaria y los horarios corresponden a este establecimiento. Se usarán para revisar también los datos anteriores."))return;
  saving.current=true;setBusy(true);const seq=current.current;
  try{const x=await request("/api/local/business-hours",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({business,version,document:doc})}) as HoursRecord;if(seq===current.current){setDoc(x.document);setVersion(x.version);setDirty(false);setNotice("Horario guardado. Se aplicará al mapa de actividad.");}}
  catch(e){if(seq===current.current)setError((e as Error).message)}finally{saving.current=false;if(seq===current.current)setBusy(false)}
 }
 const special=!!doc&&Object.prototype.hasOwnProperty.call(doc.exceptions,date);
 return <section className="panel-card business-hours-editor" id="horarios"><BusinessSectionHeading icon={<Clock3 size={22}/>} title="Horario del establecimiento" description="Configura la apertura habitual y los días especiales. El horario se muestra a tus clientes y se utiliza para revisar la actividad."/>
 {error&&<p className="alert error" role="alert">{error}</p>}{notice&&<p className="alert success" role="status">{notice}</p>}
 {loading?<p>Cargando horario…</p>:!doc?<button type="button" className="button button-outline" onClick={()=>void load()}>Reintentar</button>:<>
 <fieldset className="hours-fieldset" disabled={busy}>
 <div className="hours-zone"><span><Globe size={16}/> Zona horaria del local</span><ZonePicker value={doc.timezone} onChange={timezone=>change(d=>({...d,timezone}))}/><small className="muted">Comprueba que corresponde al local, no necesariamente a tu ubicación actual.</small></div>
 <div className="hours-week-title"><h3>Horario semanal</h3><button className="button button-outline button-sm" type="button" onClick={()=>change(d=>({...d,weekly:d.weekly.map((r,i)=>i>=1&&i<=4?d.weekly[0].map(x=>({...x})):r)}))}><Copy size={15}/> Copiar lunes a martes–viernes</button></div>
 {doc.weekly.map((ranges,i)=><div className="hours-week-row" key={i}><strong>{WEEKDAYS[i]}</strong><DayIntervals ranges={ranges} onChange={r=>change(d=>({...d,weekly:d.weekly.map((x,j)=>i===j?r:x)}))}/></div>)}
 <small className="muted">Puedes añadir varios turnos. Si cierras de madrugada, divide el turno: hasta 24:00 en el primer día y desde 00:00 en el siguiente.</small>
 <h3><CalendarDays size={17}/> Fechas especiales</h3>
 <div className="hours-exceptions"><MonthCalendar timezone={doc.timezone} month={month} date={date} exceptions={doc.exceptions} onMonth={setMonth} onDate={chooseDate}/>
 <div className="hours-exception-edit"><div className="hours-selected-date"><CalendarDays size={22}/><div><small>Fecha seleccionada</small><strong>{new Intl.DateTimeFormat("es",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"))}</strong></div></div><small className="muted">Selecciona cualquier día en el calendario para editarlo.</small>
 {special?<><strong>Horario especial</strong><DayIntervals ranges={doc.exceptions[date]} onChange={setSpecial}/><button type="button" className="button button-outline button-sm" onClick={()=>setSpecial([])}>Cerrar todo el día</button><button type="button" className="text-link" onClick={removeSpecial}>Volver al horario habitual</button></>:<><p className="muted">Se aplica el horario habitual: {dateRanges(doc,date).length?dateRanges(doc,date).map(r=>hourText(r.start)+"–"+hourText(r.end)).join(", "):"Cerrado"}.</p><button type="button" className="button button-outline" disabled={Object.keys(doc.exceptions).length>=366} onClick={()=>setSpecial(dateRanges(doc,date).map(r=>({...r})))}>Personalizar esta fecha</button><button type="button" className="button button-outline button-sm" disabled={Object.keys(doc.exceptions).length>=366} onClick={()=>setSpecial([])}>Marcar cerrado</button></>}
 </div></div>
 {Object.keys(doc.exceptions).length>0&&<details className="hours-special-list"><summary>Todas las fechas especiales ({Object.keys(doc.exceptions).length})</summary>{Object.entries(doc.exceptions).sort(([a],[b])=>a.localeCompare(b)).map(([d,r])=><button key={d} type="button" className="hours-special-entry" onClick={()=>chooseDate(d)}><strong>{d}</strong><span>{r.length?r.map(x=>hourText(x.start)+"–"+hourText(x.end)).join(", "):"Cerrado"}</span></button>)}</details>}
 </fieldset>
 <div className="hours-save"><button type="button" className="button button-dark" disabled={busy||(!dirty&&version>0)} onClick={()=>void save()}>{busy?"Guardando…":"Guardar horario"}</button>{dirty&&<button type="button" className="button button-outline kreyvi-discard" disabled={busy} onClick={()=>{if(confirm("¿Descartar cambios?"))void load()}}><RotateCcw size={16}/> Descartar cambios</button>}</div>
 </>}
 </section>
}
