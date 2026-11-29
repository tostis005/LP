"use client";
import {useEffect,useState} from "react";
type Channel="email"|"whatsapp"|"push";
const channels:Channel[]=["email","whatsapp","push"],names={email:"Correo",whatsapp:"WhatsApp",push:"Push"};
type Info={rates:Record<Channel,number|null>|null;currency:string|null;settings:{channels:Channel[];enabled:boolean;monthly_budget_cents:number;currency:string;authorized_rates:Record<Channel,number|null>}|null;reserved_cents:number};
const money=(n:number,c:string)=>new Intl.NumberFormat("es-MX",{style:"currency",currency:c}).format(n/100);
async function call<T>(input:Record<string,unknown>){const r=await fetch("/api/local/automations/external",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});const x=await r.json();if(!r.ok)throw Error(x.error||"No se pudo guardar.");return x as {value:T;ready:Record<Channel,boolean>}}
export function AutomaticExternal({business,offer}:{business:string;offer:string}){
 const [open,setOpen]=useState(false),[info,setInfo]=useState<Info|null>(null),[ready,setReady]=useState<Record<Channel,boolean>>({email:false,whatsapp:false,push:false}),[selected,setSelected]=useState<Channel[]>([]),[budget,setBudget]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function request(action:string,extra:Record<string,unknown>={}){setBusy(true);setError("");try{const r=await call<Info>({business,offer,action,...extra});setInfo(r.value);setReady(r.ready);setSelected(r.value.settings?.channels||[]);setBudget(r.value.settings?String(r.value.settings.monthly_budget_cents/100):"")}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <details className="form-stack" open={open} onToggle={e=>{const visible=e.currentTarget.open;setOpen(visible);if(visible&&!info&&!busy)void request("get")}}><summary>Canales externos y presupuesto</summary>
 {error&&<p role="alert" className="alert error">{error}</p>}{!info?<p className="muted">{busy?"Cargando tarifas…":"Abre para consultar tarifas."}</p>:<div className="form-stack"><small>Los avisos internos siguen siendo gratuitos. Los externos se envían a nuevos destinatarios que cumplan las condiciones y tengan consentimiento. Un push por cliente.</small>
 {channels.map(ch=><label key={ch}><input type="checkbox" checked={selected.includes(ch)} disabled={!ready[ch]||info.rates?.[ch]==null||busy} onChange={e=>setSelected(old=>e.target.checked?[...old,ch]:old.filter(x=>x!==ch))}/>{names[ch]} · {info.rates?.[ch]!=null&&info.currency?money(info.rates[ch]!,info.currency)+" / envío":"Sin tarifa"}{!ready[ch]?" · No disponible":""}</label>)}
 <label>Límite mensual ({info.currency||"moneda del negocio"})<input type="number" min="0.01" max="1000000" step="0.01" value={budget} onChange={e=>setBudget(e.target.value)}/></label>
 <small>Consumo reservado este mes: {info.currency?money(info.reserved_cents,info.currency):"—"}. Se facturan únicamente los envíos aceptados por el proveedor. Los no confirmados no se reintentan automáticamente.</small>
 <button type="button" className="button button-dark button-sm" disabled={busy||!selected.length||!info.currency||!Number.isFinite(Number(budget))||Number(budget)<=0||selected.some(ch=>!ready[ch]||info.rates?.[ch]==null)} onClick={()=>{if(confirm("¿Autorizar envíos automáticos con estas tarifas y un máximo mensual de "+budget+" "+info.currency+"?"))void request("save",{channels:selected,budget_cents:Math.round(Number(budget)*100),currency:info.currency,rates:info.rates})}}>Autorizar envíos</button>
 {info.settings?.enabled&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>void request("pause")}>Pausar envíos externos</button>}
 <small>{info.settings?.enabled?"Envíos externos autorizados. Se detienen si cambia la tarifa o se agota el límite.":"Solo avisos internos."}</small></div>}
 </details>;
}
type Report={title:string;channel:Channel;currency:string;accepted:number;unconfirmed:number;amount_cents:number};
export function AutomaticExternalReport({business,days}:{business:string;days:number}){
 const [rows,setRows]=useState<Report[]|null>(null),[error,setError]=useState(false);
 useEffect(()=>{let live=true;setRows(null);setError(false);call<Report[]>({business,action:"report",days}).then(r=>{if(live)setRows(r.value)}).catch(()=>{if(live)setError(true)});return()=>{live=false}},[business,days]);
 return <section className="panel-card"><h3>Envíos externos automáticos</h3>{error?<p>No se pudieron consultar los datos.</p>:!rows?<p>Cargando…</p>:!rows.length?<p className="muted">Sin envíos externos.</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Campaña</th><th>Canal</th><th>Aceptados</th><th>Sin confirmar</th><th>Consumo facturable</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td>{r.title}</td><td>{names[r.channel]}</td><td>{r.accepted}</td><td>{r.unconfirmed}</td><td>{money(Number(r.amount_cents),r.currency)}</td></tr>)}</tbody></table></div>}</section>;
}
