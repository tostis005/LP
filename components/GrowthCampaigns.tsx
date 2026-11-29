"use client";
import {AutomaticExternal} from "@/components/AutomaticExternal";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {Gift} from "lucide-react";
import {wheelSegments,wheelResultSegment,wheelStopAngle} from "@/lib/campaign-wheel";
import {growth} from "@/lib/client/growth";
import {QRCodeSVG} from "qrcode.react";
import "./growth-campaigns.css";
import {BonusFields,type BonusKind,type IncentiveOption} from "./CampaignIncentiveEditor";
import {CampaignTypePicker,CampaignPreview,manualKinds,automaticKinds,type CampaignKind} from "./CampaignTypePicker";
const names:Record<string,string>={coupon:"Cupón",multiplier:"Promoción de saldo",wheel:"Ruleta",scratch:"Rasca y gana",surprise:"Regalo sorpresa",birthday:"Cumpleaños",referral:"Referidos",challenge:"Reto de compras"};
type PrizeOption=IncentiveOption;
const gameKinds=["wheel","scratch","surprise"];
const initialPrize=():PrizeOption=>({label:"",chance:25,stock:10});
type OwnerRow={id:string;offer_id:string;kind:string;title:string;prize:string;prize_options:PrizeOption[];receipt_required?:boolean;starts_at:string;ends_at:string;disabled_at:string|null};
const localDate=(d:Date)=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=()=>localDate(new Date());
const nextMonth=()=>{const d=new Date();d.setDate(d.getDate()+30);return localDate(d)};
export function GrowthOwner({business,automatic,programType}:{business:string;automatic:boolean;programType?:string}){
 const kinds:readonly CampaignKind[]=automatic?automaticKinds:manualKinds;
 const [open,setOpen]=useState(false),[kind,setKind]=useState<CampaignKind>(kinds[0]),[title,setTitle]=useState(""),[prize,setPrize]=useState(""),[start,setStart]=useState(today),[end,setEnd]=useState(nextMonth),[zone,setZone]=useState(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"America/Mexico_City"}catch{return "America/Mexico_City"}}),[days,setDays]=useState([1,2,3,4,5,6,7]),[from,setFrom]=useState("00:00"),[to,setTo]=useState("23:59"),[multiplier,setMultiplier]=useState(2),[chance,setChance]=useState(50),[target,setTarget]=useState(5),[cap,setCap]=useState(100),[valid,setValid]=useState(7),[rows,setRows]=useState<OwnerRow[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{let live=true;growth<OwnerRow[]>({scope:"owner",business,action:"list"}).then(v=>{if(live)setRows(v)}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[business]);
 const [bonusKind,setBonusKind]=useState<BonusKind>("coupon"),[bonusUnits,setBonusUnits]=useState(0);
 const [options,setOptions]=useState<PrizeOption[]>([initialPrize()]);
 const isGame=gameKinds.includes(kind),totalChance=options.reduce((n,o)=>n+o.chance,0);
 const patchPrize=(index:number,patch:Partial<PrizeOption>)=>setOptions(old=>old.map((o,i)=>i===index?{...o,...patch}:o));
 const action=async(input:Record<string,unknown>)=>{setBusy(true);setError("");try{setRows(await growth<OwnerRow[]>({scope:"owner",business,...input}));if(input.action==="create"){setTitle("");setPrize("");setBonusKind("coupon");setBonusUnits(0);setOptions([initialPrize()]);}setOpen(false)}catch(e){setError((e as Error).message)}finally{setBusy(false)}};
 return <section className={"panel-card form-stack"+(automatic?" automatic-campaign-quickstart":"")}><div className="content-heading"><div><h3>{automatic?"Crea tu campaña automática":"Promociones y juegos"}</h3><p>{automatic?"Elige una de estas campañas para premiar a tus clientes.":"Premios de un solo uso y avisos internos de Kreyvi."}</p></div>{(!automatic||open)&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>setOpen(v=>!v)}>{open?"Cerrar":"Crear incentivo"}</button>}</div>
 {automatic&&<CampaignTypePicker kinds={automaticKinds} value={open&&automaticKinds.some(k=>k===kind)?kind:null} onChange={k=>{setKind(k);setOpen(true);setError("")}} disabled={busy}/> }
 {error&&<p role="alert" className="alert error">{error}</p>}
 {open&&<form className="form-stack" onSubmit={e=>{e.preventDefault();void action({action:"create",kind,title,prize:kind==="multiplier"?multiplier+"× saldo en compras":isGame?"Premios del juego":prize,prize_options:isGame?options:[],bonus_kind:bonusKind,bonus_units:bonusUnits,start,end,zone,weekdays:days,start_time:from,end_time:to,multiplier,win_percent:chance,target,cap,validity_days:valid})}}>
 <section className="campaign-form-section">{!automatic&&<><h4>1. ¿Qué quieres crear?</h4><p className="muted">Selecciona una opción para personalizar tu campaña.</p><CampaignTypePicker kinds={kinds} value={kind} onChange={setKind} disabled={busy}/></>}<CampaignPreview kind={kind} title={title} prize={prize} multiplier={multiplier} target={target}/></section>
 <section className="campaign-form-section"><h4>{automatic?"1.":"2."} Nombre y vigencia</h4>
 <label>Nombre<input required minLength={3} maxLength={50} value={title} onChange={e=>setTitle(e.target.value)}/></label>

 <label>Inicio<input required type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Fin (inclusive)<input required type="date" min={start} value={end} onChange={e=>setEnd(e.target.value)}/></label>
 <label>Zona horaria<select value={zone} onChange={e=>setZone(e.target.value)}>{Array.from(new Set([zone,"America/Mexico_City","America/Tijuana","America/Cancun","America/Monterrey","America/New_York","America/Los_Angeles","Europe/Madrid","America/Caracas","America/Costa_Rica","America/Argentina/Buenos_Aires","UTC"])).map(z=><option key={z}>{z}</option>)}</select></label>
 </section>
 <section className="campaign-form-section"><h4>{automatic?"2.":"3."} {kind==="multiplier"?"Condiciones de la promoción":"Premios y condiciones"}</h4>
 {kind!=="multiplier"&&!isGame&&<BonusFields programType={programType} kind={bonusKind} units={bonusUnits} label={prize} onChange={v=>{setBonusKind(v.bonus_kind);setBonusUnits(v.bonus_units);setPrize(v.label)}}/>}
 {kind==="multiplier"?<><label>Multiplicador<select value={multiplier} onChange={e=>setMultiplier(Number(e.target.value))}><option value={2}>Doble saldo</option><option value={3}>Triple saldo</option></select></label><fieldset><legend>Días</legend>{["L","M","X","J","V","S","D"].map((d,i)=><label key={i} style={{display:"inline-flex",gap:4,margin:5}}><input type="checkbox" checked={days.includes(i+1)} onChange={e=>setDays(old=>e.target.checked?[...old,i+1]:old.filter(x=>x!==i+1))}/>{d}</label>)}</fieldset><label>Desde<input type="time" required value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input type="time" required value={to} onChange={e=>setTo(e.target.value)}/></label><p className="muted">Si coinciden promociones se aplica el multiplicador mayor, no se acumulan.</p></>:<>
 <label>Máximo total de premios<input required type="number" min={1} max={100000} value={cap} onChange={e=>setCap(Number(e.target.value))}/></label><label>Días para canjear después de conseguirlo<input required type="number" min={1} max={90} value={valid} onChange={e=>setValid(Number(e.target.value))}/></label></>}
 {isGame&&<fieldset className="growth-prize-editor"><legend>Premios y probabilidades</legend>{options.map((o,i)=><div className="growth-prize-row" key={i}><BonusFields programType={programType} kind={o.bonus_kind} units={o.bonus_units} label={o.label} onChange={v=>patchPrize(i,v)}/><label>Probabilidad (%)<input required type="number" min={1} max={100} value={o.chance||""} onChange={e=>patchPrize(i,{chance:Number(e.target.value)})}/></label><label>Unidades<input required type="number" min={1} max={100000} value={o.stock||""} onChange={e=>patchPrize(i,{stock:Number(e.target.value)})}/></label>{options.length>1&&<button type="button" className="button button-outline button-sm" onClick={()=>setOptions(old=>old.filter((_,j)=>j!==i))}>Quitar</button>}</div>)}
 {options.length<8&&<button type="button" className="button button-outline" onClick={()=>setOptions(old=>[...old,initialPrize()])}>Añadir otro premio</button>}
 <p className={totalChance>100?"alert error":"muted"}>Premios: {totalChance}% · Sin premio: {Math.max(0,100-totalChance)}%.</p><small>Un intento gratuito por tarjeta. Si se agota un premio, su probabilidad pasa a no ganar; no se redistribuye.</small></fieldset>}
 {kind==="challenge"&&<label>Compras verificadas durante la vigencia<input required type="number" min={1} max={100} value={target} onChange={e=>setTarget(Number(e.target.value))}/></label>}
 {kind==="birthday"&&<p className="muted">Disponible desde el cumpleaños hasta el final de la ventana de días indicada. Una vez por tarjeta y campaña.</p>}
 {kind==="referral"&&<p className="muted">Ambos pueden reclamar el premio tras la primera compra válida del nuevo cliente. Un premio por tarjeta y campaña.</p>}
 </section>
 <button disabled={busy||(isGame&&(totalChance>100||totalChance<1))} className="button button-dark" type="submit">Activar campaña</button></form>}
 {automatic&&rows.some(r=>!r.receipt_required&&kinds.some(k=>k===r.kind))&&<h4>Campañas de cumpleaños, referidos y retos</h4>}
 {rows.filter(r=>!r.receipt_required&&kinds.some(k=>k===r.kind)).map(r=><article key={r.id} className="campaign-management-row"><div className="campaign-management-main"><strong>{r.title}</strong><p>{names[r.kind]} · {r.prize_options?.length?r.prize_options.map(p=>p.label+" ("+p.chance+"%)").join(" · "):r.prize}</p><small>{r.disabled_at?"Finalizada":new Date(r.ends_at)<=new Date()?"Caducada":"Programada o activa"}</small>{automatic&&<AutomaticExternal business={business} offer={r.offer_id}/>}</div>{!r.disabled_at&&new Date(r.ends_at)>new Date()&&<button type="button" disabled={busy} className="button button-outline button-sm" onClick={()=>{if(confirm("¿Finalizar esta campaña? Los premios ya emitidos se conservan."))void action({action:"stop",id:r.id})}}>Finalizar</button>}</article>)}
 </section>;
}
type Entry={token:string;won:boolean;bonus_kind?:BonusKind;bonus_units?:number;bonus_transaction_id?:string|null;prize_label?:string|null;prize_index?:number|null;expires_at:string;redeemed_at:string|null};
type CustomerRow={id:string;offer_id:string;prize_options:PrizeOption[];kind:string;title:string;prize:string;target:number;progress:number;eligible:boolean;win_percent:number;zone:string;weekdays:number[];start_time:string;end_time:string;entry:Entry|null};
export function GrowthCustomer({membership,slug,offerId,rewardItems=[],children}:{membership:string;slug:string;offerId?:string;rewardItems?:ReactNode[];children?:ReactNode}){
 const [rows,setRows]=useState<CustomerRow[]>([]),[busy,setBusy]=useState(""),[error,setError]=useState(""),[invite,setInvite]=useState("");
 const [outcome,setOutcome]=useState<{id:string;entry:Entry}|null>(null);
 const pending=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;let live=true;let loading=false;const load=async()=>{if(pending.current||loading||document.visibilityState==="hidden")return;loading=true;try{const next=await growth<CustomerRow[]>({scope:"customer",membership,action:"list"});if(live&&!pending.current)setRows(next)}catch{}finally{loading=false}};void load();const t=window.setInterval(load,15000);window.addEventListener("focus",load);return()=>{live=false;mounted.current=false;window.clearInterval(t);window.removeEventListener("focus",load)}},[membership]);
 async function act(c:CustomerRow,action:"claim"|"invite",reveal?:(entry:Entry)=>Promise<void>){
  if(pending.current)return;pending.current=true;setBusy(c.id);setError("");
  try{
   if(action==="invite"){const r=await growth<{code:string}>({scope:"customer",membership,action:"invite",campaign:c.id});if(!mounted.current)return;const url=window.location.origin+"/unirse/"+encodeURIComponent(slug)+"?ref="+r.code;setInvite(url);try{await navigator.clipboard.writeText(url)}catch{}}
   else{
    const entry=await growth<Entry>({scope:"customer",membership,action:"claim",campaign:c.id});
    if(reveal)await reveal(entry);else if(["scratch","surprise"].includes(c.kind))await new Promise(resolve=>setTimeout(resolve,650));
    if(!mounted.current)return;
    if(gameKinds.includes(c.kind)){setOutcome({id:c.id,entry});await new Promise(resolve=>setTimeout(resolve,1400));}
    if(!mounted.current)return;
    setRows(old=>old.map(x=>x.id===c.id?{...x,entry}:x));setOutcome(null);
   }
  }catch(e){if(mounted.current)setError((e as Error).message)}finally{pending.current=false;if(mounted.current)setBusy("")}
 }
 const displayed=offerId?rows.filter(c=>c.offer_id===offerId):rows;
 const rewards=displayed.filter(c=>c.entry?.won&&!c.entry.redeemed_at&&!c.entry.bonus_transaction_id&&new Date(c.entry.expires_at)>new Date());
 const opportunities=displayed.filter(c=>!c.entry&&(c.kind==="multiplier"||c.kind==="challenge"||c.kind==="referral"||c.eligible));
 return <>
 {(rewardItems.length>0||rewards.length>0)&&<section className="panel-card form-stack customer-rewards-section" aria-label="Premios disponibles"><div className="customer-rewards-title"><Gift size={22}/><h3>Premios disponibles</h3><span>{rewardItems.length+rewards.length}</span></div>{rewardItems}
 {rewards.map(c=><article className="customer-available-reward" key={c.id}><div className="customer-reward-heading"><Gift size={21}/><div><strong>{c.entry!.prize_label||c.prize}</strong><small>{c.title} · {names[c.kind]}</small></div></div><div className="qr-box"><QRCodeSVG value={"kreyvi:coupon:"+c.entry!.token} size={180} marginSize={4}/></div><small>Muestra el QR en caja antes de {new Date(c.entry!.expires_at).toLocaleDateString("es-ES")}.</small></article>)}</section>}
 {children}
 {(opportunities.length>0||error||invite)&&<section className="panel-card form-stack growth-customer" aria-label="Promociones disponibles"><h3>Promociones disponibles</h3>{error&&<p role="alert">{error}</p>}{opportunities.map(c=><article className="growth-customer-item form-stack" key={c.id}><strong>{c.title}</strong>{!gameKinds.includes(c.kind)&&<small>{names[c.kind]} · {c.prize}</small>}
 {c.kind==="multiplier"&&<small>{c.weekdays.map(d=>["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"][d-1]).join(", ")} · {c.start_time.slice(0,5)}–{c.end_time.slice(0,5)} ({c.zone})</small>}
 {c.kind==="challenge"&&<><progress max={c.target} value={Math.min(c.progress,c.target)}/><small>{c.progress} de {c.target} compras</small></>}
 {c.kind==="referral"&&<button type="button" className="button button-outline" disabled={!!busy} onClick={()=>void act(c,"invite")}>Invitar a un amigo</button>}
 {c.kind==="wheel"&&c.eligible?<PrizeWheel chance={c.win_percent} options={c.prize_options} entry={outcome?.id===c.id?outcome.entry:null} busy={!!busy} play={reveal=>void act(c,"claim",reveal)}/>:["scratch","surprise"].includes(c.kind)&&c.eligible?<><GrowthGame kind={c.kind} chance={c.win_percent} options={c.prize_options} busy={!!busy} play={()=>void act(c,"claim")}/>{outcome?.id===c.id&&<p role="status">{outcome.entry.won?"¡Has ganado "+(outcome.entry.prize_label||c.prize)+"!":"Esta vez no has ganado."}</p>}</>:c.kind==="multiplier"?null:c.eligible?<button type="button" className="button button-dark" disabled={!!busy} onClick={()=>void act(c,"claim")}>{busy===c.id?"Preparando…":"Conseguir premio"}</button>:<small>Completa las condiciones para obtener tu premio.</small>}
 </article>)}{invite&&<label>Enlace para compartir<input readOnly value={invite} onFocus={e=>e.target.select()}/></label>}</section>}
 </>;
}
function PrizeWheel({chance,options,entry,busy,play}:{chance:number;options:PrizeOption[];entry:Entry|null;busy:boolean;play:(reveal:(entry:Entry)=>Promise<void>)=>void}){
 const disc=useRef<HTMLDivElement>(null),motion=useRef<Animation|null>(null);
 const segments=wheelSegments(options||[],chance),count=segments.length;
 const colors=["#b58436","#77394d","#438579","#b46162","#446eab","#9172a6","#758947","#bd784e","#d8c8bd"];
 const gradient=segments.map((s,i)=>(s.index===-1?"#756c70":colors[i])+" "+i*100/count+"% "+(i+1)*100/count+"%").join(",");
 const selected=entry?wheelResultSegment(segments,entry):-1;
 useEffect(()=>()=>{motion.current?.cancel()},[]);
 async function reveal(result:Entry){
  const angle=wheelStopAngle(wheelResultSegment(segments,result),count);
  const el=disc.current;if(!el)return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof el.animate!=="function"){el.style.transform="rotate("+angle+"deg)";return;}
  motion.current?.cancel();
  const animation=el.animate([{transform:"rotate(0deg)"},{transform:"rotate("+angle+"deg)"}],{duration:5200,easing:"cubic-bezier(.12,.68,.16,1)",fill:"forwards"});
  motion.current=animation;
  try{await animation.finished;el.style.transform="rotate("+angle+"deg)";animation.cancel();}catch{/* Component closed or animation unavailable; result remains server-authoritative. */}
 }
 return <div className="growth-game prize-wheel-game"><p>Participación gratuita · un intento</p>
  <div className="growth-wheel-stage prize-wheel-stage"><div className="growth-wheel-pointer"/><div ref={disc} className="growth-wheel prize-wheel-disc" aria-hidden="true" style={{background:"conic-gradient("+gradient+")",transform:selected>=0?"rotate("+wheelStopAngle(selected,count,0)+"deg)":undefined}}>
   {segments.map((s,i)=>{const angle=(i+.5)*2*Math.PI/count;return <div key={s.index} className="prize-wheel-number" style={{left:50+32*Math.sin(angle)+"%",top:50-32*Math.cos(angle)+"%"}}>{s.index<0?"—":i+1}</div>})}<span>★</span>
  </div></div>
  {!entry&&<details className="growth-game-conditions"><summary>Premios y condiciones</summary><div className="growth-game-odds prize-wheel-legend">{segments.map((s,i)=><span key={s.index}><i style={{background:s.index===-1?"#756c70":colors[i]}}/>{s.index<0?"—":i+1}. {s.label} · {s.chance}%</span>)}</div><small>Probabilidades iniciales. Si se agota un premio, puede salir «Sin premio».</small></details>}
  {entry?<strong role="status" className="prize-wheel-result">{entry.won?"¡Has ganado "+(entry.prize_label||segments[selected].label)+"!":"Sin premio esta vez"}</strong>:<button type="button" className="button button-dark" disabled={busy} onClick={()=>play(reveal)}>{busy?"Girando…":"Girar ruleta"}</button>}
 </div>;
}
function GrowthGame({kind,chance,options,busy,play}:{kind:string;chance:number;options:PrizeOption[];busy:boolean;play:()=>void}){
 const [started,setStarted]=useState(false),[cells,setCells]=useState<number[]>([]);
 const scratched=useRef(new Set<number>());
 function start(){if(busy)return;setStarted(true);play();}
 function revealCell(index:number){if(busy||scratched.current.has(index))return;scratched.current.add(index);setCells([...scratched.current]);if(scratched.current.size>=9)start();}
 const segments=(options||[]).map(o=>({label:o.label,chance:o.chance}));if(!segments.length)segments.push({label:"Premio",chance});if(chance<100)segments.push({label:"Sin premio",chance:100-chance});
 const colors=["#b58436","#77394d","#438579","#b46162","#446eab","#9172a6","#758947","#bd784e","#d8c8bd"];
 
 return <div className="growth-game"><p>Participación gratuita · un intento</p>
 {kind==="scratch"?<div className="growth-scratch-grid" aria-label="Rasca nueve casillas para revelar el resultado" onPointerMove={e=>{if(e.buttons===0&&e.pointerType==="mouse")return;const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>("[data-scratch-cell]");if(hit&&e.currentTarget.contains(hit))revealCell(Number(hit.dataset.scratchCell));}}>{Array.from({length:12},(_,i)=><button type="button" key={i} data-scratch-cell={i} className={cells.includes(i)?"revealed":""} aria-label={"Rascar casilla "+(i+1)} disabled={busy||cells.includes(i)} onPointerDown={e=>{e.preventDefault();revealCell(i)}} onClick={()=>revealCell(i)}>{cells.includes(i)?"✦":"?"}</button>)}</div>:<div className={"growth-surprise"+(started&&busy?" revealing":"")} aria-hidden="true">🎁</div>}
 <details className="growth-game-conditions"><summary>Premios y condiciones</summary><div className="growth-game-odds">{segments.map((s,i)=><span key={i}><i style={{background:colors[i]}}/>{s.label} · {s.chance}%</span>)}</div><small>Probabilidades iniciales; si se agota un premio, puede salir «Sin premio».</small></details>
 <button type="button" className="button button-dark" disabled={busy} onClick={start}>{busy?"Revelando…":kind==="wheel"?"Girar ruleta":kind==="scratch"?"Revelar sin rascar":"Abrir regalo"}</button></div>;
}
type Report={id:string;title:string;participants:number;prizes:number;redeemed:number;referrals:number;boosted:number;credited:number};
export function GrowthReports({business,days}:{business:string;days:number}){
 const [rows,setRows]=useState<Report[]|null>(null),[error,setError]=useState(false);
 useEffect(()=>{let live=true;setRows(null);setError(false);growth<Report[]>({scope:"report",business,days}).then(v=>{if(live)setRows(v)}).catch(()=>{if(live)setError(true)});return()=>{live=false}},[business,days]);
 return <section className="panel-card"><h3>Incentivos y premios de campañas</h3>{error?<p>No se pudieron cargar los datos.</p>:!rows?<p>Cargando…</p>:!rows.length?<p className="muted">Todavía no hay resultados.</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Campaña</th><th>Participaciones</th><th>Premios emitidos</th><th>Canjes</th><th>Abonos de saldo</th><th>Altas referidas</th><th>Compras con promoción</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.title}</td><td>{r.participants}</td><td>{r.prizes}</td><td>{r.redeemed}</td><td>{r.credited}</td><td>{r.referrals}</td><td>{r.boosted}</td></tr>)}</tbody></table></div>}</section>;
}
