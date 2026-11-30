"use client";
import {ExperienceSummary,ExperienceDialog,type ExperienceStats} from "./ExperienceManagement";
import {AutomaticExternal} from "@/components/AutomaticExternal";
import {useEffect,useRef,useState} from "react";
import {flushSync} from "react-dom";
import {wheelSegments,wheelResultSegment,wheelStopAngle} from "@/lib/campaign-wheel";
import {growth} from "@/lib/client/growth";
import {ExpandableQr} from "@/components/ScanCodeDialog";
import "./growth-campaigns.css";
import {ExperienceConfigurator,initialGamePrize,type ExperienceSettings,type BonusKind,type IncentiveOption} from "./CampaignIncentiveEditor";
import {CampaignTypePicker,manualKinds,automaticKinds,type CampaignKind} from "./CampaignTypePicker";
const names:Record<string,string>={coupon:"Cupón",multiplier:"Promoción de saldo",wheel:"Ruleta",scratch:"Rasca y gana",surprise:"Regalo sorpresa",birthday:"Cumpleaños",referral:"Referidos",challenge:"Reto de compras"};
type PrizeOption=IncentiveOption;
const gameKinds=["wheel","scratch","surprise"];
type OwnerRow={id:string;offer_id:string;kind:string;title:string;prize:string;prize_options:PrizeOption[];receipt_required?:boolean;participation_frequency?:"once"|"daily";starts_at:string;ends_at:string;disabled_at:string|null;zone:string;cap:number;validity_days:number;bonus_kind:BonusKind;bonus_units:number;weekdays:number[];start_time:string;end_time:string;multiplier:number;target:number;win_percent:number;stats:ExperienceStats};
const localDate=(d:Date)=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=()=>localDate(new Date());
const nextMonth=()=>{const d=new Date();d.setDate(d.getDate()+30);return localDate(d)};
export function GrowthOwner({business,automatic,programType}:{business:string;automatic:boolean;programType?:string}){
 const kinds:readonly CampaignKind[]=automatic?automaticKinds:manualKinds;
 const [open,setOpen]=useState(false),[editing,setEditing]=useState<OwnerRow|null>(null),[kind,setKind]=useState<CampaignKind>(kinds[0]),[title,setTitle]=useState(""),[prize,setPrize]=useState(""),[start,setStart]=useState(today),[end,setEnd]=useState(nextMonth),[zone,setZone]=useState(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"America/Mexico_City"}catch{return "America/Mexico_City"}}),[days,setDays]=useState([1,2,3,4,5,6,7]),[from,setFrom]=useState("00:00"),[to,setTo]=useState("23:59"),[multiplier,setMultiplier]=useState(2),[chance,setChance]=useState(50),[target,setTarget]=useState(5),[cap,setCap]=useState(100),[valid,setValid]=useState(7),[frequency,setFrequency]=useState<"once"|"daily">("once"),[rows,setRows]=useState<OwnerRow[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{let live=true;growth<OwnerRow[]>({scope:"owner",business,action:"list"}).then(v=>{if(live)setRows(v)}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[business]);
 const [bonusKind,setBonusKind]=useState<BonusKind>("coupon"),[bonusUnits,setBonusUnits]=useState(0);
 const [options,setOptions]=useState<PrizeOption[]>([initialGamePrize()]);
 const isGame=gameKinds.includes(kind),totalChance=options.reduce((n,o)=>n+o.chance,0);
 const experience:ExperienceSettings={kind,title,prize,bonus_kind:bonusKind,bonus_units:bonusUnits,prize_options:options,cap,validity_days:valid};
 function updateExperience(v:Partial<ExperienceSettings>){if(v.kind!==undefined){setKind(v.kind);setFrequency("once")}if(v.title!==undefined)setTitle(v.title);if(v.prize!==undefined)setPrize(v.prize);if(v.bonus_kind!==undefined)setBonusKind(v.bonus_kind);if(v.bonus_units!==undefined)setBonusUnits(v.bonus_units);if(v.prize_options!==undefined)setOptions(v.prize_options);if(v.cap!==undefined)setCap(v.cap);if(v.validity_days!==undefined)setValid(v.validity_days)}
 function closeEditor(){setOpen(false);setEditing(null);setError("")}
 function newEditor(k:CampaignKind=kinds[0]){setEditing(null);setKind(k);setTitle("");setPrize("");setBonusKind("coupon");setBonusUnits(0);setOptions([initialGamePrize()]);setCap(100);setValid(7);setStart(today());setEnd(nextMonth());setFrequency("once");setDays([1,2,3,4,5,6,7]);setFrom("00:00");setTo("23:59");setMultiplier(2);setTarget(5);setChance(50);setError("");setOpen(true)}
 function dateInZone(value:string,z:string,exclusive=false){const dt=new Date(new Date(value).getTime()-(exclusive?1:0));const parts=new Intl.DateTimeFormat("en-CA",{timeZone:z,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(dt);return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value||"").join("-")}
 function edit(r:OwnerRow){setEditing(r);setKind(r.kind as CampaignKind);setTitle(r.title);setPrize(r.prize);setBonusKind(r.bonus_kind||"coupon");setBonusUnits(r.bonus_units||0);setOptions(r.prize_options?.length?r.prize_options:[{label:r.prize,chance:r.win_percent||50,stock:r.cap||100,bonus_kind:r.bonus_kind,bonus_units:r.bonus_units}]);setCap(r.cap||100);setValid(r.validity_days||7);setZone(r.zone);setStart(dateInZone(r.starts_at,r.zone));setEnd(dateInZone(r.ends_at,r.zone,true));setDays(r.weekdays||[1,2,3,4,5,6,7]);setFrom(r.start_time?.slice(0,5)||"00:00");setTo(r.end_time?.slice(0,5)||"23:59");setMultiplier(r.multiplier||2);setTarget(r.target||5);setChance(r.win_percent||50);setFrequency(r.participation_frequency||"once");setError("");setOpen(true)}
 const action=async(input:Record<string,unknown>)=>{setBusy(true);setError("");try{setRows(await growth<OwnerRow[]>({scope:"owner",business,...input}));if(input.action==="create"){setTitle("");setPrize("");setBonusKind("coupon");setBonusUnits(0);setOptions([initialGamePrize()]);}closeEditor()}catch(e){setError((e as Error).message)}finally{setBusy(false)}};
 return <section className={"panel-card form-stack"+(automatic?" automatic-campaign-quickstart":"")}><div className="content-heading"><div><h3>{automatic?"Crea tu campaña automática":"Promociones y juegos"}</h3><p>{automatic?"Elige una de estas campañas para premiar a tus clientes.":"Juegos y promociones con vigencia, sin compra obligatoria para participar en los juegos."}</p></div>{(!automatic||open)&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>open?closeEditor():newEditor()}>{open?"Cerrar":"Crear incentivo"}</button>}</div>
 {automatic&&<CampaignTypePicker kinds={automaticKinds} value={open&&automaticKinds.some(k=>k===kind)?kind:null} onChange={k=>newEditor(k)} disabled={busy}/> }
 {error&&<p role="alert" className="alert error">{error}</p>}
 {open&&<ExperienceDialog title={editing?.title||"Nueva campaña"} kind={kind} stats={editing?.stats} options={editing?.prize_options} onClose={closeEditor} busy={busy} error={error} onDelete={editing?()=>{if(confirm("¿Eliminar esta campaña de la lista? Los premios emitidos se conservan."))void action({action:"delete",id:editing.id})}:undefined} onStop={editing&&!editing.disabled_at&&new Date(editing.ends_at)>new Date()?()=>{if(confirm("¿Desactivar esta campaña? Los premios emitidos se conservan."))void action({action:"stop",id:editing.id})}:undefined}>{<form className="form-stack" onSubmit={e=>{e.preventDefault();void action({action:editing?"edit":"create",id:editing?.id,kind,title,prize:kind==="multiplier"?multiplier+"× saldo en compras":isGame?"Premios del juego":prize,prize_options:isGame?options:[],bonus_kind:bonusKind,bonus_units:bonusUnits,start,end,zone,weekdays:days,start_time:from,end_time:to,multiplier,win_percent:chance,target,cap,validity_days:valid,participation_frequency:isGame?frequency:"once"})}}><fieldset className="experience-edit-fields" disabled={busy||!!editing&&(!!editing.disabled_at||new Date(editing.ends_at)<=new Date())}>
 <ExperienceConfigurator issued={editing?.stats?.by_prize} value={experience} onChange={updateExperience} kinds={kinds} programType={programType} disabled={busy} showPicker={!automatic&&!editing} extraPreview={{multiplier,target}} directFields={kind==="multiplier"?<><label>Multiplicador<select value={multiplier} onChange={e=>setMultiplier(Number(e.target.value))}><option value={2}>Doble saldo</option><option value={3}>Triple saldo</option></select></label><fieldset><legend>Días</legend>{["L","M","X","J","V","S","D"].map((d,i)=><label key={i} style={{display:"inline-flex",gap:4,margin:5}}><input type="checkbox" checked={days.includes(i+1)} onChange={e=>setDays(old=>e.target.checked?[...old,i+1]:old.filter(x=>x!==i+1))}/>{d}</label>)}</fieldset><label>Desde<input type="time" required value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input type="time" required value={to} onChange={e=>setTo(e.target.value)}/></label><p className="muted">Si coinciden promociones se aplica el multiplicador mayor, no se acumulan.</p></>:undefined}>
 <section className="campaign-form-section"><h4>Activación de la campaña</h4>
 <label>Inicio<input required type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Fin (inclusive)<input required type="date" min={start} value={end} onChange={e=>setEnd(e.target.value)}/></label>
 <label>Zona horaria<select value={zone} disabled={!!editing?.stats?.participations} onChange={e=>setZone(e.target.value)}>{Array.from(new Set([zone,"America/Mexico_City","America/Tijuana","America/Cancun","America/Monterrey","America/New_York","America/Los_Angeles","Europe/Madrid","America/Caracas","America/Costa_Rica","America/Argentina/Buenos_Aires","UTC"])).map(z=><option key={z}>{z}</option>)}</select></label>
 
 {isGame&&<><label>Participaciones por cliente<select value={frequency} disabled={!!editing?.stats?.participations} onChange={e=>setFrequency(e.target.value as "once"|"daily")}><option value="once">Una vez durante la campaña</option><option value="daily">Una vez al día durante la campaña</option></select></label><small>No requiere una compra. Disponible para clientes con tarjeta de este negocio durante la vigencia. Las unidades no se reinician cada día.</small></>}
 {kind==="challenge"&&<label>Compras verificadas durante la vigencia<input required type="number" min={1} max={100} value={target} onChange={e=>setTarget(Number(e.target.value))}/></label>}
 {kind==="birthday"&&<p className="muted">Disponible desde el cumpleaños hasta el final de la ventana de días indicada. Una vez por tarjeta y campaña.</p>}
 {kind==="referral"&&<p className="muted">Ambos pueden reclamar el premio tras la primera compra válida del nuevo cliente. Un premio por tarjeta y campaña.</p>}
 </section></ExperienceConfigurator></fieldset>
 {(!editing||(!editing.disabled_at&&new Date(editing.ends_at)>new Date()))&&<button disabled={busy||(isGame&&(totalChance>100||totalChance<1))} className="button button-dark" type="submit">{editing?"Guardar cambios":"Activar campaña"}</button>}</form>}</ExperienceDialog>}
 {automatic&&rows.some(r=>!r.receipt_required&&kinds.some(k=>k===r.kind))&&<h4>Campañas de cumpleaños, referidos y retos</h4>}
 <div className="experience-list">{rows.filter(r=>!r.receipt_required&&kinds.some(k=>k===r.kind)).map(r=><div key={r.id}><ExperienceSummary kind={r.kind as CampaignKind} title={r.title} activation={dateInZone(r.starts_at,r.zone)+" – "+dateInZone(r.ends_at,r.zone,true)+(r.participation_frequency==="daily"?" · Diaria":"")} status={r.disabled_at?"Desactivada":new Date(r.ends_at)<=new Date()?"Caducada":new Date(r.starts_at)>new Date()?"Programada":"Activa"} stats={r.stats} cap={r.kind==="multiplier"?undefined:r.cap} onOpen={()=>edit(r)}/>{automatic&&<AutomaticExternal business={business} offer={r.offer_id}/>}</div>)}</div>
 </section>;
}
type Entry={token:string;won:boolean;bonus_kind?:BonusKind;bonus_units?:number;bonus_transaction_id?:string|null;prize_label?:string|null;prize_index?:number|null;expires_at:string;redeemed_at:string|null};
type CustomerRow={id:string;offer_id:string|null;milestone_position?:number;participation_frequency?:"once"|"daily";prize_options:PrizeOption[];kind:string;title:string;prize:string;target:number;progress:number;eligible:boolean;win_percent:number;zone:string;weekdays:number[];start_time:string;end_time:string;entry:Entry|null};
export function GrowthCustomer({membership,slug,offerId,progressVersion}:{membership:string;slug:string;offerId?:string;progressVersion?:number}){
 const [rows,setRows]=useState<CustomerRow[]>([]),[busy,setBusy]=useState(""),[error,setError]=useState(""),[invite,setInvite]=useState(""),[notice,setNotice]=useState("");
 const pending=useRef(false);
 useEffect(()=>{if(!notice)return;const t=window.setTimeout(()=>setNotice(""),4500);return()=>window.clearTimeout(t)},[notice]);
 useEffect(()=>{let live=true;let loading=false;const load=async()=>{if(pending.current||loading||document.visibilityState==="hidden")return;loading=true;try{const next=await growth<CustomerRow[]>({scope:"customer",membership,action:"list"});if(live&&!pending.current)setRows(next)}catch{}finally{loading=false}};void load();const t=window.setInterval(load,15000);return()=>{live=false;window.clearInterval(t)}},[membership,progressVersion]);
 async function act(c:CustomerRow,action:"claim"|"invite",reveal?:(entry:Entry)=>Promise<void>){if(pending.current)return;pending.current=true;setBusy(c.id);setError("");try{if(action==="invite"){const r=await growth<{code:string}>({scope:"customer",membership,action,campaign:c.id});const url=window.location.origin+"/unirse/"+encodeURIComponent(slug)+"?ref="+r.code;setInvite(url);try{await navigator.clipboard.writeText(url)}catch{}}else{const entry=await growth<Entry>({scope:"customer",membership,action,campaign:c.id});if(reveal)await reveal(entry);else if(["scratch","surprise"].includes(c.kind))await new Promise(resolve=>setTimeout(resolve,650));setRows(old=>old.map(x=>x.id===c.id?{...x,entry}:x));if(gameKinds.includes(c.kind))setNotice(entry.won?"¡Has ganado "+(entry.prize_label||c.prize)+"!":"Esta vez no has ganado.");}}catch(e){setError((e as Error).message)}finally{pending.current=false;setBusy("")}}
 const displayed=(offerId?rows.filter(c=>c.offer_id===offerId):rows).filter(c=>!gameKinds.includes(c.kind)||!c.entry||(c.entry.won&&!c.entry.redeemed_at&&new Date(c.entry.expires_at)>new Date()));
 if(!displayed.length&&!notice&&!error)return null;
 return <section className="panel-card form-stack growth-customer"><h3>Promociones y premios</h3>{notice&&<p role="status" className="prize-wheel-result">{notice}</p>}{error&&<p role="alert">{error}</p>}{displayed.map(c=><article className="growth-customer-item form-stack" key={c.id}><strong>{c.title}</strong><small>{c.milestone_position?`Desbloqueado en el sello ${c.milestone_position} · `:""}{names[c.kind]}{c.participation_frequency==="daily"&&!c.entry?" · Una partida al día":""}{c.entry?"":gameKinds.includes(c.kind)?"":" · "+c.prize}</small>
 {c.kind==="multiplier"&&<small>{c.weekdays.map(d=>["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"][d-1]).join(", ")} · {c.start_time.slice(0,5)}–{c.end_time.slice(0,5)} ({c.zone})</small>}
 {c.kind==="challenge"&&<><progress max={c.target} value={Math.min(c.progress,c.target)}/><small>{c.progress} de {c.target} compras</small></>}
 {c.kind==="referral"&&<button type="button" className="button button-outline" disabled={!!busy} onClick={()=>void act(c,"invite")}>Invitar a un amigo</button>}
 {c.kind==="wheel"&&c.eligible&&!c.entry&&<PrizeWheel chance={c.win_percent} options={c.prize_options} prize={c.prize} entry={c.entry} busy={!!busy} play={reveal=>void act(c,"claim",reveal)}/>}
 {c.kind==="multiplier"||(c.kind==="wheel"&&!c.entry)?null:["scratch","surprise"].includes(c.kind)&&!c.entry&&c.eligible?<GrowthGame kind={c.kind} chance={c.win_percent} options={c.prize_options} busy={!!busy} play={()=>void act(c,"claim")}/>:c.entry?c.entry.won?c.entry.bonus_transaction_id?<div className="reward-claim-panel" role="status"><strong>{c.entry.prize_label}</strong><p>Premio añadido a tu tarjeta.</p></div>:c.entry.redeemed_at?<p>Premio canjeado</p>:new Date(c.entry.expires_at)<=new Date()?<p>Premio caducado</p>:<div className="reward-claim-panel"><strong>{c.entry.prize_label||c.prize}</strong><p>Muestra el cupón en caja antes de {new Date(c.entry.expires_at).toLocaleDateString("es-ES")}.</p><ExpandableQr value={"kreyvi:coupon:"+c.entry.token} title={c.entry.prize_label||c.prize||c.title} heading="TU PREMIO" hint="Mostrar premio en caja"/></div>:<p role="status">Esta vez no has ganado.</p>:c.eligible?<button type="button" className="button button-dark" disabled={!!busy} onClick={()=>void act(c,"claim")}>{busy===c.id?"Preparando…":c.kind==="wheel"?"Girar ruleta":c.kind==="scratch"?"Revelar premio":c.kind==="surprise"?"Abrir regalo":"Conseguir premio"}</button>:<small>{c.kind==="birthday"?"Disponible durante la ventana de tu cumpleaños.":"Completa las condiciones para obtener tu premio."}</small>}
 </article>)}{invite&&<label>Enlace para compartir<input readOnly value={invite} onFocus={e=>e.target.select()}/></label>}</section>;
}
function PrizeWheel({chance,options,prize,entry,busy,play}:{chance:number;options:PrizeOption[];prize:string;entry:Entry|null;busy:boolean;play:(reveal:(entry:Entry)=>Promise<void>)=>void}){
 const disc=useRef<HTMLDivElement>(null),motion=useRef<Animation|null>(null);
 const [stockLoss,setStockLoss]=useState(false);
 const segments=wheelSegments(options||[],chance,stockLoss||entry?.won===false,prize||"Premio"),count=segments.length;
 const outcomes=segments.filter((s,i)=>segments.findIndex(x=>x.index===s.index)===i).sort((a,b)=>(a.index<0?Infinity:a.index)-(b.index<0?Infinity:b.index));
 const colors=["#b58436","#77394d","#438579","#b46162","#446eab","#9172a6","#758947","#bd784e"];
 const color=(index:number)=>index<0?"#756c70":colors[index%colors.length];
 // Thin dividers keep repeated prizes visibly separate, even with one guaranteed prize.
 const gradient=segments.map((s,i)=>color(s.index)+" "+i*100/count+"% "+(i+1)*100/count+"%").join(",");
 const dividers="repeating-conic-gradient(from -.55deg,#fff9f0 0deg 1.1deg,transparent 1.1deg "+360/count+"deg)";
 const selected=entry?wheelResultSegment(segments,entry):-1;
 useEffect(()=>()=>{motion.current?.cancel()},[]);
 async function reveal(result:Entry){
  const el=disc.current;if(!el)return;
  // A 100% campaign can still lose if the server reports depleted stock.
  const needsLoss=!result.won&&!segments.some(s=>s.index===-1);
  const landing=needsLoss?wheelSegments(options||[],chance,true,prize||"Premio"):segments;
  if(needsLoss)flushSync(()=>setStockLoss(true));
  const angle=wheelStopAngle(wheelResultSegment(landing,result),landing.length);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof el.animate!=="function"){el.style.transform="rotate("+angle+"deg)";return;}
  motion.current?.cancel();
  const animation=el.animate([{transform:"rotate(0deg)"},{transform:"rotate("+angle+"deg)"}],{duration:5200,easing:"cubic-bezier(.12,.68,.16,1)",fill:"forwards"});
  motion.current=animation;
  try{await animation.finished;el.style.transform="rotate("+angle+"deg)";animation.cancel();}catch{/* Component closed or animation unavailable; result remains server-authoritative. */}
 }
 return <div className="growth-game prize-wheel-game"><p>Participación gratuita · un intento.</p>
  <div className="growth-wheel-stage prize-wheel-stage"><div className="growth-wheel-pointer"/><div ref={disc} className="growth-wheel prize-wheel-disc" aria-hidden="true" style={{background:dividers+",conic-gradient("+gradient+")",transform:selected>=0?"rotate("+wheelStopAngle(selected,count,0)+"deg)":undefined}}>
   {segments.map((s,i)=>{const angle=(i+.5)*2*Math.PI/count;return <div key={i} className="prize-wheel-number" style={{left:50+32*Math.sin(angle)+"%",top:50-32*Math.cos(angle)+"%"}}>{s.index<0?"—":s.index+1}</div>})}<span>★</span>
  </div></div>
  <div className="growth-game-odds prize-wheel-legend">{outcomes.map(s=><span key={s.index} className={selected>=0&&segments[selected].index===s.index?"is-result":""}><i style={{background:color(s.index)}}/>{s.index<0?"—":s.index+1}. {s.label}</span>)}</div>
  <small>Los sectores son ilustrativos y no representan las probabilidades reales. Los premios están sujetos a disponibilidad.</small>
  <details><summary>Condiciones y probabilidades</summary><div className="growth-game-odds prize-wheel-legend">{outcomes.map(s=><span key={s.index}>{s.label} · {s.chance}% inicial</span>)}</div></details>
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
 
 return <div className="growth-game"><p>Participación gratuita · un intento.</p>
 {kind==="scratch"?<div className="growth-scratch-grid" aria-label="Rasca nueve casillas para revelar el resultado" onPointerMove={e=>{if(e.buttons===0&&e.pointerType==="mouse")return;const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>("[data-scratch-cell]");if(hit&&e.currentTarget.contains(hit))revealCell(Number(hit.dataset.scratchCell));}}>{Array.from({length:12},(_,i)=><button type="button" key={i} data-scratch-cell={i} className={cells.includes(i)?"revealed":""} aria-label={"Rascar casilla "+(i+1)} disabled={busy||cells.includes(i)} onPointerDown={e=>{e.preventDefault();revealCell(i)}} onClick={()=>revealCell(i)}>{cells.includes(i)?"✦":"?"}</button>)}</div>:<div className={"growth-surprise"+(started&&busy?" revealing":"")} aria-hidden="true">🎁</div>}
 <div className="growth-game-odds">{segments.map((s,i)=><span key={i}><i style={{background:colors[i]}}/>{s.label}</span>)}</div><details><summary>Condiciones y probabilidades</summary><div className="growth-game-odds">{segments.map((s,i)=><span key={i}>{s.label} · {s.chance}% inicial</span>)}</div><small>Premios sujetos a disponibilidad.</small></details>
 <button type="button" className="button button-dark" disabled={busy} onClick={start}>{busy?"Revelando…":kind==="wheel"?"Girar ruleta":kind==="scratch"?"Revelar sin rascar":"Abrir regalo"}</button></div>;
}
type Report={id:string;title:string;participants:number;prizes:number;redeemed:number;referrals:number;boosted:number;credited:number};
export function GrowthReports({business,days}:{business:string;days:number}){
 const [rows,setRows]=useState<Report[]|null>(null),[error,setError]=useState(false);
 useEffect(()=>{let live=true;setRows(null);setError(false);growth<Report[]>({scope:"report",business,days}).then(v=>{if(live)setRows(v)}).catch(()=>{if(live)setError(true)});return()=>{live=false}},[business,days]);
 return <section className="panel-card"><h3>Incentivos y premios de campañas</h3>{error?<p>No se pudieron cargar los datos.</p>:!rows?<p>Cargando…</p>:!rows.length?<p className="muted">Todavía no hay resultados.</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Campaña</th><th>Participaciones</th><th>Premios emitidos</th><th>Canjes</th><th>Abonos de saldo</th><th>Altas referidas</th><th>Compras con promoción</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.title}</td><td>{r.participants}</td><td>{r.prizes}</td><td>{r.redeemed}</td><td>{r.credited}</td><td>{r.referrals}</td><td>{r.boosted}</td></tr>)}</tbody></table></div>}</section>;
}
